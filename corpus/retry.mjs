// retry.mjs — retry-with-backoff for transient HTTP / network failures.
//
// Wraps Moss SDK calls that can fail with 5xx/429 from the API edge or
// transient network errors. Permanent 4xx errors propagate immediately so
// auth/validation problems aren't masked by silent retries.

const RETRYABLE_PATTERNS = [
  /HTTP\s+5\d{2}/i,
  /HTTP\s+429/i,
  /ECONNRESET/i,
  /ETIMEDOUT/i,
  /EAI_AGAIN/i,
  /ENOTFOUND/i,
  /fetch failed/i,
  /socket hang up/i,
]

export function isRetryable(err) {
  if (!err) return false
  const msg = err.message ?? String(err)
  return RETRYABLE_PATTERNS.some((re) => re.test(msg))
}

export async function withRetry(fn, opts = {}) {
  const {
    maxAttempts = 4,
    baseDelayMs = 500,
    maxDelayMs = 8000,
    onAttempt,
  } = opts

  let attempt = 0
  let lastErr
  while (attempt < maxAttempts) {
    attempt++
    try {
      return await fn()
    } catch (err) {
      lastErr = err
      const retryable = isRetryable(err)
      const willRetry = retryable && attempt < maxAttempts
      onAttempt?.({ attempt, maxAttempts, error: err, willRetry })
      if (!retryable) throw err
      if (!willRetry) break
      const delay = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1))
      const jitter = Math.random() * delay * 0.25
      await new Promise((res) => setTimeout(res, delay + jitter))
    }
  }
  throw lastErr
}
