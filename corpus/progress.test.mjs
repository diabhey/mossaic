// progress.test.mjs — tests for startSpinner().
//
// The spinner is a state-change logger: each update() prints a line iff the
// label changed. There is no timer-based animation, so tests don't need to
// wait for ticks and behavior is identical in TTY and non-TTY environments.
// We inject a PassThrough stream so output is captured deterministically.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PassThrough } from 'node:stream'
import { startSpinner } from './progress.mjs'

function makeStream({ isTTY = false } = {}) {
  const stream = new PassThrough()
  const chunks = []
  stream.on('data', (c) => chunks.push(c.toString('utf8')))
  stream.isTTY = isTTY
  return { stream, output: () => chunks.join('') }
}

const BRAILLE = /[⠀-⣿]/

test('writes the initial label as a single line', () => {
  const { stream, output } = makeStream()
  const sp = startSpinner('Loading', { stream })
  sp.stop()
  assert.match(output(), /Loading/)
})

test('does not emit any animation frames (no Braille spinner chars)', () => {
  const { stream, output } = makeStream({ isTTY: true })
  const sp = startSpinner('Working', { stream })
  sp.update('Working harder')
  sp.update('Working hardest')
  sp.stop()
  assert.doesNotMatch(output(), BRAILLE)
})

test('update() prints the new label on its own line', () => {
  const { stream, output } = makeStream()
  const sp = startSpinner('Phase 1', { stream })
  sp.update('Phase 2 (50%)')
  sp.stop()
  const out = output()
  assert.match(out, /Phase 1/)
  assert.match(out, /Phase 2 \(50%\)/)
})

test('update() dedupes identical consecutive labels', () => {
  const { stream, output } = makeStream()
  const sp = startSpinner('Loading', { stream })
  sp.update('Loading')                  // dedup: same as initial
  sp.update('Loading')                  // dedup again
  sp.stop()
  const matches = output().match(/Loading/g) || []
  assert.equal(matches.length, 1, `expected one "Loading" line, got ${matches.length}`)
})

test('succeed writes the final message', () => {
  const { stream, output } = makeStream()
  const sp = startSpinner('Indexing', { stream })
  sp.succeed('Indexed 207 docs')
  assert.match(output(), /Indexed 207 docs/)
})

test('succeed dedupes when its message matches the current label', () => {
  const { stream, output } = makeStream()
  const sp = startSpinner('Done', { stream })
  sp.succeed('Done')                    // same as current — should not duplicate
  const matches = output().match(/Done/g) || []
  assert.equal(matches.length, 1)
})

test('fail writes a labelled failure message', () => {
  const { stream, output } = makeStream()
  const sp = startSpinner('Indexing', { stream })
  sp.fail('Gave up after 4 attempts')
  assert.match(output(), /FAILED: Gave up after 4 attempts/)
})

test('behaves identically in TTY and non-TTY modes', () => {
  // The spinner used to branch on isTTY; the new design is the same in both.
  const tty = makeStream({ isTTY: true })
  const notty = makeStream({ isTTY: false })
  for (const { stream } of [tty, notty]) {
    const sp = startSpinner('A', { stream })
    sp.update('B')
    sp.succeed('Done')
  }
  assert.equal(tty.output(), notty.output())
})

test('stop() does not emit further output (no leaked timers)', async () => {
  // The new design has no timer at all, so this is trivially true; we keep
  // the test as a regression guard so any future re-introduction of timers
  // is caught.
  const { stream, output } = makeStream({ isTTY: true })
  const sp = startSpinner('Working', { stream })
  sp.stop()
  const snapshot = output()
  await new Promise((r) => setTimeout(r, 30))
  assert.equal(output(), snapshot, 'spinner wrote after stop() — timer leaked')
})
