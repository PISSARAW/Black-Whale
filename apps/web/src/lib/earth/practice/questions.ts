import { categoryLabels } from '../bridge/categories'
import type { Atlas, XY } from '../types'
export type Option = { id: string; label: string; at?: XY }
export type Question = {
  mode: 'class' | 'parent' | 'map'
  place: string
  title: string
  choices: Option[]
  answer: string
  explanation: string
}
export function categories(a: Atlas): Question[] {
  const labels = categoryLabels(a.fr)
  const entries = a.directory ?? []
  const choices = [...new Set(entries.map((e) => e.kind))].map((id) => ({ id, label: labels[id] }))
  if (choices.length < 2) return []
  return entries.map((e) => ({
    mode: 'class',
    place: e.id,
    title: a.fr ? 'Quelle catégorie pour ' + e.name + ' ?' : 'How is ' + e.name + ' classified?',
    choices,
    answer: e.kind,
    explanation: e.name + ' · ' + labels[e.kind],
  }))
}
