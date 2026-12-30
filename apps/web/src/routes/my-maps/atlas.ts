import { validateData, type Formats, type Rule } from './properties'
import { extras, readLayout, type Extras, type Background } from './details'
export const categories = ['confirmed', 'deduction', 'theory'] as const
export type Category = (typeof categories)[number]
import type { Point } from './camera'

export const decks = [
  'tier-1',
  'tier-1-b',
  'tier-1-c',
  'tier-2',
  'tier-3',
  'tier-3-b',
  'tier-3-c',
  'tier-4',
  'tier-4-b',
  'tier-5',
  'tier-5-b',
] as const
export type Deck = (typeof decks)[number]
export const colors = [
  '#ffd064',
  '#77e4db',
  '#ff8186',
  '#c4a4ff',
  '#85baff',
  '#a8df83',
  '#ffa668',
] as const
export const symbols = ['number', 'person', 'star', 'flag', 'danger', 'eye', 'key'] as const
export type SymbolName = (typeof symbols)[number]
export type Position = Point & { deck: Deck }
export type Pin = Position &
  Extras & {
    label: string
    note: string
    color: number
    icon: SymbolName
    space?: string
    character?: string
    faction?: string
    event?: string
    chapter?: number
    status?: Category
    source?: string
  }
export const shapes = ['line', 'arrow', 'zone'] as const
export type Shape = (typeof shapes)[number]
export type Drawing = {
  chapter?: number
  kind: Shape
  deck: Deck
  points: Point[]
  label: string
  color: number
}
export type Tool = 'select' | 'pin' | Shape
export type Layer = {
  tracking?: string
  name: string
  visible: boolean
  color: number
  icon: SymbolName
  rule?: Rule
  style?: 'status' | 'faction'
  mode: 'direct' | 'ship' | 'manual'
  pins: Pin[]
  drawings: Drawing[]
}
export type Plan = {
  formats?: Formats
  background?: Background
  columns?: string[]
  name: string
  chapter: number
  layers: Layer[]
  modified?: number
}
export const storageKey = 'black-whale.my-maps.v1'
export const maxPins = 250
export const maxPlans = 30
export const maxLayers = 10
export const maxDrawings = 80
export const maxVertices = 64
export const maxFileSize = 2_000_000
export function newLayer(index = 0): Layer {
  return {
    name: '',
    visible: true,
    color: index % colors.length,
    icon: 'number',
    mode: 'direct',
    pins: [],
    drawings: [],
  }
}
export function isDeck(value: unknown): value is Deck {
  return decks.some((d) => d === value)
}
export function deckName(deck: Deck) {
  const suffix = deck.slice(5).replace('-', '').toUpperCase()
  return suffix.length === 1 && deck !== 'tier-2' ? suffix + 'A' : suffix
}
export function layerName(layer: Layer, index: number, fr: boolean) {
  return layer.name.trim() || (fr ? 'Calque ' : 'Layer ') + (index + 1)
}
export function firstDeck(layer: Layer) {
  return layer.pins[0]?.deck ?? layer.drawings[0]?.deck
}
export function initialLayer(plan: Plan) {
  const index = plan.layers.findIndex((l) => l.visible && firstDeck(l))
  return index < 0
    ? Math.max(
        0,
        plan.layers.findIndex((l) => l.visible),
      )
    : index
}
function bounded(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max
}
function field(value: unknown, max: number) {
  if (typeof value !== 'string' || value.length > max) throw Error('field')
  return value.trim()
}
function list<T>(values: T[], max: number, min = 0) {
  if (!Array.isArray(values) || values.length < min || values.length > max) throw Error('list')
  return values
}
function point({ x, y }: Point) {
  if (!bounded(x, 1000) || !bounded(y, 600)) throw Error('point')
  return { x, y }
}
function style({ color, icon }: Pick<Pin, 'color' | 'icon'>) {
  if (!bounded(color, colors.length - 1) || !symbols.includes(icon)) throw Error('style')
  return { color, icon }
}
function threshold(value: { chapter?: number }) {
  if (value.chapter === undefined) return {}
  if (!bounded(value.chapter, 99999)) throw Error('chapter')
  return { chapter: value.chapter }
}
function storyFields(value: Pin) {
  const { status } = value
  if (status !== undefined && !categories.includes(status)) throw Error('status')
  const result: Partial<Pin> = { ...threshold(value), ...(status && { status }) }
  for (const key of ['character', 'event', 'faction', 'source'] as const) {
    const text = value[key]
    if (text !== undefined) result[key] = field(text, 200)
  }
  return result
}
function pin(value: Pin): Pin {
  const { deck, space } = value
  if (!isDeck(deck)) throw Error('deck')
  return {
    deck,
    ...point(value),
    ...storyFields(value),
    ...extras(value),
    ...style(value),
    label: field(value.label, 60),
    note: field(value.note, 240),
    ...(space !== undefined && { space: field(space, 160) }),
  }
}
export function minimum(kind: Shape) {
  return kind === 'zone' ? 3 : 2
}
function drawing(value: Drawing): Drawing {
  const { kind, deck, color } = value
  if (!shapes.includes(kind) || !isDeck(deck) || !bounded(color, colors.length - 1))
    throw Error('drawing')
  return {
    kind,
    ...threshold(value),
    deck,
    color,
    label: field(value.label, 60),
    points: list(value.points, maxVertices, minimum(kind)).map(point),
  }
}
function layer(value: Layer): Layer {
  const { visible, mode } = value
  if (typeof visible !== 'boolean' || !['direct', 'ship', 'manual'].includes(mode))
    throw Error('layer')
  return {
    name: field(value.name, 60),
    ...(value.tracking !== undefined && { tracking: field(value.tracking, 180) }),
    visible,
    mode,
    ...style(value),
    ...((value.style === 'status' || value.style === 'faction') && { style: value.style }),
    pins: list(value.pins, maxPins).map(pin),
    drawings: list(value.drawings, maxDrawings).map(drawing),
  }
}

