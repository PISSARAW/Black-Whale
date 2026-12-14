import { allocate, createBook, type Book } from '../book'
import { shiso } from '../../geography'
import { dispelWithNecklace, useObject, type ObjectContext } from '../objects'
import { inspectByRival } from '../spellAttacks'
import { cast } from '../spells'
import { effectsOf } from '../effects/registry'
import type { CardStage } from '../effects/stage'
import { gameTime, hour } from '../effects/state'

export type Exercise =
  | 'dig'
  | 'throwBall'
  | 'levitate'
  | 'fireArrows'
  | 'depart'
  | 'drive'
  | 'clairvoyance'
  | 'photograph'
  | 'checkCounterfeit'
  | 'levy'
  | 'curtain'
  | 'xray'
  | 'feedDog'

export function exerciseDelay(book: Book, exercise: Exercise, now: number) {
  if (exercise !== 'levitate') return 0
  const time = gameTime(book.field, now) % (24 * hour)
  if (time >= 6 * hour && time < 18 * hour) return 0
  return (30 * hour - time) % (24 * hour)
}

export function runExercise(
  book: Book,
  exercise: Exercise,
  id: string,
  site: string,
  now: number,
  stage?: CardStage,
) {
  const delay = exerciseDelay(book, exercise, now)
  if (delay) return { ok: false, message: 'Attends le plein soleil pour utiliser la pierre.' }

  const loan = createBook()
  loan.field.offset = book.field.offset
  const position = stage?.locate().point ?? shiso
  const base = {
    book: loan,
    site,
    position,
    now,
    stage,
    target: '',
    detail: '',
    indoors: false,
    travel() {},
    showSite() {},
    visitSite() {},
    heal: () => false,
    leave() {
      loan.outside = true
    },
  }
  function context(id: string, target = ''): ObjectContext {
    return { ...base, material: allocate(loan, id), target }
  }
  function use(card: string, step = 0, target = '') {
    return effectsOf(card)[step].run(context(card, target))
  }
  let message: string
  switch (exercise) {
    case 'dig':
      message = use('13221')
      break
    case 'throwBall':
      message = use('13669', 1)
      break
    case 'levitate':
      message = use('080')
      stage?.emit('use', '080', {
        item: { action: message, result: message, motion: 'jewel', phase: 'use' },
      })
      break
    case 'fireArrows':
      loan.equipped.push('086')
      message = use('21132', 1)
      break
    case 'depart': {
      loan.equipped.push('086')
      // The practice cast consumes a loaned arrow but leaves the expedition on the island.
      const trial = context('086')
      message = useObject({ ...trial, stage: undefined })
      if (!loan.outside || trial.material.uses !== 1) return { ok: false, message }
      break
    }
    case 'drive': {
      loan.field.stock.fuel = 1
      const car = context('091', 'Automobile')
      effectsOf('091')[0].run(car)
      message = effectsOf('091')[1].run(car)
      break
    }
    case 'clairvoyance': {
      const feed = allocate(loan, '046')
      loan.free.push(feed)
      const trial = context('096', String(feed.key))
      message = useObject({ ...trial, stage: undefined })
      const spell = loan.pending.find(({ id }) => id === '1015')
      if (!spell) return { ok: false, message }
      loan.pending = []
      loan.free.push(spell)
      loan.met.push('lat')
      loan.rivals.lat = [allocate(loan, '1009')]
      message = cast({ ...base, stage: undefined, copy: spell, target: 'lat' })
      if (loan.free.some(({ key }) => key === spell.key)) return { ok: false, message }
      break
    }
    case 'photograph': {
      const model = {
        key: -1,
        form: 'stone',
        name: 'Pièce de terrasse',
        size: 0.7,
        point: position,
      }
      loan.field.props.push(model)
      message = effectsOf('097')[1].run({ ...context('097', '1'), detail: String(model.key) })
      loan.field.props = loan.field.props.filter(({ key }) => key !== model.key)
      break
    }
    case 'xray': {
      const name =
        id === '008'
          ? 'borne immergée à trois stries'
          : id === '077'
            ? 'marque de l’atelier'
            : 'coffre témoin'
      loan.field.props.push({ key: -1, form: 'stone', name, size: 0.6, point: position })
      message = effectsOf('021')[0].run({ ...context('021', 'Paroi'), detail: 'Profonde' })
      loan.field.props = []
      stage?.emit('use', '021', {
        item: {
          action: 'Observer à travers la matière',
          result: message,
          motion: 'jewel',
          phase: 'use',
        },
      })
      break
    }
    case 'feedDog':
      loan.field.stock.gold = 5
      message = use('098')
      if (loan.field.stock.silver !== 1000) return { ok: false, message }
      break
    case 'checkCounterfeit': {
      loan.equipped.push('084')
      const fake = { ...allocate(loan, '030'), original: '1020' }
      loan.free.push(fake)
      message = dispelWithNecklace({ ...base, stage: undefined, copy: fake })
      if (loan.free[0].original) return { ok: false, message }
      stage?.emit('use', '084')
      break
    }
    case 'levy': {
      loan.equipped.push('089')
      loan.specified = [allocate(loan, '011'), allocate(loan, '023')]
      loan.met = ['lat', 'mot']
      loan.rivalMoves.mot = '12'
      loan.rivals = { lat: [allocate(loan, '010')], mot: [allocate(loan, '020')] }
      message = useObject({ ...context('089'), stage: undefined, city: '12', inSector: true })
      if (loan.specified.length !== 1 || loan.pending.length !== 2) return { ok: false, message }
      break
    }
    case 'curtain': {
      const curtain = allocate(loan, '1025')
      loan.free.push(curtain)
      cast({ ...base, stage: undefined, copy: curtain, target: 'self' })
      message = inspectByRival(loan)
      break
    }
  }
  const trialKey = -70_000 - Number(id)
  if (stage && loan.field.props.length) {
    const artefact = loan.field.props.at(-1)!
    book.field.props = book.field.props.filter(({ key }) => key !== trialKey)
    book.field.props.push({ ...artefact, key: trialKey, name: `${artefact.name} · épreuve` })
  }
  return { ok: true, message }
}
