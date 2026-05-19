// indexer.mjs — addDocs-first index upsert with job-status-aware build tracking
//                AND automatic batching for payloads above batchSize.
//
// Single-batch (docs.length <= batchSize): one round-trip if the index
// exists; otherwise createIndex → poll jobId → done.
//
// Multi-batch (docs.length > batchSize): chunk the docs and run the
// single-batch path for each chunk sequentially. The first chunk takes
// the cold-start path if needed (creates the index); subsequent chunks
// always take the addDocs path (the index now exists). We wait for each
// batch's jobId to complete before starting the next, so Moss never sees
// overlapping writes on the same index.
//
// Three returnable paths, each yielding { action, result, batches?, jobStatus? }:
//
//   Steady-state: addDocs succeeds, one round-trip per batch
//                 → { action: 'upserted' }
//   Cold start:   addDocs 404s → createIndex succeeds → poll its returned
//                 jobId via getJobStatus until done; subsequent batches
//                 use addDocs → { action: 'created' }
//   Recovery:     createIndex 409s with "build in progress" (prior run
//                 left a build running OR our own previous attempt
//                 succeeded server-side but failed client-side) → poll
//                 addDocs as a readiness probe with getIndex status reads
//                 on the side → { action: 'upserted' } once the build settles

import { withRetry } from './retry.mjs'

const NOT_FOUND_PATTERNS = [
  /HTTP\s+404/i,
  /not found/i,
  /does not exist/i,
]

const BUILD_IN_PROGRESS_PATTERNS = [
  /build is already in progress/i,
  /build in progress/i,
]

const JOB_DONE_STATUSES = new Set([
  'succeeded', 'success', 'completed', 'complete', 'done', 'ready',
])

const JOB_FAILED_STATUSES = new Set([
  'failed', 'error', 'errored', 'cancelled', 'canceled',
])

export function isNotFoundError(err) {
  if (!err) return false
  const msg = err.message ?? String(err)
  return NOT_FOUND_PATTERNS.some((re) => re.test(msg))
}

export function isBuildInProgressError(err) {
  if (!err) return false
  const msg = err.message ?? String(err)
  return BUILD_IN_PROGRESS_PATTERNS.some((re) => re.test(msg))
}

// Fail-fast defaults for transient HTTP failures. Build-completion waits use
// their own (longer) budgets — see jobPollBudgetMs / wedgeWaitBudgetMs below.
// Schedule with these values: ~2s, 4 → ~6s of retry waits before throwing.
export const DEFAULT_RETRY_OPTS = Object.freeze({
  maxAttempts: 3,
  baseDelayMs: 2_000,
  maxDelayMs: 30_000,
})

// Default batch size. Empirically: a single-doc createIndex completes in
// seconds, while ≥100-doc createIndex calls have failed in our environment
// (likely a request-timeout / response-size issue, not a documented Moss
// limit). 20 is conservative — small enough that even slow Moss endpoints
// handle each batch comfortably, large enough to keep total round-trips
// reasonable for ~200-doc corpora.
export const DEFAULT_BATCH_SIZE = 20

export async function upsertIndex(client, indexName, docs, opts = {}) {
  const { batchSize = DEFAULT_BATCH_SIZE, onAction } = opts

  if (!Array.isArray(docs) || docs.length === 0) {
    return { action: 'upserted', result: { docCount: 0 }, batches: 0 }
  }

  // Single-batch fast path — preserves the original one-round-trip shape
  // when the caller's payload fits.
  if (docs.length <= batchSize) {
    const result = await upsertOneBatch(client, indexName, docs, opts)
    return { ...result, batches: 1 }
  }

  // Multi-batch path
  const batches = chunk(docs, batchSize)
  emit(onAction, {
    kind: 'batching',
    batchCount: batches.length,
    batchSize,
    totalDocs: docs.length,
  })

  let firstResult
  for (let i = 0; i < batches.length; i++) {
    emit(onAction, {
      kind: 'batch-progress',
      batchNum: i + 1,
      totalBatches: batches.length,
      batchDocCount: batches[i].length,
    })
    const r = await upsertOneBatch(client, indexName, batches[i], opts)
    if (i === 0) firstResult = r
  }

  return {
    action: firstResult.action,
    result: firstResult.result,
    batches: batches.length,
  }
}

