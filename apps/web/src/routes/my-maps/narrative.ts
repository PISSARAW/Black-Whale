import { conditionalColor } from './properties'
import { colors, categories, type Drawing, type Layer, type Pin, type Plan } from './atlas'
import type { MangaIconName } from '$lib/components/icons/mangaIcons'

import type { Track } from './investigation'
export type Story = {
  tracks?: Track[]
  fullAtlas?: boolean
  characters: { id: string; name: string; chapter: number }[]
  factions: { id: string; name: string }[]
  events: { id: string; name: string; chapter: number }[]
  cap: number
  first: number
}
export type Filters = { character: string; faction: string; chapter: number; status: string }
export function emptyFilters(): Filters {
  return { character: '', faction: '', chapter: 0, status: '' }
}
export function statuses(fr: boolean) {
  return fr
    ? { confirmed: 'Confirmé', deduction: 'Déduction', theory: 'Théorie' }
    : { confirmed: 'Confirmed', deduction: 'Deduction', theory: 'Theory' }
}
export function emblem(id: string): MangaIconName {
  if (id.startsWith('prince-') || id === 'kakin-royal-family') return 'crown'
  if (id === 'phantom-troupe') return 'spider'
  if (id === 'hunter-association' || id === 'zodiacs') return 'hunter'
  if (id === 'kakin-royal-army' || id === 'justice-bureau') return 'shield'
  return 'factions'
}
export function markerColor(layer: Layer, p: Pin) {
  if (layer.rule) return conditionalColor(layer, p, colors.length) ?? p.color
  if (layer.style === 'status' && p.status) return [1, 0, 3][categories.indexOf(p.status)]
  if (layer.style === 'faction' && p.faction)
    return [...p.faction].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % colors.length, 0)
  return p.color
}
function eventDate(pin: Pin) {
  return pin.storyChapter ?? pin.chapter ?? 0
}
export function accepts(pin: Pin, f: Filters, chapter = eventDate(pin)) {
  return (
    (!f.character || pin.character === f.character) &&
    (!f.faction || pin.faction === f.faction) &&
    (!f.chapter || chapter === f.chapter) &&
    (!f.status || pin.status === f.status)
  )
}
function known(entries: { id: string }[], id?: string) {
  return !id || entries.some((entry) => entry.id === id)
}
export function permitted(pin: Pin, catalog: Story) {
  if (pin.ship && catalog.fullAtlas === false) return false
  if (Math.max(pin.chapter ?? 0, pin.storyChapter ?? 0) > catalog.cap) return false
  return (
    known(catalog.characters, pin.character) &&
    known(catalog.events, pin.event) &&
    known(catalog.factions, pin.faction)
  )
}
// Remove restricted entries before any rendering, search, preview, export or
// re-sharing. A missing waypoint must never create an invented shortcut.
export function project(plan: Plan, catalog: Story): Plan {
  if (plan.chapter > catalog.cap) return { ...plan, name: '', layers: [] }
  let changed = false
  const layers = plan.layers.map((layer) => {
    const pins = layer.pins.filter((p) => permitted(p, catalog))
    const drawings = layer.drawings.filter((a) => (a.chapter ?? 0) <= catalog.cap)
    const conceal = !!layer.tracking && catalog.fullAtlas === false
    if (!conceal && pins.length === layer.pins.length && drawings.length === layer.drawings.length)
      return layer
    changed = true
    return {
      ...layer,
      ...(conceal && { tracking: undefined, name: '' }),
      pins,
      drawings,
      mode: pins.length === layer.pins.length ? layer.mode : ('manual' as const),
    }
  })
  return changed ? { ...plan, layers } : plan
}
export function measurement(art: Drawing, fr: boolean) {
  const pts = art.points
  let length = 0,
    area = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length]
    if (i < pts.length - 1 || art.kind === 'zone') length += Math.hypot(b.x - a.x, b.y - a.y) * 0.35
    area += a.x * b.y - b.x * a.y
  }
  const number = new Intl.NumberFormat(fr ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 1 })
  const distance = number.format(length) + ' m'
  return art.kind === 'zone'
    ? (fr ? 'Périmètre ' : 'Perimeter ') +
        distance +
        ' · ' +
        number.format((Math.abs(area) * 0.35 ** 2) / 2) +
        ' m²'
    : distance
}
