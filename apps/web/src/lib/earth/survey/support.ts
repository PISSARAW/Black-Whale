type Frame = { kind: string; chapter: number; source?: string }
export function support(frames: Frame[]) {
  const chapters = [...new Set(frames.map((f) => f.chapter))].sort((a, b) => a - b)
  const kinds = new Set(frames.map((f) => f.kind))
  const best = ['map', 'plan', 'view', 'scene', 'context'].find((k) => kinds.has(k)) ?? 'none'
  return { chapters, best }
}
export function distinct(frames: Frame[]) {
  const byKey = new Map(frames.map((f) => [JSON.stringify([f.chapter, f.kind, f.source]), f]))
  return [...byKey.values()].sort((a, b) => a.chapter - b.chapter)
}
