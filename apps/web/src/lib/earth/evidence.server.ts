import { distinct } from './survey/support'
import { gallery } from './views/library.server'
import type { Atlas } from './types'
import type { Bundle } from './journey/bundle.server'

export function evidence(atlas: Atlas, journey: Bundle, cap: number | null) {
  const ids = new Set(
    [
      ...atlas.pins,
      ...(atlas.directory ?? []),
      ...journey.places.flatMap((p) => p.nodes),
      ...(journey.records ?? []),
    ].map((p) => p.id),
  )
  const result: Record<string, { kind: string; chapter: number; source?: string }[]> = {}
  for (const id of ids) {
    const frames = gallery(id, cap)?.frames.flatMap((f) => {
      const match = /^Ch\. (\d+)$/.exec(f.number)
      return f.media === 'Manga' && match
        ? [
            {
              kind: f.kind,
              chapter: Number(match[1]),
              ...(cap === null && f.credit ? { source: f.credit } : {}),
            },
          ]
        : []
    })
    if (frames?.length) result[id] = distinct(frames)
  }
  return result
}
