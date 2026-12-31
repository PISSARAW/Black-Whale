import { cardPage, count, owned, type Book, type Copy, type Material } from '../book'
import { cardsByNumber, titleOf } from '../catalogue'
import {
  cityFor,
  faithStopsSpell,
  isImposed,
  playerOptions,
  type SpellContext,
} from '../spellContext'
import { distance } from '../../terrain'
import type { Point } from '@black-whale/island-kit/geography'
import type { Placement } from './stage'
import { sectorEntry } from '../../sectorAtlas'
import { worldSites } from '@black-whale/island-kit/worldPassages'
import { participantPosition } from './worldActors'

export type SpellForm =
  | 'freePages'
  | 'fixedPages'
  | 'allPages'
  | 'fullScan'
  | 'analysis'
  | 'counts'
  | 'watch'
  | 'block'
  | 'reflect'
  | 'gate'
  | 'veil'
  | 'water'
  | 'fortress'
  | 'flight'
  | 'groupFlight'
  | 'transfer'
  | 'theft'
  | 'levy'
  | 'stone'
  | 'shot'
  | 'break'
  | 'morph'
  | 'fake'
  | 'copy'
  | 'lottery'
  | 'corrupt'
  | 'undo'
  | 'purify'
  | 'recycle'
  | 'track'
  | 'guide'
  | 'contact'
  | 'spent'

export const spellForms: Record<string, SpellForm> = {
  '1001': 'freePages',
  '1002': 'fixedPages',
  '1003': 'block',
  '1004': 'reflect',
  '1005': 'flight',
  '1006': 'theft',
  '1007': 'theft',
  '1008': 'transfer',
  '1009': 'flight',
  '1010': 'morph',
  '1011': 'copy',
  '1012': 'flight',
  '1013': 'flight',
  '1014': 'flight',
  '1015': 'allPages',
  '1016': 'flight',
  '1017': 'flight',
  '1018': 'levy',
  '1019': 'gate',
  '1020': 'fake',
  '1021': 'theft',
  '1022': 'corrupt',
  '1023': 'break',
  '1024': 'undo',
  '1025': 'veil',
  '1026': 'water',
  '1027': 'track',
  '1028': 'stone',
  '1029': 'shot',
  '1030': 'guide',
  '1031': 'analysis',
  '1032': 'lottery',
  '1033': 'watch',
  '1034': 'purify',
  '1035': 'fortress',
  '1036': 'fullScan',
  '1037': 'recycle',
  '1038': 'counts',
  '1039': 'groupFlight',
  '1040': 'contact',
}

type CardState = Copy & { owner: string; material?: Material }
export type SpellChange = {
  before: string
  after?: string
  from: string
  to?: string
  forged?: boolean
  returnsAsObject?: boolean
}

export type SpellPresentation = {
  form: SpellForm
  name: string
  target?: Placement
  destination?: Point
  castersFly: boolean
  people: { id: string; position: Placement }[]
  changes: SpellChange[]
  lines?: string[]
  site?: string
  page?: number
  charges?: number
  incoming?: boolean
  exits?: boolean
  roll?: 'star' | 'skull'
  model?: { id: string; placement?: Placement }
}

function copiesAt(book: Book) {
  const values = new Map<number, CardState>()
  const put = (copy: Copy, owner: string, material?: Material) =>
    values.set(copy.key, { ...copy, owner, material: material && { ...material } })
  owned(book).forEach((copy) => put(copy, 'self'))
  book.pending.forEach((copy) => put(copy, 'self'))
  book.material.forEach((copy) => put(copy, 'material', copy))
  Object.entries(book.rivals).forEach(([rival, list]) => list.forEach((copy) => put(copy, rival)))
  return values
}

function positionsAt(book: Book, context: SpellContext) {
  if (context.stage?.locate().sector) return []
  const ids = new Set([...Object.keys(book.rivals), ...book.met])
  return [...ids].flatMap((id) => {
    const point = participantPosition(book, id)
    return point && distance(point, context.position) <= 23 ? [{ id, position: { point } }] : []
  })
}

function sameCard(before: CardState, after: CardState | undefined) {
  return (
    after &&
    after.owner === before.owner &&
    after.id === before.id &&
    after.original === before.original
  )
}

function describeChange(before: CardState, after: CardState | undefined): SpellChange {
  return {
    before: before.id,
    after: after?.id,
    from: before.owner,
    to: after?.owner,
    forged: after?.original === '1020',
    returnsAsObject: after?.owner === 'material',
  }
}

function cardChanges(previous: Map<number, CardState>, book: Book, spell: Copy) {
  const next = copiesAt(book)
  const changes: SpellChange[] = []
  for (const [key, before] of previous) {
    const after = next.get(key)
    if (key === spell.key && !after) continue
    if (sameCard(before, after)) continue
    changes.push(describeChange(before, after))
  }
  for (const [key, after] of next) {
    if (!previous.has(key))
      changes.push({ before: after.id, after: after.id, from: '', to: after.owner })
  }
  return changes
}

