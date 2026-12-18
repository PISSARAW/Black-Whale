// Optimal string alignment distance. An adjacent swap costs one edit.
// Keep only three rows and the diagonal band reachable within the budget.
function distance(a: string, b: string, limit: number) {
  const rows: number[][] = [[], [], []]
  for (let j = 0; j <= Math.min(limit + 1, b.length); j++) rows[1][j] = j
  function cell(i: number, j: number) {
    const [older, previous, current] = rows
    const change = previous[j - 1] + Number(a[i - 1] !== b[j - 1])
    const cost = Math.min(previous[j] + 1, current[j - 1] + 1, change)
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
      return Math.min(cost, older[j - 2] + 1)
    return cost
  }

  for (let i = 1; i <= a.length; i++) {
    const current = rows[2]
    const start = Math.max(1, i - limit)
    const end = Math.min(b.length, i + limit)
    current[start - 1] = start === 1 ? i : Infinity
    current[end + 1] = Infinity
    let best = Infinity
    for (let j = start; j <= end; j++) {
      current[j] = cell(i, j)
      best = Math.min(best, current[j])
    }
    if (best > limit) return Infinity
    rows[2] = rows[0]
    rows[0] = rows[1]
    rows[1] = current
  }
  const score = rows[1][b.length]
  return score <= limit ? score : Infinity
}

function numbers(text: string) {
  return text.match(/\d+/g)?.join(' ')
}

// Inputs are already folded. Keep numbers literal, including room and chapter
// numbers. Very short fragments are too ambiguous for unrestricted correction.
export function spellingDistance(query: string, title: string, ceiling = Infinity) {
  if (query === title) return 0
  if (query.length < 3 || title.length < 3) return Infinity
  const length = Math.max(query.length, title.length)
  const limit = Math.min(ceiling, 12, Math.round(length / 3))
  if (limit < 1 || Math.abs(query.length - title.length) > limit) return Infinity
  if (numbers(query) !== numbers(title)) return Infinity
  if (query.length === 3 && [...query].sort().join('') !== [...title].sort().join(''))
    return Infinity
  return distance(query, title, limit)
}

// Two edits can destroy most of a short name. Offer alternatives in search
// results only; the stricter matcher still governs citations and word fragments.
export function titleDistance(query: string, title: string, ceiling: number) {
  if (
    query.length >= 3 &&
    query.length <= 6 &&
    title.length >= 3 &&
    title.length <= 6 &&
    Math.abs(query.length - title.length) <= 2 &&
    numbers(query) === numbers(title)
  )
    return distance(query, title, Math.min(ceiling, 2))
  return spellingDistance(query, title, ceiling)
}
