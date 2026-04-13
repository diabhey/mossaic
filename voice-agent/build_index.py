"""
Seed the Moss index with demo content.
Run once: python build_index.py

Add your own documents to the `docs` list below, or load from a JSON file.
"""

import asyncio
import os

from dotenv import load_dotenv
from moss import DocumentInfo, MossClient

load_dotenv(".env.local")


async def main():
    client = MossClient(
        project_id=os.environ["MOSS_PROJECT_ID"],
        project_key=os.environ["MOSS_PROJECT_KEY"],
    )

    index_name = os.environ.get("MOSS_INDEX_NAME", "knowledge")

    docs = [
        DocumentInfo(
            id="1",
            text="Our return policy allows returns within 30 days of purchase with a receipt.",
            metadata={"category": "returns", "topic": "policy"},
        ),
        DocumentInfo(
            id="2",
            text="Standard shipping takes 3-5 business days. Express shipping takes 1-2 days.",
            metadata={"category": "shipping", "topic": "delivery"},
        ),
        DocumentInfo(
            id="3",
            text="Technical support is available 24/7 via email at support@example.com.",
            metadata={"category": "support", "topic": "contact"},
        ),
    ]

    print(f"Creating index '{index_name}' with {len(docs)} documents...")
    result = await client.create_index(index_name, docs, model_id="moss-minilm")
    print(f"Done — job: {result.job_id}, index: {result.index_name}, docs: {result.doc_count}")


if __name__ == "__main__":
    asyncio.run(main())
