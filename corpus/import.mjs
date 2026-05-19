// import.mjs — Import the Outlay dataset into Moss.
//
// Usage:
//   npm start                                                 (reads .env)
//   MOSS_PROJECT_ID=... MOSS_PROJECT_KEY=... npm start        (shell exports)
//
// Layout is chosen interactively. To skip the prompt (CI, scripts):
//   node import.mjs --layout=2
//   OUTLAY_LAYOUT=2 npm start
//
// Batch size (docs per createIndex/addDocs call) defaults to indexer's
// DEFAULT_BATCH_SIZE (20). Override if you're hitting size limits:
//   node import.mjs --batch-size=10
//   OUTLAY_BATCH_SIZE=10 npm start
//
// Index-limit pre-flight uses 3 (Moss free-tier cap) by default. Raise it
// for paid tiers:
//   OUTLAY_INDEX_LIMIT=10 npm start
//
// Name suffix appended to every index name. Use this to bypass a wedged
// server-side build for a name (Moss can refuse new createIndex calls with
// 409 "build in progress" for hours after an interrupted run):
//   node import.mjs --name-suffix=v2
//   OUTLAY_NAME_SUFFIX=v2 npm start
//
// See README.md for the full design and what each layout means.

import { MossClient } from '@moss-dev/moss'
import matter from 'gray-matter'
import { parse as parseCsv } from 'csv-parse/sync'
import fs from 'node:fs/promises'
import path from 'node:path'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import { requireEnv } from './env.mjs'
import { clean, flatTags } from './metadata.mjs'
import { startSpinner } from './progress.mjs'
import { upsertIndex } from './indexer.mjs'

// ---- Config ----
const DATA_DIR = './data'                  // path to the dataset root
const MODEL_ID = 'moss-minilm'             // mediumlm wedged Moss-side builds; sticking with minilm and using metadata filters at query time to keep survey rows from flooding top-K

// Layout definitions. Each index is { name, types }. `types: null` = "every doc."
const LAYOUTS = {
  '1': {
    label: 'Single index — outlay-research',
    indexes: [
      { name: 'outlay-research', types: null },
    ],
  },
  '2': {
    label: 'Two indexes — outlay-primary + outlay-synthesized',
    indexes: [
      {
        name: 'outlay-primary',
        types: ['interview', 'survey-response'],
      },
      {
        name: 'outlay-synthesized',
        types: ['persona', 'quarterly-report', 'cs-snapshot', 'affinity-map', 'survey-questions', 'survey-summary'],
      },
    ],
  },
  '3': {
    label: 'Three indexes — outlay-voice + outlay-analysis + outlay-account',
    indexes: [
      {
        name: 'outlay-voice',
        types: ['interview', 'survey-response'],
      },
      {
        name: 'outlay-analysis',
        types: ['persona', 'quarterly-report', 'affinity-map', 'survey-questions', 'survey-summary'],
      },
      {
        name: 'outlay-account',
        types: ['cs-snapshot'],
      },
    ],
  },
}

// ---- Setup ----
requireEnv()
const client = new MossClient(
  process.env.MOSS_PROJECT_ID,
  process.env.MOSS_PROJECT_KEY,
)

// ---- Helpers ----
async function readMarkdown(filepath) {
  const raw = await fs.readFile(filepath, 'utf8')
  const { data: metadata, content } = matter(raw)
  return { metadata, body: content.trim() }
}

function resolveNameSuffix() {
  // CLI flag wins over env var. Returns '' when neither is set.
  // Suffix is sanitized to [a-z0-9-] so it's safe to interpolate into any
  // index name without breaking Moss's name restrictions.
  const cliArg = process.argv.find((a) => a.startsWith('--name-suffix='))
  let raw
  if (cliArg) raw = cliArg.split('=')[1]
  else if (process.env.OUTLAY_NAME_SUFFIX) raw = process.env.OUTLAY_NAME_SUFFIX
  if (!raw) return ''
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '')
  if (!cleaned) {
    console.error(`Invalid name suffix "${raw}". Must contain at least one a-z, 0-9, or - character.`)
    process.exit(1)
  }
  return cleaned
}

