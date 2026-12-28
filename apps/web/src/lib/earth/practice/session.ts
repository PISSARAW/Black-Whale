import type { Question } from './questions'
export type Session = { deck: Question[]; answers: string[]; cursor: number }
export const start = (deck: Question[]): Session => ({ deck, answers: [], cursor: 0 })
export function answer(s: Session, id: string) {
  const q = s.deck[s.cursor]
  if (!q || s.answers.length !== s.cursor || !q.choices.some((c) => c.id === id)) return s
  return { ...s, answers: [...s.answers, id] }
}
export function next(s: Session) {
  return s.cursor < s.answers.length ? { ...s, cursor: s.cursor + 1 } : s
}
export function mistakes(s: Session) {
  return s.deck.filter((q, i) => i < s.answers.length && s.answers[i] !== q.answer)
}
export function score(s: Session) {
  return s.answers.length - mistakes(s).length
}
