import type { Scene } from './navigation'
import { sceneDay } from './navigation'
import type { Person, Order } from './tracks'
import { visibleTracks } from './tracks'

// Only accept pairs of disclosed characters, including on links shared across spoiler caps.
export function sharedKey(value: string | null, tracks: Person[]) {
  if (!value || tracks.length < 2) return ''
  if (value === 'all' || value === 'together') return value
  const pair = visibleTracks(value, tracks)
  return pair.length === 2
    ? pair
        .map((p) => p.id)
        .sort()
        .join(',')
    : ''
}

export function viewQuery(view: { tracks: Person[]; shared: string; order: Order }) {
  const compare = view.tracks.map((p) => p.id).join(',')
  const defaultOrder = compare ? 'chronological' : 'story'
  return { compare, shared: view.shared, order: view.order === defaultOrder ? '' : view.order }
}

function distance(scene: Scene, ref: Scene, order: Order) {
  const day = sceneDay(scene.event)
  const same =
    order === 'story'
      ? scene.chapter.number === ref.chapter.number
      : day !== null && day === sceneDay(ref.event)
  const rank = (s: Scene) =>
    order === 'story' ? s.chapter.number * 1000 + s.event.sequence : (s.event.ordinal ?? 0)
  const delta = rank(scene) - rank(ref)
  return [same ? 0 : 1, Math.abs(delta), delta < 0 ? 1 : 0] as const
}

export function nearestScene(items: Scene[], ref: Scene | undefined, order: Order) {
  if (!ref) return items[0]
  const exact = items.find((s) => s.event.id === ref.event.id)
  if (exact) return exact
  return [...items].sort((a, b) => {
    const x = distance(a, ref, order)
    const y = distance(b, ref, order)
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
  })[0]
}

export function adjacentPeriod(items: Scene[], active: Scene, order: Order) {
  const key = (s: Scene) =>
    order === 'story' ? s.chapter.number : (sceneDay(s.event) ?? s.event.occurredAtLabel)
  const position = items.indexOf(active)
  const starts = items.flatMap((s, i) => (!i || key(s) !== key(items[i - 1]!) ? [i] : []))
  const index = starts.filter((start) => start <= position).length - 1
  return { previous: items[starts[index - 1] ?? -1], next: items[starts[index + 1] ?? -1] }
}
