// Run all 8 hero queries against outlay-research and score how many
// expected_sources appear in the top 8 results.
import { MossClient } from '@moss-dev/moss'
import { readFileSync } from 'node:fs'

const client = new MossClient(process.env.MOSS_PROJECT_ID, process.env.MOSS_PROJECT_KEY)
const golden = JSON.parse(readFileSync('data/eval/golden-queries.json', 'utf-8'))

const INDEX = process.env.OUTLAY_INDEX_NAME ?? 'outlay-research'
await client.loadIndex(INDEX)

// Strip turn/section anchors so 'INT-027#turn-10' matches doc id 'INT-027'.
const baseId = (s) => String(s).split('#')[0]

for (const q of golden.hero_queries) {
  const result = await client.query(INDEX, q.query, { topK: 8 })
  const hitIds = result.docs.map((d) => d.id)
  const expected = new Set(q.expected_sources.map(baseId))
  const matched = hitIds.filter((id) => expected.has(id))
  const banned = new Set((q.should_not_cite ?? []).map(baseId))
  const violated = hitIds.filter((id) => banned.has(id))

  console.log(`\n${q.id}  "${q.query}"`)
  console.log(`  expected: ${[...expected].join(', ')}`)
  console.log(`  got:      ${hitIds.join(', ')}`)
  console.log(`  match:    ${matched.length}/${expected.size}  ${matched.length >= 2 ? 'PASS' : 'WEAK'}`)
  if (violated.length) console.log(`  VIOLATED should_not_cite: ${violated.join(', ')}`)
}