function applyNameSuffix(layout, suffix) {
  if (!suffix) return layout
  return {
    ...layout,
    indexes: layout.indexes.map((spec) => ({ ...spec, name: `${spec.name}-${suffix}` })),
  }
}

function resolveBatchSize() {
  // CLI flag wins over env var. Returns undefined when neither is set, which
  // lets upsertIndex fall through to its DEFAULT_BATCH_SIZE.
  const cliArg = process.argv.find((a) => a.startsWith('--batch-size='))
  if (cliArg) {
    const raw = cliArg.split('=')[1]
    const n = Number.parseInt(raw, 10)
    if (Number.isFinite(n) && n > 0) return n
    console.error(`Invalid --batch-size value: "${raw}". Must be a positive integer.`)
    process.exit(1)
  }
  if (process.env.OUTLAY_BATCH_SIZE) {
    const n = Number.parseInt(process.env.OUTLAY_BATCH_SIZE, 10)
    if (Number.isFinite(n) && n > 0) return n
    console.error(`Invalid OUTLAY_BATCH_SIZE value: "${process.env.OUTLAY_BATCH_SIZE}". Must be a positive integer.`)
    process.exit(1)
  }
  return undefined
}

// Pre-flight check: warn (and exit) if the chosen layout, combined with
// already-existing indexes on the Moss project, would exceed the account's
// index limit. Moss free tier caps at 3 indexes; the limit is configurable
// via OUTLAY_INDEX_LIMIT for paid tiers. Skipped silently if listIndexes
// fails — better to attempt the import and surface the real error than to
// block on a flaky pre-flight.
async function preflightIndexLimit(layout) {
  const limit = Number.parseInt(process.env.OUTLAY_INDEX_LIMIT, 10) || 3
  let existing
  try {
    existing = await client.listIndexes()
  } catch (err) {
    console.log(`Pre-flight: listIndexes failed (${err?.message ?? String(err)}); skipping limit check.`)
    return
  }
  const existingNames = new Set(existing.map((i) => i.name).filter(Boolean))
  const layoutNames = layout.indexes.map((i) => i.name)
  const finalNames = new Set([...existingNames, ...layoutNames])

  if (finalNames.size <= limit) {
    if (existing.length > 0) {
      const newCount = layoutNames.filter((n) => !existingNames.has(n)).length
      console.log(`Pre-flight: ${existing.length} existing + ${newCount} new = ${finalNames.size}/${limit} index slots used after run.`)
    }
    return
  }

  console.error('')
  console.error(`Pre-flight FAIL: this run would result in ${finalNames.size} total indexes, exceeding the limit of ${limit}.`)
  console.error('')
  console.error(`Existing indexes on this Moss project (${existing.length}):`)
  for (const n of existingNames) {
    const reused = layoutNames.includes(n)
    console.error(`  - ${n}${reused ? ' (will be upserted by this run)' : ' (occupies a slot but not part of this layout)'}`)
  }
  console.error(`Layout ${layout.key} will create/upsert (${layoutNames.length}):`)
  for (const n of layoutNames) {
    const exists = existingNames.has(n)
    console.error(`  - ${n}${exists ? ' (already exists)' : ' (would be newly created)'}`)
  }
  console.error('')
  console.error('Options:')
  const unrelated = [...existingNames].filter((n) => !layoutNames.includes(n))
  if (unrelated.length > 0) {
    console.error(`  - Delete the ${unrelated.length} unrelated index(es) above (Moss portal, or run \`npm run reset\` for outlay-* names)`)
  }
  console.error('  - Choose a smaller layout (1 < 2 < 3 indexes) at the import prompt')
  console.error(`  - Raise the limit if your Moss tier supports more: OUTLAY_INDEX_LIMIT=${finalNames.size} npm start`)
  process.exit(1)
}

