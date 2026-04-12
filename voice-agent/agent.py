"""
Mossaic Voice Agent
===================
LiveKit voice agent with Moss semantic retrieval in the pipeline.
STT (Deepgram) → Moss query → LLM (OpenAI) → TTS (Cartesia)
"""

import logging
import os

from dotenv import load_dotenv
from livekit.agents import Agent, AgentSession, RunContext
from livekit.agents.llm import function_tool
from livekit.plugins import cartesia, deepgram, openai, silero
from moss import MossClient, QueryOptions

load_dotenv(".env.local")

logger = logging.getLogger("mossaic.voice-agent")
logging.basicConfig(level=logging.INFO)


class MossaicAgent(Agent):
    """Voice agent that grounds answers in Moss semantic search results."""

    def __init__(self):
        super().__init__(
            instructions=(
                "You are Mossaic, a helpful voice assistant that answers questions "
                "using a knowledge base powered by Moss semantic search. "
                "Always call `search_knowledge` before answering so your reply is "
                "grounded in retrieved content. Be concise and conversational — "
                "this is a voice interface, not a text chat."
            ),
        )
        self._moss = MossClient(
            os.environ["MOSS_PROJECT_ID"],
            os.environ["MOSS_PROJECT_KEY"],
        )
        self._index_name = os.environ["MOSS_INDEX_NAME"]
        self._index_loaded = False

    async def on_enter(self) -> None:
        """Preload Moss index into memory for sub-10ms queries."""
        await super().on_enter()
        if not self._index_loaded:
            try:
                logger.info("Loading Moss index '%s' into memory...", self._index_name)
                await self._moss.load_index(self._index_name)
                self._index_loaded = True
                logger.info("Moss index ready — queries will be sub-10ms")
            except Exception:
                logger.exception("Failed to load Moss index")

    @function_tool
    async def search_knowledge(self, query: str) -> str:
        """Search the knowledge base for information relevant to the user's question.

        Args:
            query: The search query derived from the user's question.

        Returns:
            Relevant passages from the knowledge base.
        """
        try:
            results = await self._moss.query(
                self._index_name,
                query,
                QueryOptions(top_k=5, alpha=0.5),
            )

            if not results or not results.data:
                return "No relevant information found in the knowledge base."

            passages = []
            for i, result in enumerate(results.data[:5], 1):
                text = getattr(result, "content", None) or getattr(result, "text", "")
                score = getattr(result, "score", 0)
                passages.append(f"[{i}] (score: {score:.2f}) {text}")

            return "\n\n".join(passages)
        except Exception as e:
            logger.exception("Moss query failed")
            return f"Search error: {e}"


def create_session(session: AgentSession, ctx: RunContext):
    session.start(
        agent=MossaicAgent(),
        llm=openai.LLM(model="gpt-4o-mini"),
        stt=deepgram.STT(),
        tts=cartesia.TTS(),
        vad=silero.VAD.load(),
    )


if __name__ == "__main__":
    from livekit import agents

    agents.cli.run_app(
        agents.WorkerOptions(
            entrypoint_fnc=create_session,
        ),
    )
