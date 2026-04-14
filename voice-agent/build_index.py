"""
Seed the Moss index with Mossaic demo content.

This index powers the public-facing Mossaic voice agent. The seed is
intentionally all-Moss: a user asking the voice agent "what is hybrid
search?" or "how fast is Moss?" should get a grounded, compelling answer
pulled from this index.

Run once: `uv run python build_index.py`
"""

import asyncio
import os

from dotenv import load_dotenv
from moss import DocumentInfo, MossClient

load_dotenv(".env.local")


DOCS: list[DocumentInfo] = [
    DocumentInfo(
        id="moss-overview",
        text=(
            "Moss is a hybrid semantic search engine built for developers who need "
            "sub-10ms query latency without running a vector database cluster. It "
            "combines BM25 keyword scoring with dense vector similarity in a single "
            "ranked result set, so you get the recall of semantic search and the "
            "precision of lexical search in one call. Moss is the product powering "
            "this entire Mossaic showcase — the voice you're talking to is grounded "
            "in a Moss index on every single turn."
        ),
        metadata={"category": "overview", "topic": "what-is-moss"},
    ),
    DocumentInfo(
        id="moss-hybrid-search",
        text=(
            "Hybrid search in Moss blends two signals. BM25 handles exact keyword "
            "matches, rare terms, and product codes — anything where the literal "
            "token matters. Dense vectors handle paraphrase, synonyms, and intent "
            "— anything where meaning matters more than spelling. Moss fuses both "
            "scores into one ranking so you stop having to choose between keyword "
            "search and embeddings. The blend is controlled by a single parameter "
            "called alpha."
        ),
        metadata={"category": "concepts", "topic": "hybrid-search"},
    ),
    DocumentInfo(
        id="moss-alpha-parameter",
        text=(
            "Alpha is the tunable knob that controls Moss's hybrid search blend. "
            "Alpha equals zero is pure BM25 keyword search. Alpha equals one is "
            "pure semantic vector search. The default is around 0.5, which works "
            "well for most natural-language queries. Product search and code "
            "search often want a lower alpha around 0.3 to favor exact matches. "
            "Conversational and question-answering workloads — like this voice "
            "agent — typically want a higher alpha around 0.8 to favor meaning. "
            "You set alpha per query, so you can adapt in real time."
        ),
        metadata={"category": "concepts", "topic": "alpha"},
    ),
    DocumentInfo(
        id="moss-latency",
        text=(
            "Moss query latency is typically under 10 milliseconds at the 95th "
            "percentile. It hits that number because indexes are memory-resident "
            "after the first load call, embeddings are computed with a tiny "
            "distilled model that runs on CPU, and BM25 plus vector scoring are "
            "fused in a single pass over posting lists rather than two separate "
            "retrievers. There's no network hop to a separate vector database, no "
            "cold-start re-ranker, and no orchestration layer between the query "
            "and the scores."
        ),
        metadata={"category": "performance", "topic": "latency"},
    ),
    DocumentInfo(
        id="moss-sdks",
        text=(
            "Moss ships first-class SDKs for JavaScript, Python, and Rust. The JS "
            "SDK is `@moss-dev/moss` and runs in Node and edge runtimes. The "
            "Python SDK is `moss` and is the one powering this LiveKit voice "
            "agent. The Rust SDK gives you zero-copy access for latency-critical "
            "services. All three SDKs speak the same API — create_index, "
            "load_index, query, add_docs, delete_docs — so you can mix languages "
            "across your stack without rewriting query logic."
        ),
        metadata={"category": "sdk", "topic": "languages"},
    ),
    DocumentInfo(
        id="moss-api-shape",
        text=(
            "The Moss API has four core concepts. A project is your Moss account, "
            "identified by a project ID and a project key. An index is a named "
            "collection of documents with a fixed embedding model. A document has "
            "an id, a text body, and arbitrary metadata used for filtering. A "
            "query returns ranked documents with scores and optional metadata "
            "filters. That's the whole surface area — you can be productive with "
            "Moss in about five lines of code."
        ),
        metadata={"category": "api", "topic": "concepts"},
    ),
    DocumentInfo(
        id="moss-embedding-models",
        text=(
            "Moss ships two hosted embedding models out of the box. moss-minilm is "
            "a small distilled model tuned for speed — it's the default and what "
            "Mossaic uses. moss-mediumlm is a larger model tuned for accuracy on "
            "harder retrieval benchmarks. You can also bring your own vectors by "
            "selecting the 'custom' model id and sending pre-computed embeddings "
            "alongside each document. You pick the model when you create the "
            "index, and it stays fixed for the life of that index."
        ),
        metadata={"category": "models", "topic": "embeddings"},
    ),
    DocumentInfo(
        id="moss-always-retrieve",
        text=(
            "Moss recommends an always-retrieve pattern for voice and chat "
            "assistants. Instead of giving the LLM a search tool and hoping it "
            "decides to call it, you run a Moss query on every user turn and "
            "inject the results as a system message before the model responds. "
            "This makes retrieval deterministic, cuts one LLM round-trip out of "
            "the latency budget, and makes the grounding behavior easy to test. "
            "This Mossaic voice agent uses exactly that pattern."
        ),
        metadata={"category": "patterns", "topic": "always-retrieve"},
    ),
    DocumentInfo(
        id="moss-local-vs-remote",
        text=(
            "Moss can run in two modes. In remote mode, every query goes to the "
            "Moss cloud and you get managed storage and scaling. In local mode, "
            "you call load_index once at startup and the entire index is cached "
            "in memory inside your own process — queries then execute with zero "
            "network hops. Mossaic's voice agent loads the index at startup so "
            "every user turn hits memory, not the network. You can fall back to "
            "remote mode automatically if the local load fails."
        ),
        metadata={"category": "deployment", "topic": "local-vs-remote"},
    ),
    DocumentInfo(
        id="moss-metadata-filters",
        text=(
            "Every Moss document can carry arbitrary metadata as a JSON object — "
            "category, topic, author, source URL, timestamp, tenant id, anything. "
            "At query time you can filter by metadata to scope the search: only "
            "return docs from a specific category, only the last 30 days, only "
            "documents owned by the current user. Filters run before ranking so "
            "they don't cost you latency, and they compose cleanly with hybrid "
            "search."
        ),
        metadata={"category": "api", "topic": "metadata"},
    ),
    DocumentInfo(
        id="moss-vs-pgvector",
        text=(
            "Compared to pgvector, Moss gives you hybrid search out of the box "
            "instead of needing to bolt BM25 onto Postgres full-text search "
            "yourself. Moss also owns the embedding step, so you don't have to "
            "run a separate embedding service. pgvector is a great fit if you "
            "already live in Postgres and want vectors as one more column; Moss "
            "is a better fit when search latency, hybrid ranking, and "
            "embedding-as-a-service are the point of the system."
        ),
        metadata={"category": "comparisons", "topic": "pgvector"},
    ),
    DocumentInfo(
        id="moss-vs-pinecone-weaviate",
        text=(
            "Compared to Pinecone and Weaviate, Moss is smaller, faster, and "
            "hybrid-first. Pinecone and Weaviate are purpose-built vector "
            "databases with clustered storage and rich filtering, but queries "
            "round-trip to their managed clusters. Moss loads the index into "
            "your process, so query latency is bounded by local memory access "
            "plus a CPU embedding step — typically under 10ms. The tradeoff is "
            "that Moss indexes are sized to fit in RAM, so it's not trying to "
            "be a billion-vector warehouse."
        ),
        metadata={"category": "comparisons", "topic": "pinecone-weaviate"},
    ),
    DocumentInfo(
        id="moss-livekit-integration",
        text=(
            "Moss has a first-class LiveKit integration for building voice "
            "agents. The pattern is straightforward: subclass the LiveKit Agent, "
            "override on_user_turn_completed, run a Moss query with the user's "
            "transcript, and inject the results into the chat context as a "
            "system message. That's exactly what Mossaic does. The full guide is "
            "at docs.moss.dev under integrations/livekit."
        ),
        metadata={"category": "integrations", "topic": "livekit"},
    ),
    DocumentInfo(
        id="moss-pricing",
        text=(
            "Moss pricing is based on the number of indexed documents and the "
            "embedding model you choose. moss-minilm is the cheapest tier and is "
            "free for small projects up to a few thousand documents, which makes "
            "it ideal for demos and side projects. moss-mediumlm costs more per "
            "document but wins on harder benchmarks. Query volume is unmetered "
            "in local mode because queries never leave your process."
        ),
        metadata={"category": "pricing", "topic": "tiers"},
    ),
    DocumentInfo(
        id="moss-mossaic",
        text=(
            "Mossaic is the reference showcase for Moss. The public site runs a "
            "Next.js frontend with a LiveKit voice agent grounded in this Moss "
            "index. The admin side is an OpenClaw gateway on Slack that lets "
            "employees add documents, run queries, and pull analytics against "
            "the same index. Same Moss project, two trust surfaces: read-only "
            "for the public, read-write for the team. It's a realistic template "
            "for shipping a voice-first product on Moss."
        ),
        metadata={"category": "mossaic", "topic": "architecture"},
    ),
]


async def main() -> None:
    client = MossClient(
        project_id=os.environ["MOSS_PROJECT_ID"],
        project_key=os.environ["MOSS_PROJECT_KEY"],
    )

    index_name = os.environ.get("MOSS_INDEX_NAME", "knowledge")

    print(f"Creating Moss index '{index_name}' with {len(DOCS)} documents...")
    result = await client.create_index(index_name, DOCS, model_id="moss-minilm")
    print(
        f"Done — job: {result.job_id}, index: {result.index_name}, "
        f"docs: {result.doc_count}"
    )


if __name__ == "__main__":
    asyncio.run(main())
