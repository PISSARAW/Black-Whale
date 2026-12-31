import { playBiscuitTrial } from '../../biscuitTraining'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance, walkable } from '../../terrain'
import type { Book } from '../book'
import type { SpellContext } from '../spellContext'
import type { FieldProp } from './state'

type TrialContext = Pick<SpellContext, 'book' | 'position' | 'character' | 'readNen'>
const horseTrail = 'créature:585'
const lizardTrail = 'créature:697'

export function fieldTrialCreature(id: string) {
  return id === '585' || id === '697'
}

function nearby(context: TrialContext, prop: FieldProp) {
  return distance(context.position, prop.point) <= 1.65
}

export function creatureTrial(context: TrialContext, prop: FieldProp, catchCreature: () => string) {
  const { book, readNen, character } = context
  const technique = () => readNen?.()
  const capture = (id: string, field: string) => {
    const count = book.pending.length
    const result = catchCreature()
    if (book.pending.length === count) return result
    delete book.field.fields[field]
    const lesson = playBiscuitTrial(book, character ?? 'gon-freecss', {
      site: '16',
      id: 'creatures',
      input: {
        creature: id,
      },
    })
    return lesson ? `${result} ${lesson}` : result
  }

  if (prop.source === 'horse-white')
    return {
      label: 'Franchir les bulles blanches',
      run() {
        if (!nearby(context, prop)) return 'Approche-toi de la rangée blanche.'
        if (technique()?.mode !== 'zetsu') {
          delete book.field.fields[horseTrail]
          return 'L’aura fait éclater les bulles blanches. Recommence sous Zetsu.'
        }
        book.field.fields[horseTrail] = 'rouge'
        return 'Les bulles blanches restent intactes. Reprends le Ten avant la rangée rouge.'
      },
    }
  if (prop.source === 'horse-red')
    return {
      label: 'Franchir les bulles rouges',
      run() {
        if (!nearby(context, prop)) return 'Approche-toi de la rangée rouge.'
        if (book.field.fields[horseTrail] !== 'rouge')
          return 'Franchis d’abord les bulles blanches.'
        if (technique()?.mode !== 'ten') {
          delete book.field.fields[horseTrail]
          return 'Sans Ten, le bruit des bulles rouges alerte le cheval. Repars de la rangée blanche.'
        }
        book.field.fields[horseTrail] = 'prise'
        return 'Tu as traversé les deux rangées sans bruit. Approche-toi du cheval.'
      },
    }
  if (prop.source === 'lizard-mole')
    return {
      label: 'Presser le grain de beauté',
      run: () =>
        nearby(context, prop) && book.field.fields[lizardTrail] === 'vu'
          ? capture('697', lizardTrail)
          : 'Approche-toi du repère sur son dos.',
    }
  if (prop.wild && prop.id === '585')
    return {
      label: 'Saisir le Cheval à bulles',
      run: () =>
        nearby(context, prop) && book.field.fields[horseTrail] === 'prise'
          ? capture('585', horseTrail)
          : 'Rejoins le cheval après avoir franchi les deux rangées de bulles.',
    }
  if (prop.wild && prop.id === '697')
    return {
      label: 'Observer les taches du Lézard mélanine',
      run() {
        if (!nearby(context, prop)) return 'Approche-toi du lézard pour examiner ses taches.'
        book.field.fields[lizardTrail] = 'vu'
        return 'Tu distingues le grain de beauté parmi les taches. Contourne le lézard pour atteindre son dos.'
      },
    }
}

function trialProp(
  source: string,
  key: number,
  {
    anchor,
    detail,
  }: {
    anchor: FieldProp
    detail: {
      x: number
      y: number
      name: string
      form: string
    }
  },
) {
  const candidate = offset(anchor.point, detail.x, detail.y)
  const point = walkable(candidate, false) ? candidate : anchor.point
  return { source, key, point, name: detail.name, form: detail.form, size: 0.5, id: anchor.id }
}

export function creatureTrialAnchor(id: string, approach: FieldProp['point']) {
  if (fieldTrialCreature(id)) return offset(approach, 0, id === '585' ? -5 : -7.2)
}

export function creatureTrialProps(book: Book, creatures: FieldProp[]) {
  const horse = creatures.find(({ id }) => id === '585')
  const lizard = creatures.find(({ id }) => id === '697')
  const props: FieldProp[] = []
  if (horse) {
    props.push(
      trialProp('horse-white', -680, {
        anchor: horse,
        detail: {
          x: 0,
          y: 4,
          name: 'Bulles blanches',
          form: 'bubble',
        },
      }),
    )
    if (book.field.fields[horseTrail] === 'rouge')
      props.push(
        trialProp('horse-red', -681, {
          anchor: horse,
          detail: { x: 0, y: 2, name: 'Bulles rouges', form: 'bubble' },
        }),
      )
  }
  if (lizard && book.field.fields[lizardTrail] === 'vu')
    props.push(
      trialProp('lizard-mole', -682, {
        anchor: lizard,
        detail: {
          x: 0,
          y: -2,
          name: 'Grain de beauté du lézard',
          form: 'gem',
        },
      }),
    )
  return props
}
