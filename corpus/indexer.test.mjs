// indexer.test.mjs — tests for upsertIndex().
//
// Contract:
//   addDocs-first. If addDocs returns "not found" (404), fall back to
//   createIndex. createIndex returning a jobId is polled via getJobStatus
//   until it terminates. createIndex returning 409 "build in progress"
//   transitions to wedge-recovery: poll addDocs as a readiness probe with
//   getIndex status reads on the side. Both wrap their failures with context
//   and preserve the original via Error.cause.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { upsertIndex, isNotFoundError, isBuildInProgressError, DEFAULT_RETRY_OPTS, DEFAULT_BATCH_SIZE } from './indexer.mjs'

function mockClient(stubs = {}) {
  return {
    addDocs: stubs.addDocs ?? (async () => ({ docCount: 0, jobId: 'j' })),
    createIndex: stubs.createIndex ?? (async () => ({ docCount: 0, jobId: 'j' })),
    // Optional surfaces — present only if a test provides them.
    ...(stubs.getJobStatus ? { getJobStatus: stubs.getJobStatus } : {}),
    ...(stubs.getIndex ? { getIndex: stubs.getIndex } : {}),
  }
}

// ---- steady-state path ----

test('upserts when the index exists (addDocs succeeds first try)', async () => {
  const calls = []
  const client = mockClient({
    addDocs: async (name, docs) => { calls.push(['addDocs', name, docs.length]); return { docCount: docs.length } },
    createIndex: async () => { calls.push(['createIndex']); return {} },
  })
  const out = await upsertIndex(client, 'foo', [{ id: '1' }, { id: '2' }])
  assert.equal(out.action, 'upserted')
  assert.deepEqual(calls, [['addDocs', 'foo', 2]])
})

test('propagates non-404 addDocs errors WITHOUT calling createIndex', async () => {
  const calls = []
  const client = mockClient({
    addDocs: async () => { calls.push('addDocs'); throw new Error('HTTP 401 Unauthorized') },
    createIndex: async () => { calls.push('createIndex'); return {} },
  })
  await assert.rejects(
    upsertIndex(client, 'foo', [{ id: '1' }]),
    /addDocs\("foo"\) failed.*401/,
  )
  assert.deepEqual(calls, ['addDocs'])
})

test('wrapped addDocs error preserves the original via cause', async () => {
  const original = new Error('HTTP 401')
  const client = mockClient({ addDocs: async () => { throw original } })
  await assert.rejects(upsertIndex(client, 'foo', [{ id: '1' }]), (err) => err.cause === original)
})

test('wrapped addDocs failure includes the attempt count', async () => {
  const client = mockClient({ addDocs: async () => { throw new Error('HTTP 503') } })
  await assert.rejects(
    upsertIndex(client, 'foo', [{ id: '1' }], {
      retryOpts: { maxAttempts: 3, baseDelayMs: 1, maxDelayMs: 2 },
    }),
    /addDocs\("foo"\) failed after 3 attempts.*503/,
  )
})

// ---- cold-start path (createIndex with optional jobId polling) ----

test('creates when addDocs returns 404 (the reported bug, no jobId polling)', async () => {
  // createIndex returns no jobId → treat as sync completion.
  const client = mockClient({
    addDocs: async () => { throw new Error('Invalid response: HTTP 404: {"message":"Index \'foo\' not found"}') },
    createIndex: async (name, docs) => ({ docCount: docs.length }),
  })
  const out = await upsertIndex(client, 'foo', [{ id: '1' }])
  assert.equal(out.action, 'created')
})

test('passes modelId through to createIndex on the fallback path', async () => {
  let received
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404') },
    createIndex: async (_name, _docs, opts) => { received = opts; return { docCount: 1 } },
  })
  await upsertIndex(client, 'foo', [{ id: '1' }], { modelId: 'moss-mediumlm' })
  assert.equal(received.modelId, 'moss-mediumlm')
})

