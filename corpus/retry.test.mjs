// retry.test.mjs — tests for withRetry() and isRetryable().
//
// Captures the contract we want for transient Moss API failures: 5xx/429
// and network errors retry with backoff; 4xx propagate immediately.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { withRetry, isRetryable } from './retry.mjs'

test('returns the value on first success without retrying', async () => {
  let calls = 0
  const result = await withRetry(async () => { calls++; return 'ok' })
  assert.equal(result, 'ok')
  assert.equal(calls, 1)
})

test('retries on transient error and eventually succeeds', async () => {
  // Mirrors the reported bug: the SDK throws an Error whose message contains
  // "Invalid response: HTTP 502 Bad Gateway".
  let calls = 0
  const result = await withRetry(
    async () => {
      calls++
      if (calls < 3) throw new Error('Invalid response: HTTP 502 Bad Gateway')
      return 'ok'
    },
    { maxAttempts: 5, baseDelayMs: 1, maxDelayMs: 4 },
  )
  assert.equal(result, 'ok')
  assert.equal(calls, 3)
})

test('does not retry on a 4xx error', async () => {
  let calls = 0
  await assert.rejects(
    withRetry(
      async () => { calls++; throw new Error('Authentication failed (HTTP 401)') },
      { maxAttempts: 3, baseDelayMs: 1 },
    ),
    /401/,
  )
  assert.equal(calls, 1)
})

test('rethrows the last error after maxAttempts retryable failures', async () => {
  let calls = 0
  await assert.rejects(
    withRetry(
      async () => { calls++; throw new Error('HTTP 503 Service Unavailable') },
      { maxAttempts: 3, baseDelayMs: 1, maxDelayMs: 4 },
    ),
    /503/,
  )
  assert.equal(calls, 3)
})

test('invokes onAttempt for each attempt with attempt number and willRetry flag', async () => {
  const log = []
  await withRetry(
    async () => {
      if (log.length < 2) throw new Error('HTTP 502')
      return 'ok'
    },
    {
      maxAttempts: 5,
      baseDelayMs: 1,
      maxDelayMs: 4,
      onAttempt: (info) => log.push({ attempt: info.attempt, willRetry: info.willRetry }),
    },
  )
  assert.equal(log.length, 2)
  assert.deepEqual(log[0], { attempt: 1, willRetry: true })
  assert.deepEqual(log[1], { attempt: 2, willRetry: true })
})

test('onAttempt receives maxAttempts so callers can render "retry X/Y"', async () => {
  let received
  await withRetry(
    async () => 'ok',
    {
      maxAttempts: 7,
      baseDelayMs: 1,
      onAttempt: (info) => { received = info },
    },
  )
  // onAttempt only fires on errors — call again with a failing fn to capture.
  let captured
  await assert.rejects(
    withRetry(
      async () => { throw new Error('HTTP 503') },
      {
        maxAttempts: 7,
        baseDelayMs: 1,
        maxDelayMs: 2,
        onAttempt: (info) => { captured = info },
      },
    ),
  )
  assert.equal(captured.maxAttempts, 7)
})

test('isRetryable: 5xx and 429', () => {
  assert.equal(isRetryable(new Error('HTTP 500 Internal Server Error')), true)
  assert.equal(isRetryable(new Error('HTTP 502 Bad Gateway')), true)
  assert.equal(isRetryable(new Error('HTTP 503')), true)
  assert.equal(isRetryable(new Error('HTTP 429 Too Many Requests')), true)
})

test('isRetryable: common network errors', () => {
  assert.equal(isRetryable(new Error('fetch failed')), true)
  assert.equal(isRetryable(new Error('ECONNRESET')), true)
  assert.equal(isRetryable(new Error('ETIMEDOUT')), true)
  assert.equal(isRetryable(new Error('socket hang up')), true)
})

test('isRetryable: 4xx (except 429) is not retried', () => {
  assert.equal(isRetryable(new Error('HTTP 400 Bad Request')), false)
  assert.equal(isRetryable(new Error('HTTP 401 Unauthorized')), false)
  assert.equal(isRetryable(new Error('HTTP 404 Not Found')), false)
})

test('isRetryable handles non-Error inputs safely', () => {
  assert.equal(isRetryable(null), false)
  assert.equal(isRetryable(undefined), false)
})
