import type { Atlas } from '../types'
import type { Question } from './questions'
import { places } from '../community/model'
export function territories(a: Atlas): Question[] {
  const names = places(a),
    entries = a.directory ?? []
  const parents = [...new Set(entries.map((e) => e.parent))].flatMap((id) =>
    id && names.has(id) ? [{ id, label: names.get(id)! }] : [],
  )
  if (parents.length < 2) return []
  const result: Question[] = []
  for (const e of entries) {
    const correct = parents.find((p) => p.id === e.parent)
    if (!correct) continue
    const choices = [correct, ...parents.filter((p) => p.label !== correct.label).slice(0, 3)]
    if (choices.length > 1)
      result.push({
        mode: 'parent',
        place: e.id,
        title: a.fr
          ? 'À quel territoire l’atlas rattache-t-il ' + e.name + ' ?'
          : 'Which territory contains ' + e.name + ' in the atlas?',
        choices,
        answer: correct.id,
        explanation: e.name + ' → ' + correct.label,
      })
  }
  return result
}
