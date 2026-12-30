type Reply = { keywords?: unknown; topic?: unknown; reason?: unknown }

// A busy model and a rate limit both allow another attempt. Neither means the
// archive lacks an answer. The caller owns cancellation when the query changes.
export async function interpretTour(
  path: '/tour/search' | '/tour/ask',
  question: { query: string; locale: string },
  signal: AbortSignal,
) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(question),
    signal,
  })
  if (response.status === 429 || response.status === 503) return { reason: 'busy' } as Reply
  return (await response.json()) as Reply
}
