# Why Mossaic is the Right Showcase for Moss

> *An argument, not a tour. Written for a moss.dev decision-maker who already knows Moss is fast and now has to decide what to put in front of developers.*

## 1. The problem

Moss is sub-10ms, hybrid, honest about its tradeoffs, and a joy to integrate. None of that is visible from a docs page. A developer reading benchmarks on moss.dev has no way to *feel* what 8ms of retrieval latency actually buys them — it reads like any other vendor claim. They leave the page, open the comparison tab, and Moss becomes a bullet on a spreadsheet.

What that developer needs is a demo they can **talk to**. Not a text box, not a curl example, not a screenshot of a dashboard — a live conversation where retrieval latency is *audible*. Mossaic is that demo.

## 2. The approach

Mossaic is a voice-first reference application with two trust surfaces and one shared Moss index:

- A **public surface** (`web/` + `voice-agent/`) a prospective developer lands on, clicks once, and starts talking to. Read-only Moss.
- An **admin surface** (`admin/`) an employee uses to manage the knowledge base from a Slack channel. Read+write Moss + Neon + analytics, via OpenClaw.

Both surfaces call the **same** `MOSS_PROJECT_ID` and `MOSS_INDEX_NAME`. The public voice agent uses the **always-retrieve pattern**: every user turn triggers a Moss query unconditionally — no function tool, no LLM deciding whether to search, no cached retrieval. Moss is fast enough that the "should I search?" question doesn't need to exist anymore.

That choice is the whole thesis of the demo. You couldn't do it with a slower vector database. You can do it with Moss.

## 3. Why voice

Voice is the single most demanding latency environment in consumer software. A human conversation has a turn-taking budget of roughly 200–300ms; anything above that starts to feel robotic. Inside that budget you have to fit:

- STT finalization
- Retrieval
- LLM first-token
- TTS first-audio
- Network round-trips to three or four providers

If retrieval costs you 150ms, you have lost. If retrieval costs you 8ms, you forget retrieval is even in the loop. **Voice is the only demo context where Moss's latency advantage is immediately, viscerally obvious** — on a text-chat demo, the user cannot tell the difference between 8ms and 80ms retrieval, so the entire value prop of Moss evaporates into "yeah, it works." On voice, the difference is *the difference between a conversation and an awkward pause*.

Every voice conversation with Mossaic is therefore a live latency benchmark disguised as a product. That is unusual for a developer demo: most of them hide the latency story. Mossaic makes it the point.

## 4. Why hybrid (the Alpha Slider)

Moss is not just fast, it is *hybrid*. Every query is a blend of BM25 keyword scoring and vector semantic scoring, mediated by a single `alpha` in `[0, 1]`:

- `alpha = 0` — pure BM25. Best for SKUs, product names, error codes, proper nouns, anything where the user literally typed the answer.
- `alpha = 1` — pure vector. Best for rephrasing, synonyms, conceptual questions, "what is the thing that…" style queries.
- `alpha = 0.5` — the crossover, where hybrid genuinely beats either pole.

Explaining that tradeoff in prose is tedious. **Letting a developer drag a slider and watch the results re-rank live is the entire lesson in five seconds.** The Alpha Slider component in `web/components/demos/alpha-slider.tsx` is a debounced server action into the exact same Moss index the voice agent uses. One slider, one index, one key, zero index rebuilds. The developer leaves with an intuitive sense of what `alpha` means, which is exactly the intuition they need to use Moss in their own product.

Competing vector databases either don't support BM25 at all, or require you to run it as a separate service and merge rankings yourself. Moss hands you hybrid as a single parameter, and the Alpha Slider makes that single parameter *physical*.

## 5. Why two trust surfaces

A real production Moss deployment has two audiences:

1. **Customers**, who should be able to query the index and nothing else.
2. **Operators**, who need to add documents, reindex, inspect jobs, run analytics, and debug quality issues.

Most demo repos collapse those into one surface and a single README paragraph that says "in production, you'd add auth here." That paragraph is where 80% of the real engineering lives. Mossaic refuses to hand-wave it: the public surface is a lightweight read-only Moss client, the admin surface is a full OpenClaw gateway on Slack, and the boundary is *at the capability layer*, not the data layer.

