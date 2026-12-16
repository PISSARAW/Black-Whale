import type { GumLink } from '../bungeeTypes'
import { gumLinkVisible, gumNetwork } from '../bungeeNetwork'
import { arenaObjects } from '../arenaActions'
import type { FightState, FightSide } from '../types'
import type { FightSoundEvent } from './events'

/** Sound follows observed transitions. Changing sight alone cannot announce a hidden link. */
export function linkSounds(before: FightState, after: FightState, viewer: FightSide) {
  const events: FightSoundEvent[] = []
  if (!before.gumNetwork && !after.gumNetwork && !before.bungeeGum && !after.bungeeGum)
    return events
  const old = gumNetwork(before).links
  const current = gumNetwork(after).links
  const sounds = [
    ...tension(old, current, { state: after, viewer }),
    ...releases(old, current, { state: before, viewer }),
  ]
  // Simultaneous links share a cue per seat so mass releases cannot drown out contact.
  return sounds.filter(
    (sound, i) => sounds.findIndex((e) => e.side === sound.side && e.kind === sound.kind) === i,
  )
}
interface Observation {
  state: FightState
  viewer: FightSide
}
function tension(old: GumLink[], current: GumLink[], { state: after, viewer }: Observation) {
  const events: FightSoundEvent[] = []
  for (const link of current) {
    if (!gumLinkVisible(after, link, viewer)) continue
    const previous = old.find((l) => l.id === link.id && l.owner === link.owner)
    if (previous?.motion === link.motion) continue
    if (previous && link.motion === 'idle') continue
    const side = link.owner
    events.push({
      kind: link.motion === 'idle' ? 'gum' : 'tether-pull',
      side,
      x: after[side].x,
      fighter: after[side].id,
    })
  }
  return events
}
function releases(old: GumLink[], current: GumLink[], { state: before, viewer }: Observation) {
  const events: FightSoundEvent[] = []
  for (const link of old) {
    if (current.some((l) => l.id === link.id && l.owner === link.owner)) continue
    if (!gumLinkVisible(before, link, viewer)) continue
    events.push({ kind: 'tether-release', side: link.owner, x: before[link.owner].x })
  }
  return events
}

export function physicalSounds(before: FightState, after: FightState) {
  const events: FightSoundEvent[] = []
  if (after.frame <= before.frame) return events
  for (const side of ['player', 'opponent'] as const) {
    const sound = effort(before, after, side)
    if (sound) events.push(sound)
  }
  if (after.arena) events.push(...crateSounds(before, after))
  return events
}
function crateSounds(before: FightState, after: FightState) {
  const events: FightSoundEvent[] = []
  for (const entry of arenaObjects(before)) {
    if (entry.kind !== 'crate') continue
    const next = after.battlefield?.entities.find((e) => e.id === entry.id)
    if (!next || next.health >= entry.health) continue
    events.push({ kind: next.health <= 0 ? 'cover-break' : 'cover-hit', x: entry.x })
  }
  return events
}

function effort(
  before: FightState,
  after: FightState,
  side: FightSide,
): FightSoundEvent | undefined {
  const actor = after[side]
  if (
    before[side].motion?.dash &&
    !actor.motion?.dash &&
    actor.health > 0 &&
    actor.health < actor.maxHealth * 0.4
  )
    return { kind: 'exertion', side, x: actor.x, fighter: actor.id }
}
