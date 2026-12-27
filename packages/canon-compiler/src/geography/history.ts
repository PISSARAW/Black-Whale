// Story ticks are independent of publication order (including flashbacks).
export type Period = { from: number; until?: number }
export type Cursor = { tick: number; chapter: number }
export function inPeriod(period: Period, tick: number) {
  const { from, until } = period
  if (![from, tick].every(Number.isSafeInteger)) throw Error('Invalid tick')
  if (until === undefined) return tick >= from
  if (!Number.isSafeInteger(until) || until <= from) throw Error('Invalid interval')
  return tick >= from && tick < until
}
export function knownAt(firstChapter: number, cursor: Cursor) {
  return (
    [firstChapter, cursor.chapter].every((n) => Number.isSafeInteger(n) && n > 0) &&
    firstChapter <= cursor.chapter
  )
}
