# Outlay Research Corpus

Synthetic UX research interview transcripts for a fictional B2B spend
management product called **Outlay**. Used to ground the Mossaic voice
agent in a believable cross-study research repository.

## What's here

- `PROMPT.md` — the generation prompt with `{{PARAM}}` placeholders.
- `manifest.json` — the 55-session matrix (study × persona × themes × tone).
- `generate.mjs` — calls the Claude API once per session, writes `sessions/<id>.md`.
- `ingest.mjs` — parses every `sessions/*.md`, chunks them, pushes to Moss.
- `sessions/` — generated transcripts. Five hand-written samples ship with
  the repo so the demo works before you spend on generation.

## Run

```bash
cd corpus
pnpm install

# 1. Generate the rest of the corpus (skips files that already exist)
ANTHROPIC_API_KEY=sk-... node generate.mjs

# Or generate a single session
ANTHROPIC_API_KEY=sk-... ONLY=S2-05 node generate.mjs

# 2. Ingest into Moss (creates the index if needed)
MOSS_PROJECT_ID=proj_... MOSS_PROJECT_KEY=key_... MOSS_INDEX_NAME=outlay_research node ingest.mjs
```

After ingestion, point the voice agent and web surface at the new index:

```bash
# .env.local for web/, .env for voice-agent/
MOSS_INDEX_NAME=outlay_research
```

## Design

Each session targets 2-3 of ten cross-cutting themes. Themes are
deliberately distributed so a single theme (e.g. "OCR misreads")
surfaces across multiple studies and personas in different language.
That cross-index theme retrieval is the moment the voice agent makes
Moss feel useful: a PM asks "did users ever complain about scanned
receipts being wrong?" and gets back excerpts from S1, S3, and S5,
none of which contain the word "OCR."

The five hand-written samples seed every theme at least once so the
demo works with zero generation cost. Run `generate.mjs` to fill in
the remaining 50.
