/**
 * Fetch wrapper with exponential backoff retry for transient API errors.
 *
 * Retries on:
 * - 429 (rate limit) — respects retry-after header
 * - 529 (overloaded) — respects retry-after header
 * - 500 (server error)
 *
 * Does NOT retry on:
 * - 400 (bad request) — fix the request
 * - 401 (auth error) — fix the API key
 * - 403 (permission) — fix permissions
 * - 404 (not found) — fix the endpoint/model
 */
export async function fetchWithRetry(
  url: string,
  init: RequestInit,
  maxRetries = 2,
): Promise<Response> {
  let lastError: Error | null = null

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, init)

      // Don't retry non-retryable errors
      if (response.ok || (response.status >= 400 && response.status < 500 && response.status !== 429)) {
        return response
      }

      // Retryable: 429, 500, 529
      if (attempt < maxRetries) {
        const retryAfter = response.headers.get('retry-after')
        const waitMs = retryAfter
          ? parseInt(retryAfter, 10) * 1000
          : Math.min(1000 * Math.pow(2, attempt), 8000) // 1s, 2s, 4s, 8s cap

        console.log(`[fetchWithRetry] ${response.status} on attempt ${attempt + 1}, retrying in ${waitMs}ms...`)

        // Check if aborted before waiting
        if (init.signal?.aborted) throw new DOMException('Aborted', 'AbortError')

        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, waitMs)
          init.signal?.addEventListener('abort', () => {
            clearTimeout(timer)
            reject(new DOMException('Aborted', 'AbortError'))
          }, { once: true })
        })

        continue
      }

      // Out of retries — return the error response for the caller to handle
      return response
    } catch (err) {
      // Network errors or abort
      if (err instanceof DOMException && err.name === 'AbortError') throw err
      lastError = err instanceof Error ? err : new Error(String(err))
      if (attempt < maxRetries) {
        const waitMs = Math.min(1000 * Math.pow(2, attempt), 8000)
        console.log(`[fetchWithRetry] Network error on attempt ${attempt + 1}, retrying in ${waitMs}ms...`)
        await new Promise(resolve => setTimeout(resolve, waitMs))
        continue
      }
    }
  }

  throw lastError || new Error('fetchWithRetry: all retries exhausted')
}
