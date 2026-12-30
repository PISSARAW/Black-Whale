import type { Stage } from './journeyReader'
import { marker } from './chart'

type Spot = { stage: Stage; deck: boolean; id: string }
function position(s: Spot) {
  if (s.stage.masked) return
  const p = s.stage.cast.people.find((a) => a.characterId === s.id)
  if (!p) return
  const { layer, at } = marker(s.stage, s.deck)
  return { frame: layer.drawing.id, at: s.deck ? at : p.at }
}

// A dashed segment only connects recorded appearances within a shared plan.
// Never project a cabin's local coordinates onto an unrelated room or deck.
export function trail(history: Stage[], id: string, deck: boolean) {
  const stops: { x: number; y: number }[] = []
  let frame = ''
  for (const stage of history) {
    const spot = position({ stage, deck, id })
    if (!spot || frame !== spot.frame) stops.length = 0
    if (!spot) continue
    frame = spot.frame
    const [x, y] = spot.at
    const last = stops.at(-1)
    if (!last || last.x !== x || last.y !== y) stops.push({ x, y })
  }
  return stops
}

type Actor = Stage['cast']['people'][number]
export function part(actor: Actor, stage: Stage, fr: boolean) {
  if (actor.raised) return fr ? 'A levé la main' : 'Raised a hand'
  if (actor.pointing) return fr ? 'Montre un point de la salle' : 'Points across the room'
  if (actor.characterId === 'without-you') return fr ? 'Apparence de Kacho' : 'Takes Kacho’s form'
  return role(actor, stage, fr)
}
function role(actor: Actor, stage: Stage, fr: boolean) {
  if (actor.characterId === 'kurapika' && stage.cast.people.length > 10)
    return fr ? 'Professeur de Nen' : 'Nen instructor'
  if (stage.cast.people.length > 10)
    return fr ? 'Délégation au cours de Nen' : 'Nen class delegation'
  return stage.note.personal[actor.characterId] ?? stage.note.base
}

export function visibleCast(stage: Stage, observer?: string) {
  if (stage.masked) return []
  return stage.cast.people.filter((p) => !p.witness || !observer || p.witness === observer)
}

// A missing actor may be elsewhere in the same scene. Never borrow the lens
// position or project a room's local coordinates onto its parent deck.
export function offscreen(history: Stage[], id: string, fr: boolean) {
  const scene = history.at(-1)
  if (!scene || scene.masked || visibleCast(scene, id).some((p) => p.characterId === id)) return
  const location = scene.note.offstage[id]
  if (location) return (fr ? 'Hors champ · ' : 'Off screen · ') + location
  const last = lastPosition(history, id)
  if (last) return (fr ? 'Dernier repère connu · ' : 'Last known location · ') + last
  return fr ? 'Position non précisée' : 'Position unknown'
}

function lastPosition(history: Stage[], id: string) {
  for (let i = history.length - 2; i >= 0; i--) {
    const earlier = history[i]
    if (earlier.masked) break
    if (visibleCast(earlier, id).some((p) => p.characterId === id)) return earlier.chart.room.label
  }
}
