import type { Book } from './book'
import { gameTime, hour, moment } from './effects/state'

const plot = 'bombers:étape'
const due = 'bombers:échéance'
const scout = 'bombers:observation'
const side = { '82': 'bombers:bara', '83': 'bombers:sub' } as const
export const bomberSites = ['40', '77', '82', '83']

export function bomberStage(book: Book) {
  return book.field.fields[plot]
}

export function hearAlliance(book: Book, site: string) {
  if (site !== '40' || bomberStage(book)) return ''
  book.field.fields[plot] = 'alliance'
  return 'Nickes rassemble des joueurs pour réunir les cartes. Genthru fait partie du groupe.'
}

export function revealCountdown(book: Book, site: string, now: number) {
  if (site !== '40' || bomberStage(book) !== 'alliance') return ''
  const time = gameTime(book.field, now)
  book.field.fields[plot] = 'compte'
  book.field.fields[due] = String(time + hour)
  return 'Genthru révèle son Compte à rebours aux membres qu’il a marqués. Les compteurs partent de 6 000.'
}

export function countdownRemaining(book: Book, now: number) {
  const end = Number(book.field.fields[due])
  if (!Number.isFinite(end)) return 0
  const beats = Math.ceil(((end - gameTime(book.field, now)) * 6000) / hour)
  return Math.min(6000, Math.max(0, beats))
}

export function resolveBetrayal(book: Book, now: number) {
  if (bomberStage(book) !== 'compte') return ''
  const time = gameTime(book.field, now)
  book.field.fields[plot] = 'trahison'
  delete book.field.fields[due]
  const label = 'Les Bombers déclenchent les charges après avoir obtenu les cartes de l’alliance.'
  moment(book.field, { date: time, label }, book.equipped.includes('090'))
  return label
}

export function settleBombers(book: Book, now: number) {
  return bomberStage(book) === 'compte' && countdownRemaining(book, now) === 0
    ? resolveBetrayal(book, now)
    : ''
}

export function bomberCanScout(book: Book) {
  return book.flags.includes('histoire:littoral')
}

export function watchBombers(book: Book, site: string, scan: 'tour' | 'forêt') {
  if (site !== '77' || bomberStage(book) !== 'trahison') return ''
  if (!bomberCanScout(book)) return 'Il faut d’abord obtenir la Parcelle de littoral à Soufrabi.'
  if (scan !== 'tour') return 'La lisière est vide. Oriente la longue-vue vers la tour de Shiso.'
  book.field.fields[scout] = 'Oui'
  book.field.fields[plot] = 'poursuite'
  return 'Goreinu repère le groupe au pied de la tour. Les trois Bombers vont devoir se séparer.'
}

type SideSite = keyof typeof side

export function sideDuelProgress(book: Book, site: SideSite) {
  return Number(book.field.fields[side[site]]) || 0
}

export function playBomberSideDuel(book: Book, site: SideSite, tactic: number) {
  if (bomberStage(book) !== 'poursuite') return ''
  const step = sideDuelProgress(book, site)
  if (step >= 2) return ''
  if (tactic !== (site === '82' ? step : 1 - step)) {
    delete book.field.fields[side[site]]
    return 'L’adversaire reprend l’initiative. Recommence le duel.'
  }
  book.field.fields[side[site]] = String(step + 1)
  if (step === 0)
    return site === '82'
      ? 'Bara encaisse les coups retenus de Biscuit.'
      : 'Sub doit surveiller les deux yo-yos.'
  return site === '82'
    ? 'Biscuit reprend sa véritable forme et met Bara hors combat.'
    : 'Killua détourne l’attention de Sub et l’achève avec son autre yo-yo.'
}

export function bomberSideDuelsDone(book: Book) {
  return sideDuelProgress(book, '82') === 2 && sideDuelProgress(book, '83') === 2
}