test('polls getJobStatus when createIndex returns a jobId, returns on completion', async () => {
  let polls = 0
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404 not found') },
    createIndex: async () => ({ docCount: 1, jobId: 'j-abc' }),
    getJobStatus: async (jobId) => {
      assert.equal(jobId, 'j-abc')
      polls++
      if (polls < 3) return { status: 'running', progress: polls * 30 }
      return { status: 'completed', progress: 100 }
    },
  })
  const out = await upsertIndex(client, 'foo', [{ id: '1' }], {
    pollIntervalMs: 1,
    jobPollBudgetMs: 5_000,
  })
  assert.equal(out.action, 'created')
  assert.equal(out.jobStatus.status, 'completed')
  assert.equal(polls, 3)
})

test('emits polling-job actions with elapsed time and status', async () => {
  let polls = 0
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404') },
    createIndex: async () => ({ jobId: 'j-1' }),
    getJobStatus: async () => {
      polls++
      return polls < 2
        ? { status: 'running', progress: 50, currentPhase: 'embedding' }
        : { status: 'succeeded', progress: 100 }
    },
  })
  const actions = []
  await upsertIndex(client, 'foo', [{ id: '1' }], {
    pollIntervalMs: 1,
    jobPollBudgetMs: 5_000,
    onAction: (a) => actions.push(a),
  })
  const kinds = actions.map((a) => a.kind)
  assert.deepEqual(kinds, ['upserting', 'creating', 'polling-job', 'polling-job'])
  const polling = actions.filter((a) => a.kind === 'polling-job')
  assert.equal(polling[0].jobId, 'j-1')
  assert.equal(polling[0].status.progress, 50)
  assert.equal(polling[1].status.progress, 100)
  assert.equal(typeof polling[0].elapsedMs, 'number')
})

test('throws when polled job reports failure, surfacing the status', async () => {
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404') },
    createIndex: async () => ({ jobId: 'j-bad' }),
    getJobStatus: async () => ({ status: 'failed', error: 'embedding model crashed' }),
  })
  await assert.rejects(
    upsertIndex(client, 'foo', [{ id: '1' }], { pollIntervalMs: 1, jobPollBudgetMs: 5_000 }),
    /job j-bad failed.*embedding model crashed/,
  )
})

test('treats createIndex success without jobId as immediate completion (no polling)', async () => {
  let polls = 0
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404') },
    createIndex: async () => ({ docCount: 1 }), // no jobId
    getJobStatus: async () => { polls++; return {} },
  })
  const out = await upsertIndex(client, 'foo', [{ id: '1' }])
  assert.equal(out.action, 'created')
  assert.equal(polls, 0, 'should not poll without a jobId')
})

test('treats createIndex with jobId but no getJobStatus method as immediate completion', async () => {
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404') },
    createIndex: async () => ({ jobId: 'j-x' }),
    // no getJobStatus
  })
  const out = await upsertIndex(client, 'foo', [{ id: '1' }])
  assert.equal(out.action, 'created')
})

test('times out with last-status detail when job never completes', async () => {
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404') },
    createIndex: async () => ({ jobId: 'j-slow' }),
    getJobStatus: async () => ({ status: 'running', progress: 50, currentPhase: 'embedding' }),
  })
  await assert.rejects(
    upsertIndex(client, 'foo', [{ id: '1' }], {
      pollIntervalMs: 1,
      jobPollBudgetMs: 5, // tiny budget — first poll already exceeds
    }),
    /job j-slow did not finish.*running.*50/,
  )
})

test('wraps createIndex failure (non-409) with context and preserves cause', async () => {
  const createOriginal = new Error('HTTP 400 Bad metadata')
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404 not found') },
    createIndex: async () => { throw createOriginal },
  })
  await assert.rejects(
    upsertIndex(client, 'foo', [{ id: '1' }]),
    (err) => /createIndex\("foo"\) failed.*400/.test(err.message) && err.cause === createOriginal,
  )
})

