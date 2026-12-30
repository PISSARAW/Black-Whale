import { newLayer, readPlan, type Pin, type Plan } from './atlas'
import { statuses } from './narrative'

export type Track = { id: string; name: string; faction?: string; pins: Pin[]; missing: number }
export function follows(pin: Pin, subject: string) {
  return !subject || subject === 'p:' + pin.character || subject === 'f:' + pin.faction
}
export function evidence(pin: Pin, fr: boolean) {
  if (pin.ship?.certainty === 'PROBABLE') return fr ? 'Position probable' : 'Probable position'
  if (pin.ship?.certainty === 'LAST_KNOWN')
    return fr ? 'Dernière position connue' : 'Last known position'
  return pin.status ? statuses(fr)[pin.status] : fr ? 'Non vérifié' : 'Unverified'
}
export function moment(pin: Pin, chapter: number) {
  return chapter + (pin.ship?.scene ?? 0) / 100 + (pin.ship?.step ?? 0) / 100000
}
export function timestamp(time: number) {
  const scene = Math.floor((time - Math.floor(time)) * 100 + 1e-6)
  return Math.floor(time) + (scene ? ' · ' + scene : '')
}
function refreshed(previous: Pin[], pins: Pin[]) {
  const key = (pin: Pin) => pin.character + '|' + pin.source + '|' + pin.space
  const before = new Map(previous.filter((p) => p.ship).map((p) => [key(p), p]))
  const synced = pins.map((pin) => {
    const old = before.get(key(pin))
    return old
      ? { ...old, ...pin, note: old.note, color: old.color, icon: old.icon, label: old.label }
      : pin
  })
  return [...synced, ...previous.filter((p) => !p.ship)]
}
export function synchronise(plan: Plan, tracks: Track[], subject: { id: string; name: string }) {
  const layers = plan.layers.slice()
  let index = layers.findIndex((l) => l.tracking === subject.id)
  if (index < 0) {
    const first = layers[0]
    index =
      layers.length === 1 &&
      !first.name &&
      !first.pins.length &&
      !first.drawings.length &&
      !first.rule
        ? 0
        : layers.length
    layers[index] = {
      ...newLayer(index),
      name: ('Ship · ' + subject.name).slice(0, 60),
      tracking: subject.id,
      mode: 'manual',
      icon: 'person',
      style: 'status',
    }
  }
  const pins = tracks.flatMap((t) => t.pins.filter((p) => follows(p, subject.id)))
  if (!pins.length) throw Error('subject')
  const layer = layers[index]
  layers[index] = { ...layer, visible: true, pins: refreshed(layer.pins, pins) }
  return { plan: readPlan({ ...plan, layers }), index }
}
