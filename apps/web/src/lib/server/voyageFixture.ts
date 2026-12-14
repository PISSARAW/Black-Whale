// Independent expectations for publication tests. A missing note must not
// shorten both the guide and the list we compare it against.
import chapters from '../../../../../data/chapters/chapters.json'

export const lastChapter = Math.max(...chapters.map((c) => c.number))
export const voyageNumbers = Array.from({ length: lastChapter - 358 }, (_, i) => 359 + i)
export const sceneCount = chapters
  .filter((c) => c.number >= 359)
  .reduce((sum, c) => sum + c.timeline.length, 0)