test('propagates non-build-in-progress 409 (e.g., name reserved)', async () => {
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404') },
    createIndex: async () => { throw new Error('HTTP 409 Conflict: name reserved') },
  })
  await assert.rejects(
    upsertIndex(client, 'foo', [{ id: '1' }], { pollIntervalMs: 1 }),
    /createIndex.*409.*name reserved/,
  )
})

// ---- wedge recovery (createIndex 409 build-in-progress) ----

test('on 409 build-in-progress, calls createIndex once then polls addDocs', async () => {
  let createCalls = 0
  let addProbes = 0
  const client = mockClient({
    addDocs: async () => {
      addProbes++
      // initial probe + 2 wedge probes still 404; 3rd succeeds
      if (addProbes <= 3) throw new Error('Invalid response: HTTP 404')
      return { docCount: 1, jobId: 'j' }
    },
    createIndex: async () => {
      createCalls++
      throw new Error('Invalid response: HTTP 409 Conflict: {"message":"A build is already in progress for this index.","statusCode":409}')
    },
  })
  const out = await upsertIndex(client, 'foo', [{ id: '1' }], {
    pollIntervalMs: 1,
    wedgeWaitBudgetMs: 5_000,
  })
  assert.equal(out.action, 'upserted')
  assert.equal(createCalls, 1, 'createIndex must not be retried during wedge wait')
  assert.equal(addProbes, 4, 'one initial + three wedge probes')
})

test('wedge wait calls getIndex for status when the client exposes it', async () => {
  let getIndexCalls = 0
  let addProbes = 0
  const client = mockClient({
    addDocs: async () => {
      addProbes++
      if (addProbes < 3) throw new Error('HTTP 404')
      return { docCount: 1 }
    },
    createIndex: async () => { throw new Error('HTTP 409: A build is already in progress for this index.') },
    getIndex: async () => {
      getIndexCalls++
      return { name: 'foo', status: 'building', progress: 50 }
    },
  })
  const actions = []
  await upsertIndex(client, 'foo', [{ id: '1' }], {
    pollIntervalMs: 1,
    wedgeWaitBudgetMs: 5_000,
    onAction: (a) => actions.push(a),
  })
  assert.ok(getIndexCalls >= 1, 'getIndex should be called at least once during wedge wait')
  const waiting = actions.filter((a) => a.kind === 'waiting-for-build')
  assert.ok(waiting.length >= 1)
  const last = waiting[waiting.length - 1]
  assert.equal(last.info?.status, 'building')
  assert.equal(last.info?.progress, 50)
  assert.equal(typeof last.elapsedMs, 'number')
})

test('wedge wait works without getIndex (best-effort, optional surface)', async () => {
  let addProbes = 0
  const client = mockClient({
    addDocs: async () => {
      addProbes++
      if (addProbes < 2) throw new Error('HTTP 404')
      return { docCount: 1 }
    },
    createIndex: async () => { throw new Error('HTTP 409: build in progress') },
    // no getIndex
  })
  const actions = []
  const out = await upsertIndex(client, 'foo', [{ id: '1' }], {
    pollIntervalMs: 1,
    wedgeWaitBudgetMs: 5_000,
    onAction: (a) => actions.push(a),
  })
  assert.equal(out.action, 'upserted')
  const waiting = actions.filter((a) => a.kind === 'waiting-for-build')
  assert.ok(waiting.length >= 1)
  assert.equal(waiting[0].info, null, 'info is null when getIndex is unavailable')
})

