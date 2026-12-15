import { playBiscuitTrial } from '../../biscuitTraining'
import { distance, type Point } from '../../terrain'
import { reward } from '../activities'
import type { Book } from '../book'
import type { SpellContext } from '../spellContext'
import type { FieldProp } from './state'
import { currentActorPosition } from './actorPositions'

const armor: Point = { x: 140.4, y: 374.85 }
const hidingPlace: Point = { x: 139.4, y: 371 }
const revealed = 'rat:fil'
const label = 'Un fil de Nen part de l’armure. Suis-le jusqu’au Rat télécommande.'

function ratPending(book: Book) {
  return book.pending.some(({ id }) => id === '711')
}

export function observeRadioRat(book: Book, position: Point, gyo: boolean) {
  if (
    !gyo ||
    book.outside ||
    ratPending(book) ||
    distance(position, currentActorPosition(book, 'rat-armure', armor)) > 2.4
  )
    return
  book.field.fields[revealed] = 'Oui'
}

export function radioRatTrace(book: Book, position: Point) {
  if (
    book.field.fields[revealed] &&
    !ratPending(book) &&
    distance(position, currentActorPosition(book, 'rat-armure', armor)) < 7
  )
    return label
}

export function radioRatActors(book: Book): FieldProp[] {
  if (ratPending(book)) return []
  const found = Boolean(book.field.fields[revealed])
  const decoy: FieldProp = {
    key: -610,
    id: '711',
    wild: true,
    source: 'rat-armure',
    name: 'Armure animée',
    point: armor,
    size: 1,
    form: 'creature',
    link: found ? [armor, hidingPlace] : undefined,
  }
  if (!found) return [decoy]
  return [
    decoy,
    {
      key: -611,
      id: '711',
      wild: true,
      source: 'rat-cachette',
      name: 'Rat télécommande',
      point: hidingPlace,
      size: 0.6,
      form: 'creature',
    },
  ]
}

export function radioRatAction(
  context: Pick<SpellContext, 'book' | 'position' | 'stage' | 'character'>,
  artifact: FieldProp,
) {
  if (artifact.source === 'rat-armure')
    return {
      label: 'Examiner l’armure animée',
      run: () =>
        radioRatTrace(context.book, context.position) ??
        'Observe l’armure avec le Gyô pour trouver ce qui la commande.',
    }
  if (artifact.source !== 'rat-cachette') return
  return { label: 'Surprendre le Rat télécommande', run: () => surpriseRat(context) }
}

function surpriseRat({
  book,
  position,
  stage,
  character,
}: Pick<SpellContext, 'book' | 'position' | 'stage' | 'character'>) {
  if (!book.field.fields[revealed] || distance(position, hidingPlace) > 1.65)
    return 'Suis le fil jusqu’au rat et approche-toi.'
  if (ratPending(book)) return 'La carte du rat est déjà en main.'
  const size = book.pending.length
  const result = reward(book, '711', Date.now())
  if (book.pending.length === size) return result
  const from = { point: { ...hidingPlace } }
  book.pending.at(-1)!.placement = from
  delete book.field.fields[revealed]
  stage?.emit('gain', '711', { from })
  const lesson = playBiscuitTrial(book, character ?? 'gon-freecss', {
    site: '16',
    id: 'repere-gyo',
    input: {
      creature: '711',
    },
  })
  return `${result} Le rat s’évanouit et l’armure retombe.${lesson ? ` ${lesson}` : ''}`
}
