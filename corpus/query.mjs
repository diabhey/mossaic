// query.mjs — Sanity-check the import against the dataset's hero query #1.
//
// Usage:
//   npm run query                            (auto-detects which layout was used)
//   node query.mjs outlay-primary            (explicit index name)
//
// Reads credentials from .env (loaded automatically) or shell exports.
// See README.md §10 for what a correct result looks like.

import { MossClient } from '@moss-dev/moss'
import { requireEnv } from './env.mjs'

requireEnv()

const client = new MossClient(process.env.MOSS_PROJECT_ID, process.env.MOSS_PROJECT_KEY)

// Resolve which index to query.
// Priority: CLI arg > suffixed candidates (if OUTLAY_NAME_SUFFIX set) >
// unsuffixed candidates. Each list checks the layout-first names in order:
// single-index name, then layout-2's voice-of-customer name, then layout-3's.
async function resolveIndex() {
  const cliArg = process.argv[2]
  if (cliArg) return cliArg

  const base = ['outlay-research', 'outlay-primary', 'outlay-voice']
  const suffix = process.env.OUTLAY_NAME_SUFFIX
    ?.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '')
  // Try suffixed first so OUTLAY_NAME_SUFFIX=v2 picks outlay-research-v2 over a
  // stale outlay-research that may still exist.
  const candidates = suffix
    ? [...base.map((n) => `${n}-${suffix}`), ...base]
    : base

  const known = await client.listIndexes().catch(() => [])
  const knownNames = new Set(known.map((i) => i.name))
  const match = candidates.find((c) => knownNames.has(c))
  if (match) return match

  console.error(
    'No outlay-* index found. Run `npm start` first, or pass an index name as an argument.',
  )
  process.exit(1)
}

const indexName = await resolveIndex()
console.log(`Querying index: ${indexName}\n`)

await client.loadIndex(indexName)

const result = await client.query(
  indexName,
  'did users ever complain about scanning receipts being wrong?',
  { topK: 5 },
)

for (const doc of result.docs) {
  console.log(`\n[${doc.id}] (${doc.metadata?.type ?? 'unknown'})`)
  console.log(doc.text.slice(0, 200) + '…')
}
