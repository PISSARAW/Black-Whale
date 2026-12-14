import { recordStory } from '../../mainStory'
import { reward } from '../activities'
import { day, gameTime, hour } from './state'
import { waitInField } from './play'
import { owned, type Book } from '../book'
import type { Match } from '../razor'

export function rulerInvitation(book: Book, won: boolean, now: number) {
  if (!won) return 'Seul le vainqueur du quiz reçoit l’invitation.'
  if (
    book.flags.includes('souverain') ||
    [...owned(book), ...book.pending].some(
      ({ id, original }) => id === '110' && original !== '1020',
    )
  )
    return 'L’invitation du souverain est déjà dans ton classeur ou en main.'
  if (!book.flags.includes('quiz-vainqueur')) book.flags.push('quiz-vainqueur')
  return reward(book, '110', now)
}

export function winContest(
  book: Book,
  id: '083' | '084',
  progress: {
    inspected: boolean
    mark: number
    chosen: number
    now: number
  },
) {
  if (!progress.inspected || progress.mark !== progress.chosen)
    return 'Aucune aura sur cette borne.'
  return reward(book, id, progress.now)
}

export function rescueGoldGirl(book: Book, steps: number, now: number) {
  if (steps < 5) return ''
  const result = reward(book, '046', now)
  return result.startsWith('046') ? `${result} ${reward(book, '10388', now)}` : result
}

function hoursPastDusk(book: Book, now: number) {
  return (gameTime(book.field, now) % day) / hour - 18
}

export function waitForBeetles(book: Book, now: number) {
  const phase = hoursPastDusk(book, now)
  if (phase >= 0 && phase < 1) return 'Le lucane est hors de sa colonie.'
  const wait = (phase < 0 ? -phase : 24 - phase) * hour
  return waitInField(book, wait + 1000)
}

export function captureBeetles(book: Book, now: number) {
  const phase = hoursPastDusk(book, now)
  if (phase < 0 || phase >= 1) return 'Le lucane sort le soir.'
  const captures = Array.from({ length: 3 }, () => reward(book, '053', now))
  const obtained = captures.filter((result) => result.startsWith('053')).length
  if (obtained && !book.flags.includes('lucanes-captures')) book.flags.push('lucanes-captures')
  return `${obtained} lucane(s) capturé(s) au pied de l’arbre. Range les cartes en main.`
}

export function revealSeaCave(book: Book, group: number, match: Match) {
  if (group !== 15 || match.winner !== 'challengers' || match.pirates.inside.length) return ''
  return recordRazorVictory(book)
}

export function recordRazorVictory(book: Book) {
  if (book.flags.includes('razor')) return ''
  book.flags.push('razor')
  return 'Razor est battu. L’entrée de la grotte est révélée depuis le phare.'
}

const morningTide = 6 * hour

export function seaCaveOpen(book: Book, now: number) {
  const phase = gameTime(book.field, now) % day
  return phase >= morningTide && phase < morningTide + 2 * hour
}

export function waitForSeaCave(book: Book, now: number) {
  if (seaCaveOpen(book, now)) return 'La marée du matin dégage l’entrée.'
  const phase = gameTime(book.field, now) % day
  const wait = ((morningTide - phase + day) % day) + 1000
  return waitInField(book, wait)
}

export function acquireSeaCave(book: Book, now: number) {
  if (!book.flags.includes('razor'))
    return 'Bats les pirates de Soufrabi avant de convertir l’entrée.'
  if (!seaCaveOpen(book, now)) return 'La marée du matin doit dégager l’entrée.'
  const previous = book.pending.length
  const result = reward(book, '002', now)
  if (book.pending.length > previous) recordStory(book, 'littoral')
  return result
}

export function convertVillagers(book: Book, now: number) {
  if (!book.flags.includes('retour-village') || book.flags.includes('alexandrite'))
    return 'Les habitants malades attendent ton retour.'
  return reward(book, '163', now)
}
