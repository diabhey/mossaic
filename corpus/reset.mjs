// reset.mjs — Delete any outlay-* indexes so import can start clean.
//
// Usage:
//   npm run reset
//
// Strategy: attempt deleteIndex unconditionally for each known name. We
// do NOT rely on listIndexes() to gate which names to delete, because Moss
// sometimes excludes builds-in-progress from listIndexes output — meaning a
// stuck index that's wedging createIndex won't appear in the listing but
// CAN still be deleted directly. Treat 404 / not-found responses as "wasn't
// there" (success), and surface anything else as an actual failure.

import { MossClient } from '@moss-dev/moss'
import { requireEnv } from './env.mjs'

requireEnv()

// Every index name the import script can create across all three layouts.
const BASE_INDEXES = [
  'outlay-research',
  'outlay-primary',
  'outlay-synthesized',
  'outlay-voice',
  'outlay-analysis',
  'outlay-account',
]

// If OUTLAY_NAME_SUFFIX is set, also try the suffixed variants. We delete
// BOTH so a stale .env doesn't leave orphaned suffixed indexes around.
const suffix = process.env.OUTLAY_NAME_SUFFIX?.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '')
const KNOWN_INDEXES = suffix
  ? BASE_INDEXES.flatMap((n) => [n, `${n}-${suffix}`])
  : BASE_INDEXES

const NOT_FOUND_PATTERNS = [/HTTP\s+404/i, /not found/i, /does not exist/i]
function isNotFound(err) {
  const msg = err?.message ?? String(err)
  return NOT_FOUND_PATTERNS.some((re) => re.test(msg))
}

const client = new MossClient(process.env.MOSS_PROJECT_ID, process.env.MOSS_PROJECT_KEY)

// Diagnostic only — not used to gate deletes. listIndexes can exclude
// builds-in-progress, so an empty list does NOT mean nothing exists.
let listed = []
try {
  listed = await client.listIndexes()
  const names = listed.map((i) => i.name)
  const outlayNames = names.filter((n) => n.startsWith('outlay-'))
  console.log(
    `listIndexes reports ${listed.length} total index(es); outlay-* visible: ` +
    (outlayNames.length ? outlayNames.join(', ') : '(none)'),
  )
} catch (err) {
  console.log(`listIndexes failed (${err?.message ?? String(err)}); proceeding with unconditional deletes`)
}

console.log('')
console.log('Attempting deleteIndex for each known outlay-* name:')

let deleted = 0
let notFound = 0
let failed = 0

for (const name of KNOWN_INDEXES) {
  process.stdout.write(`  ${name}... `)
  try {
    await client.deleteIndex(name)
    console.log('deleted')
    deleted++
  } catch (err) {
    if (isNotFound(err)) {
      console.log('not found')
      notFound++
    } else {
      const msg = (err?.message ?? String(err)).split('\n')[0].slice(0, 120)
      console.log(`failed (${msg})`)
      failed++
    }
  }
}

console.log('')
console.log(`Summary: ${deleted} deleted, ${notFound} not found, ${failed} failed`)

if (failed > 0) {
  console.log('')
  console.log('Some deletes failed. Possible causes:')
  console.log('  - An in-flight build is holding the index lock (wait a few minutes, retry)')
  console.log('  - Auth scope does not include delete (check MOSS_PROJECT_KEY)')
  console.log('  - Delete from the Moss portal UI directly')
  process.exit(1)
}

console.log('Ready. Run `npm start` to re-import.')
