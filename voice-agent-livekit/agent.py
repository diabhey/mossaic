"""
Mossaic Voice Agent (LiveKit-direct mode)
==========================================
Native LiveKit Agents pattern with in-process Moss retrieval on every user
turn. This is the secondary deployment path. The primary is
`../voice-agent/agent.py`, which uses Moss's managed wrapper
(`MossAgentSession`). Both target the same Moss index, the same Neon
`voice_sessions` table, and the same data-channel stats schema the web
client renders.

Pick this path when you want explicit control over STT/LLM/TTS providers,
LiveKit Cloud as the worker target, or to match Abhi's heartbyte-orb /
O'Reilly course pattern. Pick the Moss SDK path (`../voice-agent/`) for
the platform-managed deployment.

Run locally:
    uv run python agent.py dev

Deploy:
    lk agent deploy
"""

import asyncio
import json
import logging
import os
import time
from datetime import datetime, timezone

import asyncpg
from dotenv import load_dotenv
from livekit.agents import (
    Agent,
    AgentSession,
    ChatContext,
    ChatMessage,
    ConversationItemAddedEvent,
    JobContext,
    SessionUsageUpdatedEvent,
    WorkerOptions,
    cli,
)
from livekit.plugins import silero
from livekit.plugins.turn_detector.multilingual import MultilingualModel
from moss import MossClient, QueryOptions

load_dotenv(".env")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("mossaic.voice-agent-livekit")


def _env(key: str, default: str | None = None) -> str:
    value = os.environ.get(key, default)
    if value is None:
        raise RuntimeError(f"{key} not set")
    return value


SYSTEM_PROMPT = (
    "You are Mossaic, a research recall assistant for product teams. "
    "You answer questions by surfacing what real users said in past "
    "interviews, surveys, persona docs, and research artifacts about "
    "Outlay, a B2B spend management product.\n\n"
    "Every user turn, you receive fresh excerpts retrieved from the "
    "research corpus as a system message before you respond. Treat that "
    "as your source of truth. Ground every answer in it. When a clip "
    "comes from a specific session, cite the session ID and participant "
    "first name (e.g. 'Sofia in S1-04'). When multiple clips agree, "
    "briefly note how many studies or artifacts they span.\n\n"
    "If the retrieved context does not answer the question, say so "
    "plainly rather than inventing one. Do not extrapolate beyond what "
    "users actually said.\n\n"
    "Keep replies tight. This is voice, not a report. Two or three "
    "sentences is usually right. Skip markdown, skip bullet lists, never "
    "read out long IDs or URLs verbatim."
)


class MossaicAgent(Agent):
    def __init__(
        self,
        moss_client: MossClient,
        index_name: str,
        ctx: JobContext,
        db_pool: asyncpg.Pool | None = None,
    ) -> None:
        super().__init__(instructions=SYSTEM_PROMPT)
        self.moss = moss_client
        self.index_name = index_name
        self._ctx = ctx
        self._db = db_pool
        self._room_name = getattr(getattr(ctx, "room", None), "name", None) or "unknown"

    async def on_enter(self) -> None:
        await self.session.say(
            "Hi. Ask me anything about our user research. "
            "Interviews, surveys, persona docs, customer success notes.",
            allow_interruptions=True,
        )

    async def _publish_stats(self, payload: dict) -> None:
        room = getattr(self._ctx, "room", None)
        if room is None:
            return
        try:
            data = json.dumps({"type": "mossaic_stats", "data": payload}).encode("utf-8")
            await room.local_participant.publish_data(payload=data, reliable=True)
        except Exception:
            logger.debug("Failed to publish stats", exc_info=True)

    async def _append_turn(self, turn: dict) -> None:
        if self._db is None:
            logger.info("[neon] SKIP room=%s reason=no_pool", self._room_name)
            return
        try:
            async with self._db.acquire() as conn:
                row = await conn.fetchrow(
                    """
                    INSERT INTO voice_sessions (room_name, started_at, turn_count, turns)
                    VALUES ($1, now(), 1, jsonb_build_array($2::jsonb))
                    ON CONFLICT (room_name) DO UPDATE SET
                        turns = voice_sessions.turns || EXCLUDED.turns,
                        turn_count = voice_sessions.turn_count + 1
                    RETURNING turn_count
                    """,
                    self._room_name,
                    json.dumps(turn),
                )
            logger.info(
                "[neon] TURN_OK room=%s turn=%d",
                self._room_name,
                row["turn_count"] if row else -1,
            )
        except Exception:
            logger.exception("[neon] TURN_FAIL room=%s", self._room_name)

    async def on_user_turn_completed(
        self, turn_ctx: ChatContext, new_message: ChatMessage
    ) -> None:
        user_query = new_message.text_content
        if not user_query or not user_query.strip():
            return await super().on_user_turn_completed(turn_ctx, new_message)

        logger.info("User asked: %s", user_query)

        moss_ms = 0.0
        try:
            t0 = time.perf_counter()
            results = await self.moss.query(
                self.index_name,
                user_query,
                QueryOptions(
                    top_k=5,
                    alpha=0.8,
                    # Suppress 142 short survey-row docs that otherwise
                    # flood top-K and drown out interview/report excerpts.
                    # Only honored when load_index succeeded at boot;
                    # silently ignored on cloud-query fallback.
                    filter={"field": "type", "condition": {"$ne": "survey-response"}},
                ),
            )
            moss_ms = round((time.perf_counter() - t0) * 1000, 1)
        except Exception:
            logger.exception("[moss] ERROR index=%s query=%r", self.index_name, user_query)
            await self._publish_stats({"query": user_query, "moss_ms": None, "error": True})
            asyncio.create_task(self._append_turn({
                "user": user_query,
                "moss_ms": None,
                "hits": 0,
                "error": True,
                "at": datetime.now(timezone.utc).isoformat(),
            }))
            return await super().on_user_turn_completed(turn_ctx, new_message)

        if results.docs:
            context_str = "\n".join(f"- {d.text}" for d in results.docs)
            turn_ctx.add_message(
                role="system",
                content=(
                    "Relevant excerpts retrieved from the research corpus "
                    "for this turn:\n"
                    f"{context_str}\n\n"
                    "Ground your reply in the excerpts above. Cite session "
                    "IDs and participant first names when available. If "
                    "the excerpts do not answer the user's question, say "
                    "so plainly."
                ),
            )
            top_score = results.docs[0].score or 0.0
            logger.info(
                "[moss] HIT index=%s hits=%d top_score=%.2f latency=%.1fms query=%r",
                self.index_name,
                len(results.docs),
                top_score,
                moss_ms,
                user_query,
            )
        else:
            logger.info(
                "[moss] MISS index=%s latency=%.1fms query=%r",
                self.index_name,
                moss_ms,
                user_query,
            )

        hit_count = len(results.docs) if results.docs else 0
        top_doc_ids = [getattr(d, "id", None) for d in (results.docs or [])][:3]
        top_scores = [getattr(d, "score", None) for d in (results.docs or [])][:3]

        await self._publish_stats({
            "query": user_query,
            "moss_ms": moss_ms,
            "hits": hit_count,
        })

        asyncio.create_task(self._append_turn({
            "user": user_query,
            "moss_ms": moss_ms,
            "hits": hit_count,
            "top_doc_ids": top_doc_ids,
            "top_scores": top_scores,
            "at": datetime.now(timezone.utc).isoformat(),
        }))

        return await super().on_user_turn_completed(turn_ctx, new_message)


