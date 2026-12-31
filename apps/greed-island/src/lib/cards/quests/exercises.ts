import { allocate, createBook, type Book } from '../book'
import { shiso } from '@black-whale/island-kit/geography'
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
  { id, site, now, stage }: { id: string; site: string; now: number; stage?: CardStage },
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
  const exercises: Record<Exercise, () => { ok: boolean; message: string }> = {
    dig: () => {
      const message = use('13221')
      return { ok: true, message }
    },
    throwBall: () => {
      const message = use('13669', 1)
      return { ok: true, message }
    },
    levitate: () => {
      const message = use('080')
      stage?.emit('use', '080', {
        item: { action: message, result: message, motion: 'jewel', phase: 'use' },
      })
      return { ok: true, message }
    },
    fireArrows: () => {
      loan.equipped.push('086')
      const message = use('21132', 1)
      return { ok: true, message }
    },
    depart: () => {
      loan.equipped.push('086')
      // The practice cast consumes a loaned arrow but leaves the expedition on the island.
      const trial = context('086')
      const message = useObject({ ...trial, stage: undefined })
      if (!loan.outside || trial.material.uses !== 1) return { ok: false, message }
      return { ok: true, message }
    },
    drive: () => {
      loan.field.stock.fuel = 1
      const car = context('091', 'Automobile')
      effectsOf('091')[0].run(car)
      const message = effectsOf('091')[1].run(car)
      return { ok: true, message }
    },
    clairvoyance: () => {
      const feed = allocate(loan, '046')
      loan.free.push(feed)
      const trial = context('096', String(feed.key))
      let message = useObject({ ...trial, stage: undefined })
      const spell = loan.pending.find(({ id }) => id === '1015')
      if (!spell) return { ok: false, message }
      loan.pending = []
      loan.free.push(spell)
      loan.met.push('lat')
      loan.rivals.lat = [allocate(loan, '1009')]
      message = cast({ ...base, stage: undefined, copy: spell, target: 'lat' })
      if (loan.free.some(({ key }) => key === spell.key)) return { ok: false, message }
      return { ok: true, message }
    },
    photograph: () => {
      const model = {
        key: -1,
        form: 'stone',
        name: 'Pièce de terrasse',
        size: 0.7,
        point: position,
      }
      loan.field.props.push(model)
      const message = effectsOf('097')[1].run({ ...context('097', '1'), detail: String(model.key) })
      loan.field.props = loan.field.props.filter(({ key }) => key !== model.key)
      return { ok: true, message }
    },
    xray: () => {
      const name =
        id === '008'
          ? 'borne immergée à trois stries'
          : id === '077'
            ? 'marque de l’atelier'
            : 'coffre témoin'
      loan.field.props.push({ key: -1, form: 'stone', name, size: 0.6, point: position })
      const message = effectsOf('021')[0].run({ ...context('021', 'Paroi'), detail: 'Profonde' })
      loan.field.props = []
      stage?.emit('use', '021', {
        item: {
          action: 'Observer à travers la matière',
          result: message,
          motion: 'jewel',
          phase: 'use',
        },
      })
      return { ok: true, message }
    },
    feedDog: () => {
      loan.field.stock.gold = 5
      const message = use('098')
      if (loan.field.stock.silver !== 1000) return { ok: false, message }
      return { ok: true, message }
    },
    checkCounterfeit: () => {
      loan.equipped.push('084')
      const fake = { ...allocate(loan, '030'), original: '1020' }
      loan.free.push(fake)
      const message = dispelWithNecklace({ ...base, stage: undefined, copy: fake })
      if (loan.free[0].original) return { ok: false, message }
      stage?.emit('use', '084')
      return { ok: true, message }
    },
    levy: () => {
      loan.equipped.push('089')
      loan.specified = [allocate(loan, '011'), allocate(loan, '023')]
      loan.met = ['lat', 'mot']
      loan.rivalMoves.mot = '12'
      loan.rivals = { lat: [allocate(loan, '010')], mot: [allocate(loan, '020')] }
      const message = useObject({ ...context('089'), stage: undefined, city: '12', inSector: true })
      if (loan.specified.length !== 1 || loan.pending.length !== 2) return { ok: false, message }
      return { ok: true, message }
    },
    curtain: () => {
      const curtain = allocate(loan, '1025')
      loan.free.push(curtain)
      cast({ ...base, stage: undefined, copy: curtain, target: 'self' })
      const message = inspectByRival(loan)
      return { ok: true, message }
    },
  }
  const { ok, message } = exercises[exercise]()
  if (!ok) return { ok, message }
  const trialKey = -70_000 - Number(id)
  if (stage && loan.field.props.length) {
    const artefact = loan.field.props.at(-1)!
    book.field.props = book.field.props.filter(({ key }) => key !== trialKey)
    book.field.props.push({ ...artefact, key: trialKey, name: `${artefact.name} · épreuve` })
  }
  return { ok: true, message }
}
