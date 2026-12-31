import type { Point } from '@black-whale/island-kit/geography'

export const minute = 60_000
export const hour = minute * 60
export const day = hour * 24
export const year = day * 365

export type Course = {
  key: number
  due: number
  label: string
  event: string
  value?: string
  amount?: number
  delivery?: FieldProp
}
export type FieldProp = {
  key: number
  form: string
  id?: string
  placement?: import('./stage').Placement
  broken?: boolean
  passage?: string
  materialKey?: number
  station?: 'use' | 'wait' | 'return' | 'cure' | 'gather'
  display?: string
  actor?: string
  copyKey?: number
  choice?: { option: number; value: string }
  wild?: boolean
  inscription?: string
  source?: string
  quest?: { id: string; site: string; index: number; option: number }
  motion?: { from: Point; at: number; height: number; duration: number; fall?: boolean }
  link?: [Point, Point]
  name: string
  size: number
  point: Point
  site?: string
}
export type Moment = { date: number; label: string; city?: string }
export type Condition = { name: string; value: string; until?: number }
export type FieldState = {
  offset: number
  wardrobeDay?: number
  fields: Record<string, string>
  stock: Record<string, number>
  conditions: Record<string, Condition>
  jobs: Course[]
  props: FieldProp[]
  moments: Moment[]
  memories: Moment[]
}
export const stockNames: Record<string, string> = {
  water: 'Eau (L)',
  fruit: 'Fruits',
  fish: 'Poissons',
  gold: 'Or (g)',
  silver: 'Argent (g)',
  pearl: 'Perles',
  fuel: 'Carburant (L)',
  food: 'Repas',
  earth: 'Terre',
  photos: 'Photographies',
  blocks: 'Matériaux de construction',
  catch: 'Captures',
  meals: 'Compléments nutritifs',
  chance: 'Chance mise en réserve',
  letters: 'Courrier',
  points: 'Points de jeu',
}

export function startField(): FieldState {
  return {
    offset: 0,
    wardrobeDay: Math.floor(Date.now() / day),
    fields: { age: '20', weight: '60', height: '165', hair: '0', mood: 'Calme' },
    stock: {},
    conditions: {},
    jobs: [],
    props: [],
    moments: [],
    memories: [],
  }
}

export function gameTime(state: FieldState, now: number) {
  return now + state.offset
}

export function activeCondition(state: FieldState, name: string, time: number) {
  const condition = state.conditions[name]
  return condition && (!condition.until || condition.until > time) ? condition : undefined
}

export function resource(state: FieldState, key: string, delta: number) {
  const total = (state.stock[key] ?? 0) + delta
  if (total < 0) return false
  state.stock[key] = total
  return true
}

export function moment(state: FieldState, entry: Moment, keep: boolean) {
  state.moments = [...state.moments.slice(-149), entry]
  if (keep) state.memories = [...state.memories.slice(-299), entry]
}

export function restoreField(input: unknown): FieldState {
  const empty = startField()
  if (!input || typeof input !== 'object') return empty
  const saved = input as Partial<FieldState>
  const offset = Number.isSafeInteger(saved.offset) && saved.offset! >= 0 ? saved.offset! : 0
  const currentDay = Math.floor((Date.now() + offset) / day)
  return {
    offset,
    wardrobeDay:
      typeof saved.wardrobeDay === 'number' && Number.isSafeInteger(saved.wardrobeDay)
        ? saved.wardrobeDay
        : currentDay,
    fields: { ...empty.fields, ...plainValues(saved.fields, 'string') },
    stock: plainValues(saved.stock, 'number') as FieldState['stock'],
    conditions: validConditions(saved.conditions),
    jobs: safeList(
      saved.jobs,
      (job) =>
        typeof job.label === 'string' &&
        typeof job.event === 'string' &&
        Number.isFinite(job.due) &&
        (!job.delivery || validProp(job.delivery)),
    ),
    props: safeList(saved.props, validProp),
    moments: safeList(saved.moments, validMoment),
    memories: safeList(saved.memories, validMoment),
  }
}

function validProp(prop: FieldProp) {
  return (
    typeof prop.form === 'string' &&
    typeof prop.name === 'string' &&
    Number.isFinite(prop.size) &&
    prop.size > 0 &&
    Number.isFinite(prop.point?.x) &&
    Number.isFinite(prop.point?.y)
  )
}

function plainValues(input: unknown, type: 'string' | 'number') {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {}
  return Object.fromEntries(
    Object.entries(input)
      .filter(([, value]) => typeof value === type)
      .slice(0, 800),
  )
}

function safeList<T extends object>(input: T[] | undefined, valid: (row: T) => boolean) {
  return Array.isArray(input)
    ? input.filter((row) => row && typeof row === 'object' && valid(row)).slice(-300)
    : []
}

function validMoment(item: Moment) {
  return typeof item.label === 'string' && Number.isFinite(item.date)
}

function validConditions(input: FieldState['conditions'] | undefined) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {}
  return Object.fromEntries(
    Object.entries(input)
      .filter(([, row]) => typeof row?.name === 'string' && typeof row.value === 'string')
      .slice(0, 120),
  )
}

export function remainingTime(ms: number) {
  const values = [
    [year, 'an(s)'],
    [day, 'j'],
    [hour, 'h'],
    [minute, 'min'],
  ] as const
  const remaining = Math.max(0, ms)
  const unit = values.find(([duration]) => remaining >= duration)
  return unit ? `${Math.ceil(remaining / unit[0])} ${unit[1]}` : `${Math.ceil(remaining / 1000)} s`
}