function inventoryLines({ book, target, copy }: SpellContext) {
  const pool = book.rivals[target] ?? []
  const lines = (imposed: boolean) =>
    pool.filter((entry) => isImposed(entry) === imposed).map(({ id }) => `${id} · ${titleOf(id)}`)
  const fixed = ['Poches imposées', ...(lines(true).length ? lines(true) : ['Vides'])]
  const free = ['Poches libres', ...(lines(false).length ? lines(false) : ['Vides'])]
  if (copy.id === '1001') return free
  if (copy.id === '1015') return [...fixed, ...free]
  return fixed
}

function countLines({ book, target }: Pick<SpellContext, 'book' | 'target'>) {
  const owners = Object.values(book.rivals).filter((copies) =>
    copies.some(({ id }) => id === target),
  ).length
  const player = Number(owned(book).some(({ id }) => id === target))
  return [
    `${target} · ${titleOf(target)}`,
    `${count(book, target)} exemplaire(s) en carte`,
    `${owners + player} détenteur(s)`,
  ]
}

function fortressLines({ book, target }: SpellContext) {
  const page = Number(target)
  const protectedCards = book.specified.filter(
    ({ key, id }) => cardPage(id) === page && book.protectedKeys.includes(key),
  )
  return [`Page imposée ${page}`, ...protectedCards.map(({ id }) => `${id} · ${titleOf(id)}`)]
}

const bookDisplays: Partial<Record<SpellForm, (context: SpellContext) => string[]>> = {
  freePages: inventoryLines,
  fixedPages: inventoryLines,
  allPages: inventoryLines,
  watch: inventoryLines,
  counts: countLines,
  analysis: ({ target }) => [
    `${target} · ${titleOf(target)}`,
    cardsByNumber.get(target)?.effect ?? '',
  ],
  fortress: fortressLines,
  fullScan: ({ book }) => [
    'Analyse et registre · 001–099',
    ...book.specified.slice(0, 9).map(({ id }) => `${id} · ${count(book, id)} exemplaire(s)`),
  ],
  contact: ({ target }) => [`Liaison ouverte · ${target}`, '180 secondes'],
  water: ({ book }) => [`${book.guards.holy} protections restantes`],
}

const needsChange = new Set<SpellForm>([
  'transfer',
  'theft',
  'levy',
  'stone',
  'shot',
  'break',
  'morph',
  'fake',
  'copy',
  'lottery',
  'corrupt',
  'undo',
  'purify',
  'recycle',
])

type Journey = { destination?: Point; site?: string; castersFly: boolean; exits: boolean }
type SpellSnapshot = {
  profile: SpellForm
  previous: Map<number, CardState>
  from: Placement
  targetId: string
  targetCity?: string
  people: SpellPresentation['people']
  roll?: Book['luck']
}

function chooseForm(form: SpellForm, changes: SpellChange[], moved: boolean) {
  if ((form === 'flight' || form === 'groupFlight') && !moved) return 'spent'
  if (needsChange.has(form) && !changes.length) return 'spent'
  return form
}

function snapshot(context: SpellContext, profile: SpellForm, from: Placement): SpellSnapshot {
  const { book } = context
  const nearby = positionsAt(book, context)
  const followers = new Set(playerOptions(context, true).map(({ id }) => id))
  const targetId = profile === 'reflect' ? (book.hex?.rival ?? context.target) : context.target
  return {
    profile,
    from,
    targetId,
    targetCity: cityFor(book, targetId)?.id,
    previous: copiesAt(book),
    roll: book.luck,
    people: profile === 'groupFlight' ? nearby.filter(({ id }) => followers.has(id)) : nearby,
  }
}

function executeInScene(context: SpellContext, execute: (context: SpellContext) => string) {
  const journey: Journey = { castersFly: false, exits: false }
  const message = execute({
    ...context,
    travel(point) {
      journey.destination = { ...point }
      journey.castersFly = true
      context.travel(point)
    },
    leave() {
      journey.castersFly = journey.exits = true
      context.leave()
    },
    showSite(id) {
      journey.site = id
      context.showSite(id)
    },
  })
  return { message, journey }
}

function describeMaterial(context: SpellContext, before: SpellSnapshot) {
  const material = before.previous.get(Number(context.target))?.material
  const delta = cardChanges(before.previous, context.book, context.copy)
  if (!material || before.profile !== 'recycle') return { changes: delta, material }
  const changes = delta
    .filter((change) => change.from !== 'material')
    .map((change) => ({ ...change, before: material.id }))
  return { changes, material }
}

function destinationAt(
  book: Book,
  previous: SpellSnapshot,
  { journey, moved }: { journey: Journey; moved: boolean },
) {
  if (journey.destination) return journey.destination
  if (journey.site) return worldSites.get(journey.site)
  if (moved) return participantPosition(book, previous.targetId)
}

function movementFor(context: SpellContext, before: SpellSnapshot, journey: Journey) {
  const { targetId, people, targetCity } = before
  const moved = cityFor(context.book, targetId)?.id !== targetCity
  return {
    moved: moved || journey.castersFly,
    target: people.find(({ id }) => id === targetId)?.position,
    destination: destinationAt(context.book, before, { journey, moved }),
  }
}