**Knowledge flows one way:** admin → Moss → public. An employee pastes a doc into Slack, the concierge agent chunks and indexes it, and the next customer voice turn can retrieve it. No redeploy, no queue, no cache bust — just the shared index doing what indexes do. A developer reading Mossaic sees not just *how to consume Moss* but *how to operate Moss*, in one repo, with the same SDK.

## 5b. Why the Moss voice runtime (not a bolt-on LiveKit stack)

Mossaic used to be a textbook LiveKit Agents project: `livekit-agents` for the pipeline, `livekit-plugins-deepgram` for STT, `livekit-plugins-openai` for LLM + TTS, `livekit-plugins-cartesia` as a TTS alternative, a LiveKit Cloud account, and a Vercel API route that minted tokens with `livekit-server-sdk`. Six separate accounts, six API keys, six places where a 10pm-on-Friday outage could surface.

Mossaic now runs on `moss-voice-agent-manager`, the **Moss-managed voice runtime**. `MossAgentSession` is a drop-in replacement for `AgentSession` — the same `on_user_turn_completed` hook, the same `Agent` class, the same LiveKit-Agents-native surface — but the STT/LLM/TTS providers are resolved from the Moss platform at boot, the WebRTC transport is a Moss project rather than a LiveKit Cloud account, and token minting on the frontend uses `@moss-tools/voice-server` against the same Moss credentials the index uses.

Concretely, the developer env file went from:

```
MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME,
LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL,
OPENAI_API_KEY, DEEPGRAM_API_KEY, CARTESIA_API_KEY,
# and configure the STT/LLM/TTS stack in code
```

to:

```
MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME, MOSS_VOICE_AGENT_ID
# provider config lives on the Moss platform dashboard
```

Three things this buys Moss as a showcase:

1. **"One project" is literally true.** The Moss project ID that powers the hybrid search index is the *same* project ID that runs the voice agent. A developer forking Mossaic does not have to learn a second product to go from "I want Moss search" to "I want Moss voice."
2. **Moss-native deployment.** `moss-agent deploy` ships the voice agent directly to the Moss-managed runtime, with `moss-agent logs` and `moss-agent transcripts` as first-class debugging tools. No Fly.io machines to babysit, no LiveKit worker pool to scale, no observability sidecar to wire up.
3. **Provider churn becomes a dashboard toggle.** Want to try ElevenLabs TTS? Groq LLM? Noise cancellation on? The platform resolves them at boot; the agent source code does not change. That is a *very* strong story for a developer who already knows how much of a voice-agent project is "which provider am I pointing at this week."

This is the architectural version of the Alpha Slider argument: Moss exposes the thing most vector databases hide. Where Alpha Slider surfaces hybrid search as a physical control, `moss-voice-agent-manager` surfaces voice-runtime operations as platform config. Both are load-bearing demos of *what Moss is for*.

## 6. Why OpenClaw for admin

The admin workflows — index a doc, query the index, chunk text, monitor jobs, inspect health — are exactly the kind of tools OpenClaw exists to expose. Rather than building a bespoke admin UI, Mossaic wires those tools into an OpenClaw gateway that speaks Slack over Socket Mode. The result:

- Every employee is a knowledge operator with **zero custom UI**.
- New tools (say, "reingest all docs tagged `api-v2`") are just another line in `openclaw.config.json5`.
- The agent persona lives in `SOUL.md` and is edited in prose, not code.
- Distributed tracing (`opik-openclaw`), rate limiting, Redis sessions, and health reporting are off-the-shelf extensions — exactly the "production extensions" mentioned in the one-pager.

OpenClaw is how you'd actually build this in a real company. Mossaic does not pretend otherwise, and in doing so it gives moss.dev a natural partnership story: *Moss for retrieval, OpenClaw for operations.* The two fit together the way Postgres and a migration tool fit together.

## 7. Why this architecture is the best showcase for Moss

Enumerating, because the rest of this doc is long:

**(a) Fastest time-to-wow.** Land on the page, click one button, talk, hear an answer. No signup, no API key, no code. The first impression of Moss happens in under ten seconds.

