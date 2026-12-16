import { STRIKE_RANGE } from '../combat/resolve'
import { distance } from '../combat/fighter'
import { canSeeNen } from '../combat/observation'
import type { CombatState } from '../combat/types'

type Nature = 'bind' | 'enhance' | 'barrage' | 'impact' | 'link' | 'unknown'
export interface Sighting {
  nature: Nature
  at: number
  gap: number
  cost: number | null
  recovery: number | null
  duration: number | null
  hit: boolean
  condition: 'free' | 'expired' | 'outside' | null
}

function visibleEffect(before: CombatState, after: CombatState): Nature {
  if (after.tethers.length > before.tethers.length) return 'link'
  if (after.player.bound > before.player.bound) return 'bind'
  if (after.opponent.empowered > before.opponent.empowered) return 'enhance'
  const event = after.lastEvent
  if (event === before.lastEvent || event?.attacker !== 'opponent' || event.technique !== 'hatsu')
    return 'unknown'
  return distance(before.player.position, before.opponent.position) > STRIKE_RANGE
    ? 'barrage'
    : 'impact'
}

function observedCondition(before: CombatState, nature: Nature): Sighting['condition'] {
  if (nature === 'bind' && before.player.bound <= 0) return 'free'
  if (nature === 'enhance' && before.opponent.empowered <= 0) return 'expired'
  return nature === 'barrage' ? 'outside' : null
}

function duration(state: CombatState, nature: Nature) {
  if (nature === 'bind') return state.player.bound
  return nature === 'enhance' ? state.opponent.empowered : null
}

function observedContact(before: CombatState, after: CombatState) {
  const event = after.lastEvent
  return event !== before.lastEvent && event?.attacker === 'opponent' && event.impact !== 'miss'
}

/** Called only around one AI decision, after the physics tick. Successful casts
 * replace the cast record even for repeated and unnamed doctrine abilities. */
export function observeDecision(before: CombatState, after: CombatState): Sighting | null {
  if (before.lastHatsuBySide === after.lastHatsuBySide || !canSeeNen(before, 'player')) return null
  // A decision may switch In on immediately before starting a special.
  if (after.opponent.in && !before.player.gyo) return null
  const nature = visibleEffect(before, after)
  const focused = before.player.gyo
  return {
    nature,
    condition: observedCondition(before, nature),
    at: before.clock,
    gap: distance(before.player.position, before.opponent.position),
    cost: focused ? Math.max(0, before.opponent.aura - after.opponent.aura) : null,
    recovery: focused ? after.opponent.cooldown : null,
    duration: focused ? duration(after, nature) : null,
    hit: nature === 'bind' || observedContact(before, after),
  }
}

export interface Finding extends Sighting {
  count: number
  closeCasts: number
  interval: number | null
  reach: number | null
}

/** Group by visible effect only. Distances and intervals describe samples,
 * never the hidden maximum range or the minimum time between casts. */
export function recordSighting(notes: Finding[], sighting: Sighting): Finding[] {
  const previous = notes.find((note) => note.nature === sighting.nature)
  const reach = previous?.reach ?? null
  const finding = {
    ...sighting,
    count: (previous?.count ?? 0) + 1,
    closeCasts: closeCount(previous, sighting),
    interval: previous ? sighting.at - previous.at : null,
    reach: sighting.hit ? Math.max(reach ?? 0, sighting.gap) : reach,
    ...measures(sighting, previous),
    condition: previous && previous.condition !== sighting.condition ? null : sighting.condition,
  }
  return [finding, ...notes.filter((note) => note !== previous)]
}

function measures(sighting: Sighting, previous?: Finding) {
  const sample = sighting.cost === null && previous ? previous : sighting
  return { cost: sample.cost, duration: sample.duration, recovery: sample.recovery }
}

function closeCount(previous: Finding | undefined, sighting: Sighting) {
  return (previous?.closeCasts ?? 0) + Number(sighting.gap <= STRIKE_RANGE)
}