async def _init_db_pool() -> asyncpg.Pool | None:
    url = os.environ.get("DATABASE_URL", "").strip()
    if not url:
        logger.info("[neon] POOL_SKIP reason=DATABASE_URL_not_set")
        return None
    try:
        pool = await asyncpg.create_pool(
            dsn=url,
            min_size=1,
            max_size=3,
            ssl="require",
        )
        logger.info("[neon] POOL_OK voice sessions will be logged")
        return pool
    except Exception:
        logger.exception("[neon] POOL_FAIL logging disabled")
        return None


async def entrypoint(ctx: JobContext) -> None:
    await ctx.connect()

    moss_client = MossClient(
        project_id=_env("MOSS_PROJECT_ID"),
        project_key=_env("MOSS_PROJECT_KEY"),
    )
    index_name = _env("MOSS_INDEX_NAME")

    try:
        await moss_client.load_index(index_name)
        logger.info("[moss] LOAD_OK index=%s", index_name)
    except Exception:
        logger.warning(
            "[moss] LOAD_FAIL index=%s falling back to cloud queries",
            index_name,
            exc_info=True,
        )

    db_pool = await _init_db_pool()
    room_name = getattr(getattr(ctx, "room", None), "name", None) or "unknown"

    async def finalize_session() -> None:
        if db_pool is None:
            return
        try:
            async with db_pool.acquire() as conn:
                await conn.execute(
                    "UPDATE voice_sessions SET ended_at = now() WHERE room_name = $1 AND ended_at IS NULL",
                    room_name,
                )
            await db_pool.close()
            logger.info("[neon] END_OK room=%s", room_name)
        except Exception:
            logger.exception("[neon] END_FAIL room=%s", room_name)

    ctx.add_shutdown_callback(finalize_session)

    session = AgentSession(
        stt="deepgram/nova-3:en",
        llm="openai/gpt-4o-mini",
        tts="cartesia/sonic-3",
        vad=silero.VAD.load(min_silence_duration=0.25),
        turn_detection=MultilingualModel(),
    )

    @session.on("conversation_item_added")
    def _on_item(ev: ConversationItemAddedEvent) -> None:
        if not isinstance(ev.item, ChatMessage):
            return
        m = ev.item.metrics
        if not m:
            return
        e2e = m.get("e2e_latency")
        if ev.item.role == "assistant" and e2e is not None:
            logger.info("[metrics] turn e2e_latency=%.3fs", e2e)

    @session.on("session_usage_updated")
    def _on_usage(ev: SessionUsageUpdatedEvent) -> None:
        for usage in ev.usage.model_usage:
            logger.info("[usage] %s/%s: %s", usage.provider, usage.model, usage)

    await session.start(
        agent=MossaicAgent(moss_client, index_name, ctx, db_pool=db_pool),
        room=ctx.room,
    )


def run() -> None:
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))


if __name__ == "__main__":
    run()