**(b) Exercises the whole SDK surface.** `loadIndex`, `query` with `alpha`, `add_docs`, metadata filtering, job status, index inspection — all of them get hit across the two surfaces. A developer reading Mossaic sees every Moss capability they will ever use, in context, in real code.

**(c) Honest about latency.** Voice makes retrieval latency audible. You literally *cannot cheat* on a voice demo — if Moss were slow, the conversation would stutter, and the developer would hear it. This is the rare demo where the system is *incentivized* to be honest about performance.

**(d) Copy-paste reusable.** The whole repo is ~1000 lines of glue across three surfaces. A developer can fork Mossaic, swap env vars, point it at their own Moss index, and ship their own voice-grounded product in a day. The one-pager says this out loud; the code is structured to make it true.

**(e) Teaches the index-centric mental model.** Moss wants you to think in terms of a single index shared across capabilities, not as a collection of embeddings-and-a-rerank-service-and-a-keyword-layer. Mossaic's "one index, two surfaces, one key" architecture *is* the Moss mental model, rendered in running code.

## 8. Benefits summary

- **Speed is felt, not claimed.** Voice makes Moss's sub-10ms retrieval viscerally obvious.
- **Hybrid is playable, not explained.** The Alpha Slider turns a parameter into a physical control.
- **Developer ergonomics.** ~1000 lines of glue, `pnpm dev`, five env vars, you're running.
- **Reference architecture.** Two surfaces, one index, real trust boundary — exactly how Moss is used in production.
- **Copy-paste adoption path.** Fork, swap creds, ship. The one-pager's "think 'I want this for my product', clone the repo, fill in 5 env vars, `pnpm dev`" flow is the actual flow.
- **Moss-first positioning.** The voice runtime *is* Moss (via `moss-voice-agent-manager`), the hybrid index *is* Moss, and the admin surface is how you operate Moss. Every supporting service (OpenClaw, Slack, Neon, Redis, Anthropic for admin) exists to make Moss's core value visible. Moss is not a bullet on a diagram — it is the hinge the whole system rotates around, and the env file proves it: one Moss project, one key, four Moss variables total.

## 9. Alternatives considered and rejected

**A text-only chat demo.** Rejected: no latency story. A developer can't tell the difference between 8ms and 80ms retrieval in a chat bubble, so the entire reason to choose Moss disappears. The demo becomes generic RAG, and Moss becomes interchangeable with any vector DB. Mossaic's voice surface exists specifically to prevent this.

**A hosted playground with no code.** Rejected: no adoption path. A developer can poke at a playground and leave, but they can't see how to wire Moss into their own stack, so the demo converts at roughly zero. Mossaic is a *repository* first and a product second — the code is the pitch.

**A monolithic single-surface app.** Rejected: no trust story, no admin story. Collapsing the admin and public surfaces into one app hand-waves the exact engineering problem every prospective Moss customer is actually going to hit in production. The two-surface split is not architectural indulgence; it is the correct answer to *"how do I run Moss at a company with more than one user?"*

**A stand-alone voice agent without hybrid search UI.** Rejected: leaves the hybrid story on the table. The voice agent alone shows speed; the Alpha Slider alone shows hybrid; together they show the two things that make Moss *Moss*. Shipping only one leaves money on the table.

**A direct LiveKit + Deepgram + OpenAI + Cartesia stack (the original Mossaic).** Rejected: fragments the Moss story across four vendor accounts. Every line of `session = AgentSession(stt=deepgram.STT(), llm=openai.LLM(...), tts=cartesia.TTS(...), vad=silero.VAD.load())` is a line where Moss is *absent*. `moss-voice-agent-manager` collapses those four provider integrations into a platform-resolved `MossAgentSession`, which makes the voice agent a showcase of Moss instead of a showcase of five other vendors with Moss bolted onto the side.

---

Mossaic is not a demo in the marketing sense. It is a reference architecture that happens to be fun to talk to. That is exactly what a developer evaluating moss.dev should land on — and exactly what moss.dev should ship as the canonical "hello world" for Moss.