test('wedge wait times out with an actionable error covering the three likely causes', async () => {
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404') },
    createIndex: async () => { throw new Error('HTTP 409 build in progress') },
    getIndex: async () => ({ status: 'building', progress: 22 }),
  })
  await assert.rejects(
    upsertIndex(client, 'foo', [{ id: '1' }], {
      pollIntervalMs: 1,
      wedgeWaitBudgetMs: 5,
    }),
    (err) => {
      // Message must (a) name the index, (b) state non-completion, and (c)
      // surface BOTH the wait-it-out and reset recovery paths so the operator
      // can choose. It should also include the last-known status for context.
      const msg = err.message
      return msg.includes('"foo"')
        && /did not become queryable/i.test(msg)
        && /npm start/i.test(msg)        // wait-and-retry path
        && /npm run reset/i.test(msg)    // reset path
        && /building/i.test(msg)         // last status surfaced
        && /22/.test(msg)                // last progress surfaced
    },
  )
})

test('wedge wait propagates non-recoverable addDocs errors that occur mid-wait', async () => {
  let probes = 0
  const client = mockClient({
    addDocs: async () => {
      probes++
      if (probes === 1) throw new Error('HTTP 404')           // initial
      if (probes === 2) throw new Error('HTTP 404')           // wedge probe 1
      throw new Error('HTTP 401 Unauthorized')                // mid-wait failure
    },
    createIndex: async () => { throw new Error('HTTP 409 build in progress') },
  })
  await assert.rejects(
    upsertIndex(client, 'foo', [{ id: '1' }], { pollIntervalMs: 1, wedgeWaitBudgetMs: 5_000 }),
    /addDocs\("foo"\) failed while waiting for prior build.*401/,
  )
})

// ---- action emission ----

test('emits only upserting when addDocs succeeds', async () => {
  const actions = []
  const client = mockClient({ addDocs: async () => ({ docCount: 1 }) })
  await upsertIndex(client, 'foo', [{ id: '1' }], { onAction: (a) => actions.push(a) })
  assert.deepEqual(actions.map((a) => a.kind), ['upserting'])
})

test('emits upserting then creating on fallback', async () => {
  const actions = []
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404 not found') },
    createIndex: async () => ({ docCount: 1 }), // no jobId
  })
  await upsertIndex(client, 'foo', [{ id: '1' }], { onAction: (a) => actions.push(a) })
  assert.deepEqual(actions.map((a) => a.kind), ['upserting', 'creating'])
})

// ---- predicates ----

test('isNotFoundError: recognises common 404 / not-found forms', () => {
  assert.equal(isNotFoundError(new Error('HTTP 404')), true)
  assert.equal(isNotFoundError(new Error('Invalid response: HTTP 404: {"message":"Index \'foo\' not found","statusCode":404}')), true)
  assert.equal(isNotFoundError(new Error('Index does not exist')), true)
  assert.equal(isNotFoundError(new Error('not found')), true)
  assert.equal(isNotFoundError(new Error('HTTP 401 Unauthorized')), false)
  assert.equal(isNotFoundError(new Error('HTTP 500')), false)
  assert.equal(isNotFoundError(null), false)
  assert.equal(isNotFoundError(undefined), false)
})

test('isBuildInProgressError matches the exact Moss 409 message', () => {
  assert.equal(
    isBuildInProgressError(new Error(
      'HTTP 409 Conflict: {"message":"A build is already in progress for this index.","statusCode":409}',
    )),
    true,
  )
  assert.equal(isBuildInProgressError(new Error('409 build in progress')), true)
  assert.equal(isBuildInProgressError(new Error('HTTP 409 Conflict')), false,
    'generic 409 should not be treated as build-in-progress (could be name conflict, etc.)')
  assert.equal(isBuildInProgressError(new Error('HTTP 500')), false)
  assert.equal(isBuildInProgressError(null), false)
})

// ---- batching ----

test('single-batch fast path: docs.length <= batchSize → no batching, 1 round-trip', async () => {
  let addCalls = 0
  const client = mockClient({
    addDocs: async () => { addCalls++; return { docCount: 5 } },
  })
  const docs = Array.from({ length: 5 }, (_, i) => ({ id: `d-${i}`, text: 't' }))
  const out = await upsertIndex(client, 'foo', docs, { batchSize: 20 })
  assert.equal(out.batches, 1)
  assert.equal(addCalls, 1)
})