async function upsertOneBatch(client, indexName, docs, opts = {}) {
  const {
    modelId,
    onProgress,
    onAttempt,
    onAction,
    pollIntervalMs = opts.buildWaitIntervalMs ?? 5_000,
    jobPollBudgetMs = 30 * 60 * 1000,
    // Budget for waiting on a build whose jobId we don't have. This covers
    // two scenarios that look identical from the client side:
    //   (a) a prior interrupted run left a wedged build, or
    //   (b) THIS run's createIndex succeeded server-side but the response
    //       failed to reach us (timeout / dropped connection / retry race),
    //       so a legitimate build is now running unobserved.
    // Case (b) needs real time to complete — same budget as a tracked build —
    // because the build is genuinely happening.
    wedgeWaitBudgetMs = opts.buildWaitBudgetMs ?? 15 * 60 * 1000,
    retryOpts = DEFAULT_RETRY_OPTS,
  } = opts

  let lastAttempt = 0
  const trackingOnAttempt = (info) => {
    lastAttempt = info.attempt
    onAttempt?.(info)
  }
  const withRetryOpts = { ...retryOpts, onAttempt: trackingOnAttempt }

  // ---- Step 1: try addDocs ----
  lastAttempt = 0
  emit(onAction, { kind: 'upserting' })
  try {
    const result = await withRetry(
      () => client.addDocs(indexName, docs, { upsert: true, onProgress }),
      withRetryOpts,
    )
    // If addDocs returned a jobId, wait for THIS batch to complete server-side
    // before returning — otherwise the next batch can race against it.
    return await waitForJobIfPresent(client, indexName, result, 'upserted', {
      onAction, pollIntervalMs, jobPollBudgetMs,
    })
  } catch (err) {
    if (!isNotFoundError(err)) {
      throw wrapFailure('addDocs', indexName, lastAttempt, err)
    }
  }

  // ---- Step 2: createIndex ----
  lastAttempt = 0
  emit(onAction, { kind: 'creating' })
  let createResult
  try {
    createResult = await withRetry(
      () => client.createIndex(indexName, docs, { modelId, onProgress }),
      withRetryOpts,
    )
  } catch (err) {
    if (isBuildInProgressError(err)) {
      return await waitForExistingBuild(client, indexName, docs, {
        onAction, onProgress, pollIntervalMs, wedgeWaitBudgetMs,
      })
    }
    throw wrapFailure('createIndex', indexName, lastAttempt, err, 'addDocs returned not-found first')
  }

  // ---- Step 3: poll the create job ----
  return await waitForJobIfPresent(client, indexName, createResult, 'created', {
    onAction, pollIntervalMs, jobPollBudgetMs,
  })
}

async function waitForJobIfPresent(client, indexName, mutationResult, action, opts) {
  const jobId = mutationResult?.jobId
  if (!jobId || typeof client.getJobStatus !== 'function') {
    return { action, result: mutationResult }
  }
  const { onAction, pollIntervalMs, jobPollBudgetMs } = opts
  const start = Date.now()
  let lastStatus = null

  while (true) {
    const elapsedMs = Date.now() - start
    if (elapsedMs >= jobPollBudgetMs) {
      throw new Error(
        `Index "${indexName}" job ${jobId} did not finish within ${Math.round(jobPollBudgetMs / 1000)}s. ` +
        `Last status: ${describeStatus(lastStatus)}`,
      )
    }

    try {
      lastStatus = await client.getJobStatus(jobId)
    } catch (err) {
      emit(onAction, { kind: 'polling-job', jobId, elapsedMs, error: err })
      await sleep(pollIntervalMs)
      continue
    }

    emit(onAction, { kind: 'polling-job', jobId, elapsedMs, status: lastStatus })

    if (isJobSuccessful(lastStatus)) {
      return { action, result: mutationResult, jobStatus: lastStatus }
    }
    if (isJobFailed(lastStatus)) {
      throw new Error(
        `Index "${indexName}" job ${jobId} failed: ${describeStatus(lastStatus)}`,
      )
    }
    await sleep(pollIntervalMs)
  }
}

