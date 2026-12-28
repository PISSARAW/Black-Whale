import type { Atlas } from '../types'
import { categories, type Question } from './questions'
import { locations } from './map'
import { territories } from './territory'
export function bank(a: Atlas) {
  return [...categories(a), ...territories(a), ...locations(a)]
}
export function today(date = new Date()) {
  return Math.floor(date.getTime() / 86400000)
}
export function round(pool: Question[], seed: number) {
  let state = seed >>> 0
  function shuffle<T>(input: T[]) {
    const result = input.slice()
    for (let i = result.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      const j = Math.floor((state / 4294967296) * (i + 1))
      const item = result[i]!
      result[i] = result[j]!
      result[j] = item
    }
    return result
  }
  return shuffle(pool)
    .slice(0, 5)
    .map((q) => ({ ...q, choices: shuffle(q.choices) }))
}