async function resolveLayout() {
  // 1. CLI flag --layout=N
  const cliArg = process.argv.find((a) => a.startsWith('--layout='))
  if (cliArg) {
    const value = cliArg.split('=')[1]
    if (LAYOUTS[value]) return { key: value, ...LAYOUTS[value] }
    console.error(`Invalid --layout value: "${value}". Use 1, 2, or 3.`)
    process.exit(1)
  }

  // 2. Environment variable
  if (process.env.OUTLAY_LAYOUT) {
    const value = process.env.OUTLAY_LAYOUT
    if (LAYOUTS[value]) return { key: value, ...LAYOUTS[value] }
    console.error(`Invalid OUTLAY_LAYOUT value: "${value}". Use 1, 2, or 3.`)
    process.exit(1)
  }

  // 3. Interactive prompt (only if attached to a TTY)
  if (stdin.isTTY) {
    console.log('')
    console.log('Choose a Moss index layout:')
    console.log('')
    for (const [key, layout] of Object.entries(LAYOUTS)) {
      console.log(`  ${key}) ${layout.label}`)
    }
    console.log('')
    const rl = createInterface({ input: stdin, output: stdout })
    const answer = (await rl.question('Choice [1]: ')).trim() || '1'
    rl.close()
    if (LAYOUTS[answer]) return { key: answer, ...LAYOUTS[answer] }
    console.error(`Invalid choice: "${answer}". Use 1, 2, or 3.`)
    process.exit(1)
  }

  // 4. Non-interactive fallback
  console.log('Non-interactive run with no --layout flag; defaulting to layout 1 (single index).')
  return { key: '1', ...LAYOUTS['1'] }
}

async function createOrUpsert(indexName, docs, batchSize) {
  if (docs.length === 0) {
    console.log(`  ! Skipping "${indexName}" — no documents matched its types.`)
    return
  }

  const spinner = startSpinner(`Upserting ${docs.length} docs into "${indexName}"`)
  const onProgress = (p) => {
    if (p?.progress == null) return
    const phase = p.currentPhase ? ` (${p.currentPhase})` : ''
    spinner.update(`"${indexName}" — ${p.status ?? 'working'} ${p.progress}%${phase}`)
  }
  const onAttempt = ({ attempt, maxAttempts, error, willRetry }) => {
    if (!willRetry) return
    const msg = (error?.message ?? '').split('\n')[0].slice(0, 80)
    spinner.update(`"${indexName}" — transient failure (${msg}); retry ${attempt + 1}/${maxAttempts}`)
  }
  // Render the indexer's structured action events. Event shapes:
  //   { kind: 'batching', batchCount, batchSize, totalDocs }  — multi-batch announce
  //   { kind: 'batch-progress', batchNum, totalBatches,       — between batches
  //       batchDocCount }
  //   { kind: 'upserting' }                                    — initial addDocs probe
  //   { kind: 'creating' }                                     — fell back to createIndex
  //   { kind: 'polling-job', jobId, elapsedMs, status?, error? } — build progress
  //   { kind: 'waiting-for-build', elapsedMs, info }           — wedge-recovery
  //
  // The spinner dedupes identical consecutive labels, so polling-job (5s
  // natural cadence) doesn't need throttling. The wedge-wait heartbeat is
  // throttled because its status rarely changes.
  const WAIT_HEARTBEAT_MS = 30_000
  const onAction = (() => {
    let currentBatch = null    // { num, total, size }
    let lastWedgeEmitAt = null
    const batchPrefix = () => currentBatch ? `[batch ${currentBatch.num}/${currentBatch.total}] ` : ''
    return (action) => {
      if (action?.kind === 'batching') {
        spinner.update(
          `Index "${indexName}" — uploading ${action.totalDocs} docs in ` +
          `${action.batchCount} batches of up to ${action.batchSize}`,
        )
        return
      }
      if (action?.kind === 'batch-progress') {
        currentBatch = { num: action.batchNum, total: action.totalBatches, size: action.batchDocCount }
        // Don't emit a separate line — the next state event (upserting/creating/
        // polling-job) will pick up the batch prefix and carry the context.
        return
      }
      if (action?.kind === 'creating') {
        const seedSize = currentBatch?.size ?? docs.length
        spinner.update(
          `${batchPrefix()}Index "${indexName}" not found — creating with ${seedSize} docs (model: ${MODEL_ID})`,
        )
        return
      }
      if (action?.kind === 'polling-job') {
        const { jobId, elapsedMs, status, error } = action
        const elapsedSec = Math.round(elapsedMs / 1000)
        if (error) {
          const msg = (error.message ?? String(error)).split('\n')[0].slice(0, 80)
          spinner.update(`${batchPrefix()}"${indexName}" (job ${jobId}) — poll failed: ${msg}; retrying — ${elapsedSec}s`)
          return
        }
        const phase = status?.currentPhase ?? status?.phase ?? status?.status ?? 'building'
        const progStr = typeof status?.progress === 'number' ? ` ${Math.round(status.progress)}%` : ''
        spinner.update(`${batchPrefix()}"${indexName}" build (job ${jobId}) — ${phase}${progStr} — ${elapsedSec}s elapsed`)
        return
      }
      if (action?.kind === 'waiting-for-build') {
        const now = Date.now()
        if (lastWedgeEmitAt !== null && now - lastWedgeEmitAt < WAIT_HEARTBEAT_MS) return
        const elapsedSec = Math.round(action.elapsedMs / 1000)
        const info = action.info
        let statusPart = 'no status available'
        if (info) {
          const st = info.status ?? info.state ?? 'unknown'
          const prog = typeof info.progress === 'number' ? ` ${Math.round(info.progress)}%` : ''
          statusPart = `${st}${prog}`
        }
        spinner.update(
          `${batchPrefix()}Index "${indexName}" prior build still settling — ${elapsedSec}s elapsed (${statusPart}). ` +
          `Run \`npm run reset\` to clear if this persists.`,
        )
        lastWedgeEmitAt = now
        return
      }
      // 'upserting' or unknown — leave the prior spinner label
    }
  })()

  try {
    const { action, batches } = await upsertIndex(client, indexName, docs, {
      modelId: MODEL_ID,
      batchSize, // undefined → indexer uses DEFAULT_BATCH_SIZE
      onProgress,
      onAttempt,
      onAction,
    })
    const batchStr = batches > 1 ? ` (across ${batches} batches)` : ''
    if (action === 'created') {
      spinner.succeed(`  ✓ Created "${indexName}" with ${docs.length} docs${batchStr} (model: ${MODEL_ID}).`)
    } else {
      spinner.succeed(`  ↻ Upserted ${docs.length} docs to "${indexName}"${batchStr}.`)
    }
  } catch (err) {
    spinner.fail(`"${indexName}": ${(err?.message ?? String(err)).split('\n')[0]}`)
    // Surface the full error chain so the operator can see what Moss
    // actually said. The wrapped error from indexer.mjs preserves the
    // original via `cause`, so the chain reveals e.g. HTTP status codes.
    let chain = err?.cause
    while (chain) {
      console.error(`  cause: ${chain?.message ?? String(chain)}`)
      chain = chain?.cause
    }
    throw err
  }

  await client.loadIndex(indexName)
}

