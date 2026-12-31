import { duelPit } from '@black-whale/island-kit/geography'
import { recordStory } from './mainStory'
import { distance } from './terrain'
import type { DuelView } from './duel'
import { owned, type Book } from './cards/book'
import { genthruDrop, genthruPhase, genthruRock } from './genthruField'
import { bomberSideDuelsDone, bomberStage } from './cards/bomberStory'

export function genthruRockAvailable(book: Book) {
  return (
    book.free.some(({ id }) => id === genthruRock) ||
    book.material.some(({ id, used, expired }) => id === genthruRock && !used && !expired)
  )
}

export function prepareGenthru(book: Book) {
  const coast =
    book.flags.includes('histoire:littoral') ||
    [
      ...owned(book),
      ...book.pending,
      ...book.material.filter(({ used, expired }) => !used && !expired),
    ].some(({ id, original }) => id === '002' && original !== '1020')
  if (!coast) return 'Remporte la Parcelle de littoral avant de confronter Genthru.'
  if (book.flags.includes('histoire:genthru')) return 'Genthru a déjà été vaincu.'
  if (bomberStage(book) && !bomberSideDuelsDone(book))
    return 'Suis la piste de Goreinu et joue les duels contre Bara et Sub avant de rejoindre la fosse.'
  if (genthruRockAvailable(book)) return ''
  if (book.pending.some(({ id }) => id === genthruRock))
    return 'Range le gros rocher dans les poches libres.'
  return 'Emporte le gros rocher 25008 de la zone rocheuse, puis reviens ici.'
}

export function registerGenthruView(book: Book, view: DuelView) {
  if (view.opponent !== 'Genthru') return
  if (view.phase === 'active')
    book.field.fields[genthruPhase] = view.trapped ? 'fosse' : 'poursuite'
  else {
    delete book.field.fields[genthruPhase]
    if (view.phase === 'won') recordStory(book, 'genthru')
  }
}

export function genthruImpact(book: Book, wallAt: number, after: number) {
  return book.field.props.some(
    ({ source, motion, placement }) =>
      source === genthruDrop &&
      motion &&
      motion.at >= after &&
      wallAt >= motion.at + motion.duration &&
      placement &&
      distance(placement.point, duelPit) <= 0.5,
  )
}
