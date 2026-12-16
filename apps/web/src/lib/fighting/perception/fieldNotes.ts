import { hiddenByTerrain } from '../terrainSight'
import type { ActiveNenCategory } from '@black-whale/nen-engine'
import { combatSight, gyoSight } from '../nenCombat/sight'
import { fightAbility } from '../nenAbility'
import { FIGHT_ABILITY_CATEGORIES } from '../nenCatalogue.gen'
import type { SeiyakuKind } from '../seiyaku'
import type { FightSide, FightState, FightNenZone } from '../types'

export interface FieldNotes {
  categories?: readonly ActiveNenCategory[]
  trapSeen?: boolean
  restrictions?: readonly SeiyakuKind[]
  sequence?: number
  recent?: readonly FightNenZone[]
}

export function carryNotes(notes?: FieldNotes): FieldNotes | undefined {
  if (!notes) return
  const { categories, trapSeen, restrictions } = notes
  return { categories, trapSeen, restrictions }
}

export function observeNotes(state: FightState, side: FightSide, previous?: FieldNotes) {
  const target = side === 'player' ? state.opponent : state.player
  const observer = state[side]
  const sight = combatSight(observer) && !hiddenByTerrain(state, side)
  const gyo = sight && gyoSight(observer)
  const notes = gyo ? observeDetails(target, previous) : previous
  return observeContact(state, { side, sight, gyo }, notes)
}

function observeDetails(target: FightState['player'], previous?: FieldNotes) {
  let notes = previous
  if (target.machiTraps?.length && !notes?.trapSeen) notes = { ...notes, trapSeen: true }
  const vow = target.seiyaku
  const restrictions = notes?.restrictions ?? []
  if (vow?.breached && !restrictions.includes(vow.kind)) {
    notes = { ...notes, restrictions: [...restrictions, vow.kind] }
  }
  return notes
}

function visibleContact(hit: NonNullable<FightState['impact']>, gyo: boolean) {
  return (!hit.concealed || gyo) && !hit.avoided && !hit.invulnerable
}

function observeContact(
  state: FightState,
  { side, sight, gyo }: { side: FightSide; sight: boolean; gyo: boolean },
  notes?: FieldNotes,
) {
  const hit = state.impact
  if (!hit || hit.attacker === side || hit.sequence === notes?.sequence) return notes
  // Consume unseen events too. Restoring sight must never replay a private contact.
  notes = { ...notes, sequence: hit.sequence }
  if (!sight || !visibleContact(hit, gyo)) return notes
  notes.recent = [...(notes.recent ?? []).slice(-5), hit.zone]
  if (gyo && directSpecial(hit)) return observeTechnique(state[hit.attacker], notes)
  return notes
}

function directSpecial(hit: NonNullable<FightState['impact']>) {
  return hit.projectileId === null && hit.kind === 'special'
}

function observeTechnique(target: FightState['player'], notes: FieldNotes) {
  if (target.attack?.kind === 'special' && target.attack.impacted && target.attack.hatsuSource) {
    const ability = fightAbility(target)
    const categories = ability ? FIGHT_ABILITY_CATEGORIES[ability] : undefined
    if (categories?.length)
      notes.categories = [...new Set([...(notes.categories ?? []), ...categories])]
  }
  return notes
}

export function likelyZone(recent: readonly FightNenZone[] = []) {
  if (recent.length < 3) return null
  for (const zone of new Set(recent)) {
    const count = recent.filter((item) => item === zone).length
    if (count >= 3 && count * 2 > recent.length) return { zone, count, total: recent.length }
  }
  return null
}
