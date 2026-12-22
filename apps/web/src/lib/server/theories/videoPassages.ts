import type { Theory } from './registry'
import type { SourceArgument } from './sourceArguments'
import type { PassageSet } from './passages/types'
import { royalFamily } from './passages/royalFamily'
import { earlyConflicts } from './passages/earlyConflicts'
import { troupe } from './passages/troupe'
import { newWorldReview } from './passages/newWorldReview'
import { morena } from './passages/morena'
import { alliances } from './passages/alliances'
import { room1014 } from './passages/room1014'
import { expedition } from './passages/expedition'
import { endgame } from './passages/endgame'

// Each entry belongs to the first revision only. Keep the video ID explicit:
// changing a source must never silently reattribute an existing paraphrase.
const passages: PassageSet = {
  ...royalFamily,
  ...earlyConflicts,
  ...troupe,
  ...newWorldReview,
  ...morena,
  ...alliances,
  ...room1014,
  ...expedition,
  ...endgame,
}

export function withVideoPassages(theory: Theory): Theory {
  const item = Object.hasOwn(passages, theory.id) ? passages[theory.id] : undefined
  if (!item) return theory
  const [first, ...later] = theory.versions
  const sourceUrl = 'https://www.youtube.com/watch?v=' + item.video
  const sourceArguments: SourceArgument[] = item.points.map(({ startSeconds, ...point }) => ({
    ...point,
    id: 'yt-' + startSeconds,
    sourceUrl,
    passage: { kind: 'transcript', startSeconds },
  }))
  const sources = first.sources.map((source) =>
    source.url !== sourceUrl
      ? source
      : {
          ...source,
          credit: {
            fr: 'Sous-titres automatiques YouTube · passages sélectionnés',
            en: 'Transcript via YouTube auto-captions · selected passages',
          },
        },
  )
  return {
    ...theory,
    versions: [
      {
        ...first,
        sources,
        sourceArguments: [...(first.sourceArguments ?? []), ...sourceArguments],
      },
      ...later,
    ],
  }
}
