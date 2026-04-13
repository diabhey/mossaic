"""
Mossaic Voice Agent
===================
LiveKit voice agent with automatic Moss semantic retrieval.
Every user message triggers a Moss query — results are injected as
context before the LLM responds. No function tool, no LLM deciding
whether to search. Just always-retrieve.

Based on: https://docs.moss.dev/docs/integrations/livekit
"""

import logging
import os

from dotenv import load_dotenv
from livekit.agents import (
    Agent,
    AgentSession,
    ChatContext,
    ChatMessage,
    JobContext,
    WorkerOptions,
    cli,
)
from livekit.plugins import deepgram, openai, silero
from livekit.plugins.turn_detector.english import EnglishModel
from moss import MossClient, QueryOptions

load_dotenv(".env.local")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("mossaic.voice-agent")

MOSS_PROJECT_ID = os.environ["MOSS_PROJECT_ID"]
MOSS_PROJECT_KEY = os.environ["MOSS_PROJECT_KEY"]
INDEX_NAME = os.environ["MOSS_INDEX_NAME"]


class MossaicAgent(Agent):
    """Voice agent that grounds every answer in Moss semantic search."""

    def __init__(self, moss_client: MossClient):
        super().__init__(
            instructions=(
                "You are Mossaic, a helpful voice assistant that answers questions "
                "using a knowledge base. You will receive relevant context from the "
                "knowledge base as system messages before each response. Always base "
                "your answers on the provided context. If the context doesn't contain "
                "the answer, say so honestly. Be concise — this is voice, not text."
            ),
        )
        self.moss = moss_client

    async def on_user_turn_completed(
        self, turn_ctx: ChatContext, new_message: ChatMessage
    ) -> None:
        """Intercept every user message → search Moss → inject context → respond."""
        user_query = new_message.text_content
        if not user_query or not user_query.strip():
            await super().on_user_turn_completed(turn_ctx, new_message)
            return

        logger.info("User asked: %s", user_query)

        try:
            results = await self.moss.query(
                INDEX_NAME,
                user_query,
                QueryOptions(top_k=5, alpha=0.8),
            )

            if results.docs:
                context_str = "\n".join(f"- {d.text}" for d in results.docs)
                injection = (
                    f"Relevant context from knowledge base:\n{context_str}\n\n"
                    "Use this to answer the user."
                )
                turn_ctx.add_message(role="system", content=injection)
                logger.info(
                    "Injected %d Moss results (top score: %.2f)",
                    len(results.docs),
                    results.docs[0].score if results.docs[0].score else 0,
                )
            else:
                logger.info("No relevant context found in Moss index")
        except Exception:
            logger.exception("Moss search failed")

        await super().on_user_turn_completed(turn_ctx, new_message)


async def entrypoint(ctx: JobContext):
    await ctx.connect()

    moss_client = MossClient(
        project_id=MOSS_PROJECT_ID,
        project_key=MOSS_PROJECT_KEY,
    )

    try:
        await moss_client.load_index(INDEX_NAME)
        logger.info("Moss index '%s' loaded — queries will be sub-10ms", INDEX_NAME)
    except Exception:
        logger.warning(
            "Failed to load Moss index '%s' — queries will fall back to cloud",
            INDEX_NAME,
            exc_info=True,
        )

    session = AgentSession(
        stt=deepgram.STT(),
        llm=openai.LLM(model="gpt-4o"),
        tts=openai.TTS(),
        turn_detection=EnglishModel(),
        vad=silero.VAD.load(),
    )

    await session.start(
        agent=MossaicAgent(moss_client),
        room=ctx.room,
    )


if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))