// ---- Build document list ----
const documents = []

// Interviews (55)
const interviewDir = path.join(DATA_DIR, 'interviews')
for (const file of (await fs.readdir(interviewDir)).filter((f) => f.endsWith('.md'))) {
  const { metadata, body } = await readMarkdown(path.join(interviewDir, file))
  documents.push({
    id: metadata.id,
    text: body,
    metadata: clean({
      type: 'interview',
      date: metadata.date,
      study: metadata.study,
      persona: metadata.persona,
      segment: metadata.segment,
      company: metadata.company,
      company_size: metadata.company_size,
      vertical: metadata.vertical,
      interviewer: metadata.interviewer,
      prior_tool: metadata.prior_tool,
      participant_name: metadata.participant_name,
      participant_role: metadata.participant_role,
      tags: flatTags(metadata.tags),
    }),
  })
}

// Personas (4)
for (const slug of ['controller', 'submitter', 'cfo', 'ap-specialist']) {
  const { metadata, body } = await readMarkdown(path.join(DATA_DIR, 'personas', `${slug}.md`))
  documents.push({
    id: metadata.id,
    text: body,
    metadata: clean({
      type: 'persona',
      persona_name: metadata.name,
      date: metadata.date,
      anchor_subject: metadata.anchor_subject,
      tags: flatTags(metadata.tags),
    }),
  })
}

