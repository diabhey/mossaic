// diagnose-real-doc.mjs — Isolate why real interview docs fail where the
// single fox-text test passed. Runs four tests in a 2x2 matrix:
//
//     ┌──────────────────────┬─────────────────────┐
//     │      Real text       │   ASCII-only text   │
//   ┌─┼──────────────────────┼─────────────────────┤
//   │M│ A: real + full meta  │ C: ASCII + full meta│
//   │e├──────────────────────┼─────────────────────┤
//   │t│ B: real + minimal    │ D: ASCII + minimal  │
//   │a│    metadata          │    metadata         │
//   └─┴──────────────────────┴─────────────────────┘
//
// SERIALIZED execution — each test creates its index, runs a query, and
// then DELETES the index before the next test starts. This is required on
// Moss's free tier (3-index limit): without per-test cleanup, the third
// test fails with HTTP 429 UsageLimitExceeded.
//
// At startup the script also cleans up any leftover diag-* indexes from
// prior runs so we begin with a free slot.
//
// Run with:
//   node --env-file-if-exists=.env diagnose-real-doc.mjs

import { MossClient } from '@moss-dev/moss'
import matter from 'gray-matter'
import fs from 'node:fs/promises'
import { requireEnv } from './env.mjs'
import { clean, flatTags } from './metadata.mjs'

requireEnv()

const MODEL_ID = 'moss-minilm'
const SOURCE = './data/interviews/INT-028_midmkt_controller_solene-marchetti.md'
const POLL_INTERVAL_MS = 5_000
const POLL_BUDGET_MS = 3 * 60 * 1000
const POST_DELETE_PAUSE_MS = 2_000   // give Moss a moment to free the slot
const RUN_ID = Date.now()

const client = new MossClient(process.env.MOSS_PROJECT_ID, process.env.MOSS_PROJECT_KEY)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function safeDelete(name, prefix = '   ') {
  try {
    await client.deleteIndex(name)
    console.log(`${prefix}deleted: ${name}`)
    return true
  } catch (err) {
    const msg = err?.message ?? String(err)
    if (/404|not found/i.test(msg)) {
      console.log(`${prefix}not found: ${name}`)
    } else {
      console.log(`${prefix}delete failed: ${name} — ${msg.split('\n')[0].slice(0, 100)}`)
    }
    return false
  }
}

// ---- Startup: report account state, clean up any prior diag-* indexes ----
console.log('Startup state:')
let priorIndexes = []
try {
  priorIndexes = await client.listIndexes()
  console.log(`  listIndexes: ${priorIndexes.length} index(es) visible`)
  if (priorIndexes.length) {
    for (const i of priorIndexes) console.log(`    - ${i.name ?? JSON.stringify(i)}`)
  }
} catch (err) {
  console.log(`  listIndexes failed: ${err?.message ?? String(err)}`)
}

const priorDiags = priorIndexes
  .map((i) => i.name)
  .filter((n) => typeof n === 'string' && n.startsWith('diag-'))
if (priorDiags.length) {
  console.log(`Cleaning up ${priorDiags.length} prior diag-* index(es) so we have free slots:`)
  for (const n of priorDiags) await safeDelete(n, '  ')
  await sleep(POST_DELETE_PAUSE_MS)
}
console.log('')

// ---- Load one real interview ----
const raw = await fs.readFile(SOURCE, 'utf8')
const { data: meta, content } = matter(raw)
const realText = content.trim()
const realMetadata = clean({
  type: 'interview',
  date: meta.date,
  study: meta.study,
  persona: meta.persona,
  segment: meta.segment,
  company: meta.company,
  company_size: meta.company_size,
  vertical: meta.vertical,
  interviewer: meta.interviewer,
  prior_tool: meta.prior_tool,
  participant_name: meta.participant_name,
  participant_role: meta.participant_role,
  tags: flatTags(meta.tags),
})

