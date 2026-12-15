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
export const colors = ['#ffd064', '#77e4db', '#ff8186', '#c4a4ff'] as const
export type Pin = { deck: Deck; x: number; y: number; label: string; note: string; color: number }
export type Plan = { name: string; chapter: number; pins: Pin[]; route: boolean }
export const storageKey = 'black-whale.my-maps.v1'
export const maxPins = 40
export const maxPlans = 30
export function isDeck(value: unknown): value is Deck {
  return decks.some((d) => d === value)
}
export function deckName(deck: Deck) {
  const suffix = deck.slice(5).replace('-', '').toUpperCase()
  return suffix.length === 1 && deck !== 'tier-2' ? suffix + 'A' : suffix
}
function bounded(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max
}
function field(value: unknown, max: number) {
  if (typeof value !== 'string' || value.length > max) throw Error('field')
  return value.trim()
}
function pin(value: Pin): Pin {
  const { deck, x, y, color } = value
  if (!isDeck(deck) || !bounded(x, 1000) || !bounded(y, 600) || !bounded(color, colors.length - 1))
    throw Error('point')
  return { deck, x, y, color, label: field(value.label, 60), note: field(value.note, 240) }
}
function plan(value: Plan): Plan {
  const { chapter, route, pins } = value
  if (
    !bounded(chapter, 99999) ||
    typeof route !== 'boolean' ||
    !Array.isArray(pins) ||
    pins.length > maxPins
  )
    throw Error('plan')
  return { name: field(value.name, 64), chapter, route, pins: pins.map(pin) }
}
export function library(raw: string | null): Plan[] {
  const list = JSON.parse(raw ?? '[]')
  if (!Array.isArray(list) || list.length > maxPlans) throw Error('library')
  return list.map(plan)
}
export function encode(value: Plan) {
  const bytes = new TextEncoder().encode(JSON.stringify(plan(value)))
  return (
    '#map1=' +
    btoa(String.fromCharCode(...bytes))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '')
  )
}
export function decode(hash: string): Plan | null {
  if (hash.length > 100000 || !/^#map1=[A-Za-z0-9_-]+$/.test(hash)) return null
  try {
    const raw = atob(hash.slice(6).replaceAll('-', '+').replaceAll('_', '/'))
    const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0))
    return plan(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)))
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
export function swap(pins: Pin[], index: number, delta: number) {
  const next = index + delta
  if (!pins[index] || !pins[next]) return pins
  const copy = pins.slice()
  copy[index] = pins[next]
  copy[next] = pins[index]
  return copy
}
