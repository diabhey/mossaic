// Re-run all 8 hero queries with two strategies:
//   A) no filter (baseline, what we already saw)
//   B) filter out type=survey-response — survey rows are short/dense and
//      flood top-K; for a voice-agent demo we want interviews+reports+personas
import { MossClient } from '@moss-dev/moss'
import { readFileSync } from 'node:fs'

const client = new MossClient(process.env.MOSS_PROJECT_ID, process.env.MOSS_PROJECT_KEY)
const golden = JSON.parse(readFileSync('data/eval/golden-queries.json', 'utf-8'))

const INDEX = process.env.OUTLAY_INDEX_NAME ?? 'outlay-research'
await client.loadIndex(INDEX)

const baseId = (s) => String(s).split('#')[0]

const strategies = [
  { label: 'BASELINE  (no filter)', opts: { topK: 8 } },
  { label: 'FILTERED  (type != survey-response)', opts: { topK: 8, filter: { field: 'type', condition: { $ne: 'survey-response' } } } },
]

for (const q of golden.hero_queries) {
  console.log(`\n=== ${q.id}  "${q.query}" ===`)
  const expected = new Set(q.expected_sources.map(baseId))
  const banned = new Set((q.should_not_cite ?? []).map(baseId))
  for (const s of strategies) {
    const result = await client.query(INDEX, q.query, s.opts)
    const hitIds = result.docs.map((d) => d.id)
    const matched = hitIds.filter((id) => expected.has(id))
    const violated = hitIds.filter((id) => banned.has(id))
    const verdict = matched.length >= 2 ? 'PASS' : 'WEAK'
    console.log(`  ${s.label}: ${verdict} ${matched.length}/${expected.size}${violated.length ? ` violated=${violated.join(',')}` : ''}`)
    console.log(`    got: ${hitIds.slice(0, 5).join(', ')}`)
  }
}
