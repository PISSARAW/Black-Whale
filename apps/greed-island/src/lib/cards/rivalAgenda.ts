import type { Point } from '@black-whale/island-kit/geography'
import type { Book } from './book'
import { rivalStops, roamingRival } from './rivalCircuit'

export const ambushField = 'antokiba:sorts'
export const motarickeAgenda = 'motaricke:trajet'
export const streetThief = 'antokiba-voleur'

export function ambushStage(book: Book) {
  return book.field.fields[ambushField]
}

function holdsPrize(book: Book) {
  const sword = Number(book.field.fields['antokiba:prix']) || book.quests['083']?.rewardKey
  return book.rivals.mot?.some(({ key }) => key === sword)
}

function motarickeOnWatch(book: Book) {
  const stage = ambushStage(book)
  return !book.rivalMoves.mot && (stage === 'guet' || stage === '1006' || holdsPrize(book))
}

export function rivalCity(book: Book, id: string, initial?: string) {
  if (id === 'mot' && motarickeOnWatch(book)) return '12'
  const stop = book.rivalLife?.stop
  const roaming = stop !== undefined && roamingRival(id) ? rivalStops[stop].id : undefined
  return book.rivalMoves[id] ?? roaming ?? initial
}

export function agendaPoint(book: Book, id: string): Point | undefined {
  if (id === 'mot' && motarickeOnWatch(book)) return { x: 136.85, y: 403.2 }
  if (id === streetThief && !book.rivalMoves[id] && ambushStage(book))
    return { x: 136.25, y: 403.9 }
  if (
    id === 'mot' &&
    book.rivalMoves.mot === '21' &&
    book.field.fields[motarickeAgenda] === 'Dorias'
  )
    return { x: 128.4, y: 457.85 }
}

export function visibleRivalAgenda(book: Book, id: string) {
  return id !== streetThief || Boolean(ambushStage(book))
}

export function announceDorias(book: Book) {
  if (!book.met.includes('mot') || book.rivalMoves.mot || motarickeOnWatch(book)) return ''
  book.field.fields[motarickeAgenda] = 'Annonce'
  return 'Motaricke va tenter sa chance à Dorias. Tu le retrouveras près du casino.'
}

export function advanceRivalAgenda(book: Book, city: string) {
  if (
    city !== '21' ||
    book.field.fields[motarickeAgenda] !== 'Annonce' ||
    book.rivalMoves.mot ||
    motarickeOnWatch(book)
  )
    return
  book.rivalMoves.mot = city
  book.field.fields[motarickeAgenda] = 'Dorias'
}
