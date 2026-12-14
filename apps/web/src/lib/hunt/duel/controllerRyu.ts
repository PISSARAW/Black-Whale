/**
 * The shared Nen controller's Ryu, read back as the duel's two dials.
 *
 * `huntDuelNen` hands the controller `{ hands: attack, [guard]: 1 - attack }`,
 * and the controller answers with `ryuDistribution(zone, share)` — the chosen
 * zone first. So the first zone named is the guard the player picked (keys 1 to
 * 4), and `hands` is still the attack share. Reading only `hands` dropped the
 * zone keys on the floor: the guard could only be set by clicking.
 */
import type { RyuSetting } from './ryu'
import { BODY_ZONES, type BodyZone } from './state'

export function duelRyuKey(code: string, attack: number): RyuSetting | null {
  if (code === 'Equal') return { attack: Math.min(1, attack + 0.1) }
  if (code === 'Minus') return { attack: Math.max(0, attack - 0.1) }
  const guard = /^Digit[1-4]$/.test(code) ? BODY_ZONES[Number(code.at(-1)) - 1] : undefined
  return guard ? { guard } : null
}

const ZONE_OF: Record<string, BodyZone> = {
  head: 'head',
  torso: 'torso',
  hands: 'arms',
  feet: 'legs',
}

export function ryuFromController(
  distribution: Partial<Record<string, number>>,
  attack: number,
): RyuSetting {
  const first = Object.keys(distribution)[0]
  const guard = first ? ZONE_OF[first] : undefined
  return {
    attack: Number((first && distribution[first]) ?? attack),
    ...(guard ? { guard } : {}),
  }
}
