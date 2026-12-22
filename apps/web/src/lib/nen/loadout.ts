import { get } from 'svelte/store'
import { activateHatsu, hatsuGate, type HatsuGate } from './hatsuState'
import { hatsuById } from './hatsuRegistry'
import { manifestFor } from './targeting'

/** Bind only explicit selections. Hydration, saved games and replays must
 * never change a loadout or silently issue an order. */
export function bindNenLoadout<Id extends string>(
  ids: readonly Id[],
  reason: string,
  select: (id: Id) => void,
) {
  const kinds = new Map(
    ids.flatMap((id) => {
      const profile = hatsuById(id)
      return profile && manifestFor(id) ? [[profile.kind, id] as const] : []
    }),
  )
  const gate: HatsuGate = {
    reason,
    admits: (kind) => kinds.has(kind),
    equip(profile) {
      const id = kinds.get(profile.kind)
      if (id !== undefined && profile.id === id) select(id)
    },
  }
  hatsuGate.set(gate)
  return () => {
    if (get(hatsuGate) === gate) hatsuGate.set(null)
  }
}

/** The briefing and the global picker must make the same selection. */
export function equipNen(id: string) {
  const profile = hatsuById(id)
  return !!profile && activateHatsu(profile)
}