test('multi-batch path: splits docs into batchSize chunks and runs them sequentially', async () => {
  let addCalls = 0
  let createCalls = 0
  let lastBatchSize = []
  const client = mockClient({
    addDocs: async (_name, batch) => {
      addCalls++
      lastBatchSize.push(batch.length)
      // First call (probe) returns 404 so we fall to createIndex
      if (addCalls === 1) throw new Error('HTTP 404 not found')
      return { docCount: batch.length, jobId: `add-${addCalls}` }
    },
    createIndex: async (_name, batch) => {
      createCalls++
      // createIndex is given the FIRST batch only
      assert.equal(batch.length, 20)
      return { docCount: batch.length, jobId: 'create-1' }
    },
    getJobStatus: async () => ({ status: 'completed', progress: 100 }),
  })
  // 100 docs / 20 batchSize = 5 batches
  const docs = Array.from({ length: 100 }, (_, i) => ({ id: `d-${i}`, text: 't' }))
  const out = await upsertIndex(client, 'foo', docs, {
    batchSize: 20,
    pollIntervalMs: 1,
  })
  assert.equal(out.batches, 5)
  assert.equal(out.action, 'created') // first batch was created
  assert.equal(createCalls, 1, 'createIndex should be called exactly once')
  // addDocs called: 1 (probe, 404) + 4 (subsequent batches each succeed)
  assert.equal(addCalls, 5)
  // Each subsequent batch should be 20 docs
  assert.deepEqual(lastBatchSize.slice(1), [20, 20, 20, 20])
})

test('multi-batch emits batching and batch-progress action events', async () => {
  const client = mockClient({
    addDocs: async () => ({ docCount: 10, jobId: 'j' }),
    getJobStatus: async () => ({ status: 'completed', progress: 100 }),
  })
  const docs = Array.from({ length: 50 }, (_, i) => ({ id: `d-${i}`, text: 't' }))
  const actions = []
  await upsertIndex(client, 'foo', docs, {
    batchSize: 20,
    pollIntervalMs: 1,
    onAction: (a) => actions.push(a),
  })
  const batching = actions.find((a) => a.kind === 'batching')
  assert.ok(batching)
  assert.equal(batching.batchCount, 3)
  assert.equal(batching.batchSize, 20)
  assert.equal(batching.totalDocs, 50)

  const progresses = actions.filter((a) => a.kind === 'batch-progress')
  assert.equal(progresses.length, 3)
  assert.deepEqual(
    progresses.map((p) => [p.batchNum, p.totalBatches, p.batchDocCount]),
    [[1, 3, 20], [2, 3, 20], [3, 3, 10]],
  )
})

test('multi-batch waits for each batch jobId before starting the next', async () => {
  const events = []
  let pendingJobs = 0
  const client = mockClient({
    addDocs: async (_name, batch) => {
      // Refuse to start a new batch while another is "running"
      assert.equal(pendingJobs, 0, 'overlapping addDocs would race the build')
      pendingJobs++
      events.push(`addDocs(${batch.length})`)
      return { docCount: batch.length, jobId: `j-${events.length}` }
    },
    getJobStatus: async (jobId) => {
      events.push(`getJobStatus(${jobId})`)
      pendingJobs--
      return { status: 'completed', progress: 100 }
    },
  })
  const docs = Array.from({ length: 40 }, (_, i) => ({ id: `d-${i}`, text: 't' }))
  await upsertIndex(client, 'foo', docs, { batchSize: 20, pollIntervalMs: 1 })
  // Interleaved: addDocs(20) → getJobStatus → addDocs(20) → getJobStatus
  assert.deepEqual(events, [
    'addDocs(20)', 'getJobStatus(j-1)',
    'addDocs(20)', 'getJobStatus(j-3)',
  ])
})

