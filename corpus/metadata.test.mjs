// metadata.test.mjs — tests for clean() and flatTags().
//
// Moss requires metadata values to be strings (the Rust binding rejects
// other types with: "Failed to convert JavaScript value ... into rust type
// `String`"). gray-matter parses YAML dates as JS Date objects and the
// survey CSV section produces numeric metadata (q1–q6, tenure_months,
// company_size). clean() must coerce all of these so the import succeeds.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clean, flatTags } from './metadata.mjs'

test('clean strips undefined and null', () => {
  assert.deepEqual(clean({ a: 'keep', b: undefined, c: null }), { a: 'keep' })
})

test('clean strips empty strings', () => {
  assert.deepEqual(clean({ a: 'keep', b: '' }), { a: 'keep' })
})

test('clean preserves 0 (coerced to "0")', () => {
  assert.deepEqual(clean({ count: 0 }), { count: '0' })
})

test('clean preserves false (coerced to "false")', () => {
  assert.deepEqual(clean({ flag: false }), { flag: 'false' })
})

test('clean coerces numbers to strings', () => {
  assert.deepEqual(
    clean({ company_size: 220, q1: 5, tenure_months: 12 }),
    { company_size: '220', q1: '5', tenure_months: '12' },
  )
})

test('clean coerces Date to YYYY-MM-DD (the reported bug)', () => {
  // gray-matter returns Date objects for YAML dates like `date: 2025-04-15`.
  // Moss filters in the README rely on string-comparable YYYY-MM-DD form,
  // so the toString must drop the time portion.
  const out = clean({ date: new Date('2025-04-15T00:00:00.000Z') })
  assert.equal(out.date, '2025-04-15')
})

test('clean returns only string values for mixed YAML + CSV metadata', () => {
  const out = clean({
    type: 'interview',
    date: new Date('2026-01-12T00:00:00.000Z'),
    company_size: 220,
    tags: 'mobile-ux,receipt-capture',
    blank: '',
    nothing: null,
  })
  for (const [k, v] of Object.entries(out)) {
    assert.equal(typeof v, 'string', `${k} must be a string, got ${typeof v}`)
  }
})

test('flatTags joins arrays and passes strings through', () => {
  assert.equal(flatTags(['a', 'b']), 'a,b')
  assert.equal(flatTags('a,b'), 'a,b')
  assert.equal(flatTags(null), '')
  assert.equal(flatTags(undefined), '')
})
