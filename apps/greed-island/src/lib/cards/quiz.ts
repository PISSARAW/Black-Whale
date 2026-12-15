import { imposed } from './catalogue'
import type { Book } from './book'

export const quizSize = 100
export const announcementDelay = 10 * 60_000
export const questionDuration = 12_000

export function collectionCount(book: Book) {
  return new Set(
    book.specified
      .filter(({ id, original }) => /^0[0-9]{2}$/.test(id) && id !== '000' && original !== '1020')
      .map(({ id }) => id),
  ).size
}

const cards = [...imposed].sort((a, b) => a.id.localeCompare(b.id))

export function quizQuestion(index: number) {
  const card = cards[(index + 1) % quizSize]
  const answer = (index * 7 + Math.floor(index / 5)) % 5
  const offsets = [7, 23, 41, 67]
  const candidates = offsets.map((offset) => cards[(index + 1 + offset) % quizSize])
  let text = `Quel est le nom de la carte nº ${card.id} ?`
  let label = (item: typeof card) => item.name
  if (index === 0)
    text =
      'Quel numéro porte la carte dont la quête commence par un indice donné par un ancien de village ?'
  else if (index === 5)
    text = 'Quel numéro porte la carte de la source associée à une fleur propre à son secteur ?'
  else if (index % 3 === 1 && card.effect) {
    text = `Quelle carte correspond à cet effet ? « ${card.effect} »`
    label = (item) => `${item.id} · ${item.name}`
  } else if (index % 3 === 2) text = `Quel numéro porte la carte « ${card.name} » ?`
  if (index === 0 || index === 5 || index % 3 === 2) label = (item) => item.id
  let distractor = 0
  const options = Array.from({ length: 5 }, (_, position) =>
    label(position === answer ? card : candidates[distractor++]),
  )
  return { text, options, answer }
}

export type QuizEntry = { score: number; answered: number; last: number; elapsed: number }
export const newEntry = (): QuizEntry => ({ score: 0, answered: 0, last: -1, elapsed: 0 })

export function recordAnswer(
  entry: QuizEntry,
  index: number,
  { option, elapsed }: { option: number; elapsed: number },
) {
  if (
    !Number.isInteger(index) ||
    index <= entry.last ||
    index >= quizSize ||
    !Number.isInteger(option) ||
    option < 0 ||
    option >= 5
  )
    return false
  entry.last = index
  entry.answered++
  if (quizQuestion(index).answer === option) entry.score++
  entry.elapsed = elapsed
  return true
}

export function compareEntries(a: QuizEntry, b: QuizEntry) {
  return b.score - a.score || a.elapsed - b.elapsed
}