test('DEFAULT_BATCH_SIZE is exported and conservative (<=50)', () => {
  assert.equal(typeof DEFAULT_BATCH_SIZE, 'number')
  assert.ok(DEFAULT_BATCH_SIZE > 0 && DEFAULT_BATCH_SIZE <= 50,
    `DEFAULT_BATCH_SIZE should be in (0, 50]; got ${DEFAULT_BATCH_SIZE}`)
})

test('empty docs array returns an empty upserted result without API calls', async () => {
  let calls = 0
  const client = mockClient({
    addDocs: async () => { calls++; return {} },
    createIndex: async () => { calls++; return {} },
  })
  const out = await upsertIndex(client, 'foo', [])
  assert.equal(calls, 0)
  assert.equal(out.batches, 0)
})

// ---- policy ----

test('DEFAULT_RETRY_OPTS is fail-fast (3 attempts) so real problems surface quickly', () => {
  // Pins our policy: tolerate brief 5xx blips but don't silently retry for
  // minutes on a sustained outage — the operator should see the failure and
  // decide whether to re-run. Changing these defaults is a deliberate
  // decision; this test makes that change visible in a diff.
  assert.equal(DEFAULT_RETRY_OPTS.maxAttempts, 3,
    `maxAttempts should be 3, got ${DEFAULT_RETRY_OPTS.maxAttempts}`)
  assert.equal(DEFAULT_RETRY_OPTS.baseDelayMs, 2_000,
    `baseDelayMs should be 2000, got ${DEFAULT_RETRY_OPTS.baseDelayMs}`)
})

// ---- transient-failure resilience (retries via withRetry) ----

test('survives many transient 503s on addDocs via retryOpts (the reported 503 bug)', async () => {
  let calls = 0
  const client = mockClient({
    addDocs: async () => {
      calls++
      if (calls < 7) throw new Error('Invalid response: HTTP 503 Service Unavailable')
      return { docCount: 1, jobId: 'j' }
    },
  })
  const out = await upsertIndex(client, 'foo', [{ id: '1' }], {
    retryOpts: { maxAttempts: 10, baseDelayMs: 1, maxDelayMs: 4 },
  })
  assert.equal(out.action, 'upserted')
  assert.equal(calls, 7)
})

test('survives transient 503s on createIndex via retryOpts', async () => {
  let calls = 0
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404 not found') },
    createIndex: async () => {
      calls++
      if (calls < 4) throw new Error('HTTP 503')
      return { docCount: 1 } // no jobId → sync return
    },
  })
  const out = await upsertIndex(client, 'foo', [{ id: '1' }], {
    retryOpts: { maxAttempts: 10, baseDelayMs: 1, maxDelayMs: 4 },
  })
  assert.equal(out.action, 'created')
  assert.equal(calls, 4)
})

test('job polling tolerates transient getJobStatus failures', async () => {
  let polls = 0
  const client = mockClient({
    addDocs: async () => { throw new Error('HTTP 404') },
    createIndex: async () => ({ jobId: 'j-flaky' }),
    getJobStatus: async () => {
      polls++
      if (polls === 1) throw new Error('Network blip')
      if (polls === 2) throw new Error('Another blip')
      return { status: 'completed', progress: 100 }
    },
  })
  const actions = []
  const out = await upsertIndex(client, 'foo', [{ id: '1' }], {
    pollIntervalMs: 1,
    jobPollBudgetMs: 5_000,
    onAction: (a) => actions.push(a),
  })
  assert.equal(out.action, 'created')
  // We should see polling-job events for both errors AND the success
  const polling = actions.filter((a) => a.kind === 'polling-job')
  assert.equal(polling.filter((a) => a.error).length, 2)
  assert.equal(polling.filter((a) => a.status).length, 1)
})