// A v1 document was a single numbered itinerary. Migrate at the boundary, so
// old links, files and local libraries use the same editor and validation.
export function readPlan(value: Plan & { route?: boolean; pins?: Pin[] }): Plan {
  const { chapter, modified } = value
  if (!bounded(chapter, 99999)) throw Error('chapter')
  const name = field(value.name, 64)
  if (value.layers === undefined) {
    if (typeof value.route !== 'boolean' || !value.pins) throw Error('plan')
    const pins = list(value.pins, maxPins).map((p) => pin({ ...p, icon: 'number' }))
    return {
      name,
      chapter,
      layers: [{ ...newLayer(), mode: value.route ? 'direct' : 'manual', pins }],
    }
  }
  if (modified !== undefined && !bounded(modified, 8640000000000000)) throw Error('date')
  return validateData(
    {
      name,
      chapter,
      ...readLayout(value),
      layers: list(value.layers, maxLayers, 1).map(layer),
      ...(modified !== undefined && { modified }),
    },
    value,
    colors.length,
  )
}
export function library(raw: string | null): Plan[] {
  return list<Plan>(JSON.parse(raw ?? '[]'), maxPlans).map(readPlan)
}
export function encode(value: Plan) {
  const bytes = new TextEncoder().encode(JSON.stringify(readPlan(value)))
  let binary = ''
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return '#map2=' + btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}
export function decode(hash: string): Plan | null {
  if (hash.length > maxFileSize || !/^#map[12]=[A-Za-z0-9_-]+$/.test(hash)) return null
  try {
    const raw = atob(hash.slice(6).replaceAll('-', '+').replaceAll('_', '/'))
    const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0))
    return readPlan(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)))
  } catch {
    return null
  }
}
export function segments(pins: Pin[], deck: Deck) {
  return pins.flatMap((p, i) => {
    const next = pins[i + 1]
    return p.deck === deck && next?.deck === deck ? [{ p, next, i }] : []
  })
}
export function swap<T>(items: T[], index: number, delta: number) {
  const next = index + delta
  if (!items[index] || !items[next]) return items
  const copy = items.slice()
  copy[index] = items[next]
  copy[next] = items[index]
  return copy
}
