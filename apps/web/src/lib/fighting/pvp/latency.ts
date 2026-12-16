/** Last five completed round trips. Variation is the mean absolute change between samples. */
export function latencyWindow(history: readonly number[], ms: number) {
  const samples = [...history.slice(-4), Math.round(ms)]
  const sorted = [...samples].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  const median = Math.round((sorted[middle] + sorted[sorted.length - 1 - middle]) / 2)
  const delta = samples.slice(1).reduce((total, n, i) => total + Math.abs(n - samples[i]), 0)
  const jitter = samples.length > 1 ? Math.round(delta / (samples.length - 1)) : null
  return { samples, median, jitter }
}
