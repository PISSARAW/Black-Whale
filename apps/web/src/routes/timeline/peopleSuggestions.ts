import { sceneGroups } from './scenePresence'
import type { Chapter, Scene } from './navigation'
import type { Person } from './tracks'

function partners(chapters: Chapter[], chapterNumber: number | undefined, here: Set<string>) {
  const score = new Map<string, number>()
  for (const chapter of chapters) {
    for (const event of chapter.events) {
      const groups = sceneGroups(event)
      for (const ids of groups) {
        const weight =
          Number(chapter.number === chapterNumber) * 3 + Number(ids.some((id) => here.has(id)))
        if (weight) for (const id of ids) score.set(id, (score.get(id) ?? 0) + weight)
      }
    }
  }
  return score
}

// Rank a person's actual scene partners ahead of other nearby appearances.
// Only the reader's already disclosed catalogue is passed in.
export function suggestions(people: Person[], chapters: Chapter[], active?: Scene) {
  const present = active?.event.art?.participants.map((p) => p.id) ?? []
  const here = new Set(present)
  const score = partners(chapters, active?.chapter.number, here)
  const value = (p: Person) => score.get(p.id) ?? 0
  const scene = people
    .filter((p) => here.has(p.id))
    .sort((a, b) => present.indexOf(a.id) - present.indexOf(b.id))
  const related = people
    .filter((p) => !here.has(p.id) && score.has(p.id))
    .sort((a, b) => value(b) - value(a))
    .slice(0, 5)
  const used = new Set([...scene, ...related])
  return { scene, related, rest: people.filter((p) => !used.has(p)) }
}