const stripNonAscii = (s) => s.replace(/[^\x00-\x7F]/g, '?')
const asciiText = stripNonAscii(realText)
const asciiMetadata = Object.fromEntries(
  Object.entries(realMetadata).map(([k, v]) => [k, typeof v === 'string' ? stripNonAscii(v) : v]),
)
const SIMPLE_META = { source: 'diagnostic' }

console.log(`Source:                  ${SOURCE}`)
console.log(`Text length:             ${realText.length} chars, ~${realText.split(/\s+/).length} words`)
console.log(`Text has non-ASCII?      ${realText !== asciiText ? 'YES' : 'no'}`)
console.log(`Full-metadata keys:      ${Object.keys(realMetadata).length} (${Object.keys(realMetadata).join(', ')})`)
console.log(`Full-metadata non-ASCII? ${JSON.stringify(realMetadata) !== JSON.stringify(asciiMetadata) ? 'YES' : 'no'}`)
console.log('')

const TESTS = [
  { letter: 'A', label: 'real text + full metadata',          text: realText,  metadata: realMetadata,  hypothesis: 'baseline — matches what import.mjs sends per doc' },
  { letter: 'B', label: 'real text + minimal metadata',       text: realText,  metadata: SIMPLE_META,    hypothesis: 'isolates metadata (text unchanged, metadata stripped)' },
  { letter: 'C', label: 'ASCII-only text + ASCII metadata',   text: asciiText, metadata: asciiMetadata, hypothesis: 'isolates non-ASCII characters (full metadata, but ASCII-only)' },
  { letter: 'D', label: 'ASCII-only text + minimal metadata', text: asciiText, metadata: SIMPLE_META,    hypothesis: 'isolates pure text length (no metadata, no unicode)' },
]

const results = []

for (const t of TESTS) {
  const indexName = `diag-${RUN_ID}-${t.letter.toLowerCase()}`
  console.log(`════ Test ${t.letter}: ${t.label} ════`)
  console.log(`     Hypothesis: ${t.hypothesis}`)
  console.log(`     Index: ${indexName}`)

  const doc = { id: 'doc-1', text: t.text, metadata: t.metadata }
  const summary = { letter: t.letter, label: t.label, indexName }

  // [1] createIndex
  const tCreate = Date.now()
  let createRes
  try {
    createRes = await client.createIndex(indexName, [doc], { modelId: MODEL_ID })
    summary.createMs = Date.now() - tCreate
    summary.jobId = createRes?.jobId
    console.log(`     [1] createIndex ✓ ${summary.createMs}ms — ${JSON.stringify(createRes)}`)
  } catch (err) {
    summary.createMs = Date.now() - tCreate
    summary.result = 'FAIL@createIndex'
    summary.error = err?.message ?? String(err)
    summary.cause = err?.cause?.message ?? null
    console.log(`     [1] createIndex ✗ ${summary.createMs}ms — ${summary.error}`)
    if (summary.cause) console.log(`         cause: ${summary.cause}`)
    results.push(summary)
    // No index was created — nothing to clean up. Continue to next test.
    console.log('')
    continue
  }

  // [2] poll job
  if (createRes?.jobId && typeof client.getJobStatus === 'function') {
    const tPoll = Date.now()
    let polls = 0
    let terminalStatus = null
    let terminalError = null
    while (Date.now() - tPoll < POLL_BUDGET_MS) {
      polls++
      try {
        const status = await client.getJobStatus(createRes.jobId)
        const s = String(status?.status ?? status?.state ?? '').toLowerCase()
        const prog = typeof status?.progress === 'number' ? ` ${status.progress}%` : ''
        console.log(`     [2] poll #${polls}: ${s || '(no status)'}${prog}`)
        if (['succeeded', 'success', 'completed', 'complete', 'done', 'ready'].includes(s)) {
          terminalStatus = status
          break
        }
        if (['failed', 'error', 'errored', 'cancelled', 'canceled'].includes(s)) {
          terminalStatus = status
          terminalError = `job failed: ${JSON.stringify(status)}`
          break
        }
      } catch (err) {
        console.log(`     [2] poll #${polls}: getJobStatus error: ${err?.message ?? String(err)}`)
      }
      await sleep(POLL_INTERVAL_MS)
    }
    summary.buildMs = Date.now() - tPoll
    summary.polls = polls
    summary.terminalStatus = terminalStatus
    if (terminalError) {
      summary.result = 'FAIL@build'
      summary.error = terminalError
      console.log(`     [2] ✗ ${summary.buildMs}ms — ${terminalError}`)
    } else if (!terminalStatus) {
      summary.result = 'FAIL@buildTimeout'
      summary.error = `build did not finish within ${POLL_BUDGET_MS / 1000}s`
      console.log(`     [2] ✗ ${summary.error}`)
    } else {
      console.log(`     [2] build ✓ ${summary.buildMs}ms (${polls} polls)`)
    }
  } else {
    console.log(`     [2] no jobId — treating as immediate completion`)
  }

  // [3] query (only if no error yet)
  if (!summary.error) {
    try {
      await client.loadIndex(indexName)
      const r = await client.query(indexName, 'approvals slow', { topK: 1 })
      summary.queryDocs = r?.docs?.length ?? 0
      summary.result = 'PASS'
      console.log(`     [3] query ✓ returned ${summary.queryDocs} doc(s)`)
    } catch (err) {
      summary.result = 'PASS (build OK, query failed)'
      summary.queryError = err?.message ?? String(err)
      console.log(`     [3] query ✗ ${summary.queryError}`)
    }
  }

  // [4] cleanup — delete the index immediately so the next test has a slot
  console.log(`     [4] cleanup...`)
  await safeDelete(indexName, '         ')
  await sleep(POST_DELETE_PAUSE_MS)

  results.push(summary)
  console.log('')
}

