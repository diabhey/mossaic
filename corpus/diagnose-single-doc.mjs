// diagnose-single-doc.mjs — diagnostic: can we create ANY index at all?
//
// Run with:
//   node --env-file-if-exists=.env diagnose-single-doc.mjs
//
// (Named `diagnose-*` instead of `test-*` because `node --test` would pick
// up any `test-*.mjs` file as a test suite.)
//
// This script bypasses retry.mjs / indexer.mjs entirely. It calls the Moss
// SDK directly with a single tiny document and a unique timestamped index
// name (so it cannot collide with any prior outlay-* attempt). It prints
// the RAW response or error at every step so we can see exactly what Moss
// is returning, not what our wrappers think happened.
//
// The index is intentionally NOT cleaned up at the end — you can verify it
// in the Moss dashboard. A cleanup one-liner is printed at the bottom.

import { MossClient } from '@moss-dev/moss'
import { requireEnv } from './env.mjs'

requireEnv()

const INDEX_NAME = `test-${Date.now()}`
const MODEL_ID = 'moss-minilm'
const DOC = {
  id: 'doc-1',
  text: 'The quick brown fox jumps over the lazy dog.',
  metadata: { source: 'diagnostic' },
}

const client = new MossClient(process.env.MOSS_PROJECT_ID, process.env.MOSS_PROJECT_KEY)

function logErr(prefix, err) {
  console.log(`${prefix} ${err?.message ?? String(err)}`)
  if (err?.cause) console.log(`${prefix.replace(/[^ ]/g, ' ')} cause: ${err.cause?.message ?? String(err.cause)}`)
  if (err?.code) console.log(`${prefix.replace(/[^ ]/g, ' ')} code: ${err.code}`)
}

console.log(`Project ID: ${process.env.MOSS_PROJECT_ID?.slice(0, 8)}…`)
console.log(`Index name: ${INDEX_NAME}`)
console.log(`Model:      ${MODEL_ID}`)
console.log(`Document:   ${JSON.stringify(DOC)}`)
console.log('')

// -------- [1/5] createIndex --------
console.log('[1/5] client.createIndex(...)')
const t1 = Date.now()
let createResult
try {
  createResult = await client.createIndex(INDEX_NAME, [DOC], { modelId: MODEL_ID })
  console.log(`      ✓ returned in ${Date.now() - t1}ms`)
  console.log(`      response: ${JSON.stringify(createResult)}`)
} catch (err) {
  console.log(`      ✗ FAILED in ${Date.now() - t1}ms`)
  logErr('     ', err)
  console.log('')
  console.log('createIndex failed — nothing else to try. Share this output.')
  process.exit(1)
}
console.log('')

// -------- [2/5] listIndexes --------
console.log('[2/5] client.listIndexes()')
const t2 = Date.now()
try {
  const list = await client.listIndexes()
  console.log(`      ✓ returned in ${Date.now() - t2}ms`)
  console.log(`      total indexes: ${list.length}`)
  const ours = list.find((i) => i.name === INDEX_NAME)
  console.log(`      our test index in list? ${ours ? 'YES — ' + JSON.stringify(ours) : 'NO'}`)
  const related = list.filter((i) => i.name?.startsWith('test-') || i.name?.startsWith('outlay-'))
  if (related.length) {
    console.log(`      all test-*/outlay-* indexes Moss reports:`)
    for (const i of related) console.log(`        - ${JSON.stringify(i)}`)
  }
} catch (err) {
  console.log(`      ✗ FAILED in ${Date.now() - t2}ms`)
  logErr('     ', err)
}
console.log('')

// -------- [3/5] poll getJobStatus until done (if jobId available) --------
const jobId = createResult?.jobId
if (jobId && typeof client.getJobStatus === 'function') {
  console.log(`[3/5] Polling client.getJobStatus("${jobId}")`)
  const maxPolls = 60      // up to 10 minutes at 10s intervals
  const intervalMs = 10_000
  const t3 = Date.now()
  let done = false
  for (let i = 1; i <= maxPolls; i++) {
    let status
    try {
      status = await client.getJobStatus(jobId)
    } catch (err) {
      console.log(`      poll #${i} (${Math.round((Date.now() - t3) / 1000)}s): getJobStatus ERROR: ${err?.message ?? String(err)}`)
      await new Promise((r) => setTimeout(r, intervalMs))
      continue
    }
    console.log(`      poll #${i} (${Math.round((Date.now() - t3) / 1000)}s): ${JSON.stringify(status)}`)
    const s = String(status?.status ?? status?.state ?? '').toLowerCase()
    if (['succeeded', 'success', 'completed', 'complete', 'done', 'ready'].includes(s)) {
      console.log(`      ✓ job done after ${i} poll(s), ${Math.round((Date.now() - t3) / 1000)}s`)
      done = true
      break
    }
    if (['failed', 'error', 'errored', 'cancelled', 'canceled'].includes(s)) {
      console.log(`      ✗ job reported failure`)
      break
    }
    if (i < maxPolls) await new Promise((r) => setTimeout(r, intervalMs))
  }
  if (!done) console.log(`      ⚠ job did not report completion within ${maxPolls * intervalMs / 1000}s`)
} else {
  console.log(`[3/5] Skipping job poll`)
  console.log(`      reason: ${!jobId ? 'no jobId in createIndex response' : 'client has no getJobStatus method'}`)
}
console.log('')

// -------- [4/5] loadIndex --------
console.log('[4/5] client.loadIndex(...)')
const t4 = Date.now()
try {
  const r = await client.loadIndex(INDEX_NAME)
  console.log(`      ✓ returned in ${Date.now() - t4}ms`)
  console.log(`      response: ${JSON.stringify(r)}`)
} catch (err) {
  console.log(`      ✗ FAILED in ${Date.now() - t4}ms`)
  logErr('     ', err)
}
console.log('')

// -------- [5/5] query --------
console.log('[5/5] client.query(...) for "brown fox"')
const t5 = Date.now()
try {
  const r = await client.query(INDEX_NAME, 'brown fox', { topK: 1 })
  console.log(`      ✓ returned in ${Date.now() - t5}ms`)
  console.log(`      docs returned: ${r?.docs?.length ?? 0}`)
  if (r?.docs?.[0]) console.log(`      top hit: ${JSON.stringify(r.docs[0])}`)
} catch (err) {
  console.log(`      ✗ FAILED in ${Date.now() - t5}ms`)
  logErr('     ', err)
}
console.log('')

// -------- summary + cleanup hint --------
console.log('────────────────────────────────────────────────────────────')
console.log(`Test index "${INDEX_NAME}" was created (or attempted).`)
console.log('Check your Moss dashboard now — does it appear?')
console.log('')
console.log('When done, clean up with:')
console.log(`  node --env-file-if-exists=.env -e "import('@moss-dev/moss').then(m => new m.MossClient(process.env.MOSS_PROJECT_ID, process.env.MOSS_PROJECT_KEY).deleteIndex('${INDEX_NAME}'))"`)