async function waitForExistingBuild(client, indexName, docs, opts) {
  const { onAction, onProgress, pollIntervalMs, wedgeWaitBudgetMs } = opts
  const start = Date.now()
  let lastInfo = null

  while (true) {
    const elapsedMs = Date.now() - start
    if (elapsedMs >= wedgeWaitBudgetMs) {
      throw new Error(
        `Index "${indexName}" build did not become queryable within ` +
        `${Math.round(wedgeWaitBudgetMs / 1000)}s. Most likely one of: ` +
        `(1) Moss is genuinely slow embedding this corpus — try waiting and ` +
        `re-running \`npm start\` (the build may complete and the next ` +
        `addDocs probe will succeed); ` +
        `(2) a prior build is wedged server-side — run \`npm run reset\` ` +
        `then \`npm start\`; ` +
        `(3) Moss has a stuck job that delete won't clear — contact support. ` +
        `Last index status: ${describeIndexInfo(lastInfo)}`,
      )
    }

    if (typeof client.getIndex === 'function') {
      try {
        lastInfo = await client.getIndex(indexName)
      } catch { /* ignore */ }
    }

    emit(onAction, { kind: 'waiting-for-build', elapsedMs, info: lastInfo })

    try {
      const result = await client.addDocs(indexName, docs, { upsert: true, onProgress })
      return { action: 'upserted', result }
    } catch (err) {
      if (!isNotFoundError(err) && !isBuildInProgressError(err)) {
        throw new Error(
          `addDocs("${indexName}") failed while waiting for prior build: ` +
          `${err.message ?? String(err)}`,
          { cause: err },
        )
      }
    }

    await sleep(pollIntervalMs)
  }
}

// ---- helpers ----

function chunk(arr, size) {
  const out = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

function isJobSuccessful(s) {
  if (!s) return false
  const status = String(s.status ?? s.state ?? '').toLowerCase()
  if (JOB_DONE_STATUSES.has(status)) return true
  if (typeof s.progress === 'number' && s.progress >= 100 && !s.error) return true
  return false
}

function isJobFailed(s) {
  if (!s) return false
  const status = String(s.status ?? s.state ?? '').toLowerCase()
  if (JOB_FAILED_STATUSES.has(status)) return true
  if (s.error) return true
  return false
}

function describeStatus(s) {
  if (!s) return 'unknown'
  const subset = {
    status: s.status ?? s.state,
    progress: s.progress,
    phase: s.currentPhase ?? s.phase,
    error: s.error?.message ?? s.error,
  }
  for (const k of Object.keys(subset)) if (subset[k] === undefined) delete subset[k]
  return JSON.stringify(subset)
}

function describeIndexInfo(i) {
  if (!i) return 'unknown (getIndex unavailable or errored)'
  const subset = {
    status: i.status ?? i.state,
    progress: i.progress,
    docCount: i.docCount,
  }
  for (const k of Object.keys(subset)) if (subset[k] === undefined) delete subset[k]
  return JSON.stringify(subset)
}

function wrapFailure(opName, indexName, attempts, err, note) {
  const tries = Math.max(attempts, 1)
  const noteStr = note ? ` (${note})` : ''
  return new Error(
    `${opName}("${indexName}") failed after ${tries} attempt${tries === 1 ? '' : 's'}${noteStr}: ` +
    `${err.message ?? String(err)}`,
    { cause: err },
  )
}

function emit(cb, action) {
  if (typeof cb === 'function') cb(action)
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}
