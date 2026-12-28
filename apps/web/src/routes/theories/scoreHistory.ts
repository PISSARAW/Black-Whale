export type Point = { chapter: number; version: number; score: number | null; delta: number | null }
export function scoreHistory(history: Point[], chapter: number) {
  const points = history.filter((p) => p.chapter <= chapter).sort((a, b) => a.chapter - b.chapter)
  const start = points[0]?.chapter ?? chapter
  const x = (value: number) => 8 + (304 * (value - start)) / Math.max(1, chapter - start)
  return points.map((point, index) => {
    const next = points[index + 1]
    const y = point.score === null ? null : 105 - point.score
    const join = next && next.score !== null && next.version === point.version
    return {
      ...point,
      x: x(point.chapter),
      y,
      end: x(next?.chapter ?? chapter),
      joinY: join ? 105 - next.score! : null,
    }
  })
}
type Evidence = { effect: string; eventId: string }
export function evidenceCounts(claims: { evidence: Evidence[] }[]) {
  const scenes = claims.flatMap((c) => c.evidence)
  function count(...effects: string[]) {
    return new Set(scenes.filter((s) => effects.includes(s.effect)).map((s) => s.eventId)).size
  }
  return {
    support: count('support', 'confirm'),
    objection: count('objection', 'refute'),
    context: count('context'),
  }
}

const russianPlurals = new Intl.PluralRules('ru')
export function russianPoints(delta: number) {
  const form = russianPlurals.select(delta)
  return form === 'one' ? 'балл' : form === 'few' ? 'балла' : 'баллов'
}