// Reports (2)
for (const slug of ['quarterly-2026-q1', 'quarterly-2025-q4']) {
  const { metadata, body } = await readMarkdown(path.join(DATA_DIR, 'reports', `${slug}.md`))
  documents.push({
    id: metadata.id,
    text: body,
    metadata: clean({
      type: 'quarterly-report',
      date: metadata.date,
      study: metadata.study,
      tags: flatTags(metadata.tags),
    }),
  })
}

// CS snapshot (1)
{
  const { metadata, body } = await readMarkdown(
    path.join(DATA_DIR, 'customer-success', 'cs-snapshot-2026-q1.md'),
  )
  documents.push({
    id: metadata.id,
    text: body,
    metadata: clean({
      type: 'cs-snapshot',
      date: metadata.date,
      study: metadata.study,
      tags: flatTags(metadata.tags),
    }),
  })
}

// Affinity map (1)
{
  const { metadata, body } = await readMarkdown(
    path.join(DATA_DIR, 'affinity-maps', 'mobile-friction-2026-04.md'),
  )
  documents.push({
    id: metadata.id,
    text: body,
    metadata: clean({
      type: 'affinity-map',
      date: metadata.date,
      study: metadata.study,
      tags: flatTags(metadata.tags),
    }),
  })
}

// Survey questions + summary (2)
for (const file of ['questions.md', 'summary.md']) {
  const { metadata, body } = await readMarkdown(path.join(DATA_DIR, 'survey', file))
  documents.push({
    id: metadata.id,
    text: body,
    metadata: clean({
      type: metadata.type, // 'survey-questions' or 'survey-summary'
      date: metadata.date,
      tags: flatTags(metadata.tags),
    }),
  })
}

// Survey responses — 142 docs, one per row
{
  const csvRaw = await fs.readFile(path.join(DATA_DIR, 'survey', 'responses.csv'), 'utf8')
  const rows = parseCsv(csvRaw, { columns: true, skip_empty_lines: true, trim: true })
  for (const r of rows) {
    const text =
      `Survey respondent ${r.respondent_id} (${r.role}, ${r.company_size}, ` +
      `${r.tenure_months} months tenure, prior tool: ${r.q9 || 'unknown'}). ` +
      `Submitted ${r.submitted_at}. ` +
      `Setup easy: ${r.q1}/5. Policy clear: ${r.q2}/5. Recommend: ${r.q3}/5. ` +
      `Confident submitting: ${r.q4}/5. Mobile capture satisfied: ${r.q5}/5. ` +
      `Approvals quick: ${r.q6}/5. ` +
      `Most frustrating: "${r.q7}". One thing different: "${r.q8}". ` +
      `One thing to change: "${r.q10}".`
    documents.push({
      id: `SURVEY#row-${r.respondent_id}`,
      text,
      metadata: clean({
        type: 'survey-response',
        submitted_at: r.submitted_at,
        company_size: r.company_size,
        role: r.role,
        tenure_months: Number(r.tenure_months) || 0,
        q1: Number(r.q1) || 0,
        q2: Number(r.q2) || 0,
        q3: Number(r.q3) || 0,
        q4: Number(r.q4) || 0,
        q5: Number(r.q5) || 0,
        q6: Number(r.q6) || 0,
        prior_tool: (r.q9 || '').toLowerCase(),
      }),
    })
  }
}

console.log(`Prepared ${documents.length} documents.`)

// ---- Resolve layout + batch size + name suffix, then create/upsert each index ----
const rawLayout = await resolveLayout()
const batchSize = resolveBatchSize()
const nameSuffix = resolveNameSuffix()
const layout = applyNameSuffix(rawLayout, nameSuffix)
console.log(`\nLayout ${layout.key}: ${layout.label}`)
if (nameSuffix) console.log(`Name suffix: indexes will be created as "<base>-${nameSuffix}" (bypasses wedged builds on the base names)`)
if (batchSize) console.log(`Batch size override: ${batchSize} docs/batch`)

await preflightIndexLimit(layout)

for (const spec of layout.indexes) {
  const docs = spec.types
    ? documents.filter((d) => spec.types.includes(d.metadata.type))
    : documents
  console.log(`\nIndex "${spec.name}" — ${docs.length} docs:`)
  await createOrUpsert(spec.name, docs, batchSize)
}

console.log('\nDone. All indexes loaded and ready to query.')