// ---- Summary table ----
console.log('═══════════════ SUMMARY ═══════════════')
for (const r of results) {
  console.log(`  ${r.letter}: ${(r.result ?? 'FAIL').padEnd(28)}  ${r.label}`)
  if (r.error) console.log(`      error: ${r.error.split('\n')[0].slice(0, 110)}`)
}
console.log('')

// ---- Interpretation ----
console.log('═══════════════ INTERPRETATION ═══════════════')
const pass = (letter) => results.find((r) => r.letter === letter)?.result?.startsWith('PASS')
const A = pass('A'), B = pass('B'), C = pass('C'), D = pass('D')

if (A) {
  console.log('  Test A passed. A real interview doc works in isolation.')
  console.log('  → The problem is BATCH-RELATED (cumulative payload, doc count,')
  console.log('    or the 3-index free-tier limit). Confirm by running `npm start`')
  console.log('    with the dataset and watching the failure mode now that any')
  console.log('    prior diag-* leftovers have been cleared.')
} else if (B && !C && !D) {
  console.log('  → Metadata complexity is the culprit.')
  console.log('    Real text works with simplified metadata. Binary-search which field.')
} else if (C && !B && !D) {
  console.log('  → Non-ASCII characters in text/metadata are the culprit.')
  console.log('    ASCII-only versions work. Likely UTF-8 handling issue.')
} else if (D && !B && !C) {
  console.log('  → Both metadata complexity AND non-ASCII contribute.')
  console.log('    Only the minimal-everything case works.')
} else if (!D) {
  console.log('  → PER-DOCUMENT TEXT LENGTH is the culprit.')
  console.log('    Even ASCII-only minimal-metadata fails. Chunk interviews into')
  console.log('    smaller passages.')
} else {
  console.log('  → Pattern unclear. Share the summary table with Claude.')
}
console.log('')
console.log('All diag-* indexes from this run have been cleaned up.')
