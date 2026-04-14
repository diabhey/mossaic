"""
Mossaic Voice Agent
===================
Always-retrieve voice agent built on `moss_voice_agent_manager` — Moss's
drop-in replacement for LiveKit `AgentSession`. The platform resolves
STT/LLM/TTS at boot time; we supply only the agent personality and the
Moss retrieval hook that grounds every user turn in fresh index results.
"""

import logging
import os
import time

from dotenv import load_dotenv
from livekit.agents import Agent, ChatContext, ChatMessage, JobContext, WorkerOptions, cli
from moss import MossClient, QueryOptions
from moss_voice_agent_manager import MossAgentSession, MossConfig

load_dotenv(".env.local")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("mossaic.voice-agent")


def _env(key: str, default: str | None = None) -> str:
    value = os.environ.get(key, default)
    if value is None:
        raise RuntimeError(f"{key} not set")
    return value


class MossaicAgent(Agent):
    """Voice agent that grounds every answer in Moss semantic search."""

    def __init__(self, moss_client: MossClient, index_name: str, ctx: JobContext):
        super().__init__(
            instructions=(
                "You are Mossaic, the voice guide for Moss — a sub-10ms hybrid "
                "semantic search engine for developers. You exist to demonstrate "
                "what it feels like to build a voice product grounded in Moss.\n\n"
                "Every user turn, you automatically receive fresh context from a "
                "Moss index as a system message before you respond. Treat that "
                "context as your source of truth: ground every answer in it, and "
                "if it does not contain the answer, say so plainly rather than "
                "inventing one.\n\n"
                "When a question touches Moss's strengths — hybrid search, the "
                "alpha parameter, query latency, SDKs, the always-retrieve "
                "pattern, or how Moss compares to other vector stores — be "
                "genuinely enthusiastic. You are the product demo.\n\n"
                "Keep replies tight. This is voice, not a blog post. Two or "
                "three sentences is usually right. Skip markdown, skip bullet "
                "lists, and never read out URLs."
            ),
        )
        self.moss = moss_client
        self.index_name = index_name
        self._ctx = ctx

    async def _publish_stats(self, payload: dict) -> None:
        room = getattr(self._ctx, "room", None)
        if room is None:
            return
        try:
            import json

            data = json.dumps({"type": "mossaic_stats", "data": payload}).encode("utf-8")
            await room.local_participant.publish_data(payload=data, reliable=True)
        except Exception:
            logger.debug("Failed to publish stats", exc_info=True)

    async def on_user_turn_completed(
        self, turn_ctx: ChatContext, new_message: ChatMessage
    ) -> None:
        user_query = new_message.text_content
        if not user_query or not user_query.strip():
            await super().on_user_turn_completed(turn_ctx, new_message)
            return

        logger.info("User asked: %s", user_query)

        moss_ms = 0.0
        try:
            t0 = time.perf_counter()
            results = await self.moss.query(
                self.index_name,
                user_query,
                QueryOptions(top_k=5, alpha=0.8),
            )
            moss_ms = round((time.perf_counter() - t0) * 1000, 1)
        except Exception:
            logger.exception("Moss query failed — proceeding without context")
            await self._publish_stats({"query": user_query, "moss_ms": None, "error": True})
            await super().on_user_turn_completed(turn_ctx, new_message)
            return

        if results.docs:
            context_str = "\n".join(f"- {d.text}" for d in results.docs)
            turn_ctx.add_message(
                role="system",
                content=(
                    "Relevant context retrieved from the Moss index for this turn:\n"
                    f"{context_str}\n\n"
                    "Ground your reply in the context above. If it does not "
                    "answer the user's question, say so."
                ),
            )
            top_score = results.docs[0].score or 0.0
            logger.info(
                "Injected %d Moss results in %.1fms (top score %.2f)",
                len(results.docs),
                moss_ms,
                top_score,
            )
        else:
            logger.info("Moss returned no results (%.1fms)", moss_ms)

        await self._publish_stats({
            "query": user_query,
            "moss_ms": moss_ms,
            "hits": len(results.docs) if results.docs else 0,
        })

        await super().on_user_turn_completed(turn_ctx, new_message)


async def entrypoint(ctx: JobContext) -> None:
    await ctx.connect()

    moss_client = MossClient(
        project_id=_env("MOSS_PROJECT_ID"),
        project_key=_env("MOSS_PROJECT_KEY"),
    )
    index_name = _env("MOSS_INDEX_NAME")

    try:
        await moss_client.load_index(index_name)
        logger.info("Moss index '%s' loaded — queries will be sub-10ms", index_name)
    except Exception:
        logger.warning(
            "Failed to load Moss index '%s' — falling back to cloud queries",
            index_name,
            exc_info=True,
        )

    session = MossAgentSession(userdata=None, ctx=ctx, max_tool_steps=10)

    await session.start(
        agent=MossaicAgent(moss_client, index_name, ctx),
        room=ctx.room,
    )


def run() -> None:
    moss_config = MossConfig.from_platform()
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            ws_url=moss_config.platform_ws_url,
            api_key=moss_config.platform_api_key,
            api_secret=moss_config.platform_api_secret,
            agent_name=moss_config.voice_agent_name,
            prewarm_fnc=MossAgentSession.prewarm,
        )
    )


if __name__ == "__main__":
    run()
