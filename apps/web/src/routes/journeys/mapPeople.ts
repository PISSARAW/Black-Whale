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
  if (actor.pointing) return fr ? 'Désigne la poupée' : 'Points to the doll'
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