function describeSpell(
  context: SpellContext,
  before: SpellSnapshot,
  journey: Journey,
): SpellPresentation {
  const { book, copy } = context
  const { site } = journey
  const { changes, material } = describeMaterial(context, before)
  const { target, destination, moved } = movementFor(context, before, journey)
  const avoided = faithStopsSpell(book, copy.id)
  const form = avoided ? 'block' : chooseForm(before.profile, changes, moved)
  return {
    ...journey,
    form,
    name: titleOf(copy.id),
    target,
    destination,
    people: before.people,
    changes,
    lines: form === 'guide' ? guideLines(context.target, site) : bookDisplays[form]?.(context),
    page: form === 'fortress' ? Number(context.target) : undefined,
    charges: form === 'water' ? book.guards.holy : undefined,
    roll: ['lottery', 'levy'].includes(form) ? before.roll : undefined,
    model: material && { id: material.id, placement: material.placement },
  }
}

export function presentSpell(
  context: SpellContext,
  execute: (context: SpellContext) => string,
  equipment = false,
) {
  const { book, copy, stage } = context
  const profile = spellForms[copy.id]
  if (!stage || !profile) return execute(context)
  const before = snapshot(context, profile, stage.locate())
  const { journey, message } = executeInScene(context, execute)
  const remains = book.free.some(({ key, id }) => key === copy.key && id === copy.id)
  if (remains && !equipment) return message
  if (journey.site) book.field.fields['repère-sort'] = journey.site
  stage.emit('spell', copy.id, {
    from: before.from,
    spell: describeSpell(context, before, journey),
    variant: before.targetId,
  })
  return message
}

function guideLines(target: string, site?: string) {
  return [
    `${target} · ${titleOf(target)}`,
    sectorEntry(site ?? null)?.name ?? 'Emplacement non repéré',
  ]
}

export function inspectWithEye(context: Pick<SpellContext, 'book' | 'stage'>, id: string) {
  const { book, stage } = context
  const card = cardsByNumber.get(id)
  if (book.outside || !book.guards.eye || card?.category !== 'specified' || id === '000') return
  const spell: SpellPresentation = {
    form: 'fullScan',
    name: titleOf('1036'),
    castersFly: false,
    people: [],
    changes: [],
    lines: [`${id} · ${card.name}`, card.effect, ...countLines({ book, target: id }).slice(1)],
  }
  stage?.emit('spell', '1036', { spell })
  return spell.lines?.join(' · ')
}

export type RivalScene = Pick<SpellContext, 'book' | 'stage' | 'position'>

function counterForm(
  book: Book,
  id: string,
  before: { curtain: boolean; holy: number },
): SpellForm | undefined {
  if (book.guards.holy < before.holy) return 'water'
  if (before.curtain && !book.guards.curtain) return 'veil'
  if (book.equipped.includes('087') && id === '1013') return 'block'
  if (book.equipped.includes('084') && ['1006', '1007', '1022'].includes(id)) return 'reflect'
  if (book.equipped.includes('095') && ['1002', '1007'].includes(id)) return 'veil'
}

type RivalAttack = { id: string; rival: string }

function rivalTarget(scene: RivalScene, from: Placement, rival: string) {
  const point = participantPosition(scene.book, rival)
  return point && !from.sector && distance(point, scene.position) < 23 ? { point } : undefined
}

function describeRival(
  book: Book,
  attack: RivalAttack,
  outcome: {
    counter?: SpellForm
    incoming: boolean
    target?: Placement
    changes: SpellChange[]
    result: string
  },
): SpellPresentation {
  const { counter, incoming, target, result, changes } = outcome
  const { id, rival } = attack
  const profile = spellForms[id] ?? 'spent'
  const form = counter ?? (incoming ? 'track' : chooseForm(profile, changes, false))
  return {
    form,
    name: titleOf(id),
    target,
    castersFly: false,
    incoming,
    changes,
    people: target ? [{ id: rival, position: target }] : [],
    charges: form === 'water' ? book.guards.holy : undefined,
    lines: counter
      ? [result]
      : id === '1002'
        ? ['Poches imposées sous observation', `${book.specified.length} carte(s)`]
        : undefined,
  }
}

export function presentRival(scene: RivalScene, attack: RivalAttack, execute: () => string) {
  const { book, stage } = scene
  if (!stage) return execute()
  const { id, rival } = attack
  const from = stage.locate()
  const guards = { curtain: book.guards.curtain, holy: book.guards.holy }
  const old = copiesAt(book)
  const previous = book.hex
  const result = execute()
  if (!result) return result
  const changes = cardChanges(old, book, { id, key: -1 })
  const counter = counterForm(book, id, guards)
  const incoming =
    !counter && Boolean(book.hex && book.hex !== previous && book.hex.due > Date.now())
  const target = rivalTarget(scene, from, rival)
  const spell = describeRival(book, attack, { counter, incoming, target, changes, result })
  stage.emit('spell', id, { from, variant: rival, spell })
  return result
}
