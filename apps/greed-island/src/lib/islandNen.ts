import {
  canUseHatsu,
  createNenTechniqueState,
  transitionNen,
  type NenTechniqueState,
} from '../../../../packages/nen-engine/src/techniques'
import type { NenCast } from './nenHatsu'
import { distance, type Point } from './terrain'

export const techniques = [
  { id: 'ren', label: 'Ren', keys: 'C', hint: 'Amplifie l’aura.' },
  { id: 'zetsu', label: 'Zetsu', keys: 'V + C', hint: 'Ferme l’aura et accélère sa récupération.' },
  {
    id: 'gyo',
    label: 'Gyo',
    keys: 'V + I',
    hint: 'Révèle les inscriptions dissimulées par le In à proximité.',
  },
  { id: 'in', label: 'In', keys: 'V + K', hint: 'Dissimule l’aura de ton personnage.' },
] as const

export type NenControl = (typeof techniques)[number]['id']
export type IslandNen = {
  technique: NenTechniqueState
  aura: number
  exhausted: boolean
  cast?: NenCast
}

export const gyoRange = 14
export const createIslandNen = (): IslandNen => ({
  technique: createNenTechniqueState(),
  aura: 100,
  exhausted: false,
})

export function heldNen(keys: ReadonlySet<string>): NenControl[] {
  if (!keys.has('v')) return keys.has('c') ? ['ren'] : []
  const active: NenControl[] = []
  if (keys.has('c')) active.push('zetsu')
  if (keys.has('i')) active.push('gyo')
  if (keys.has('k')) active.push('in')
  return active
}

export function nenTechnique(
  state: NenTechniqueState,
  held: ReadonlySet<NenControl>,
  exhausted: boolean,
) {
  if (exhausted || held.has('zetsu'))
    return state.mode === 'zetsu' ? state : transitionNen(state, { type: 'ZETSU' }).state

  const gyo = held.has('gyo')
  const conceal = held.has('in')
  const mode = gyo || held.has('ren') ? 'ren' : 'ten'
  let next = state
  if (mode !== state.mode)
    next = transitionNen(next, { type: mode === 'ren' ? 'REN' : 'TEN' }).state
  if (gyo !== next.gyo) next = transitionNen(next, { type: 'GYO', on: gyo }).state
  if (conceal !== next.in) next = transitionNen(next, { type: 'IN', on: conceal }).state
  return next
}

function auraFlow(nen: NenTechniqueState) {
  if (nen.mode === 'zetsu') return 10
  const base = nen.mode === 'ren' ? -4 : 1.4
  return base - Number(nen.in) * 3 - Number(nen.gyo) * 2.4
}

function continueCast(state: IslandNen, position: Point) {
  const { cast, technique } = state
  if (!cast || !canUseHatsu(technique)) return undefined
  const stationary = cast.hatsu.kind === 'rest' || cast.hatsu.kind === 'song'
  return stationary && distance(cast.origin, position) > 0.25 ? undefined : cast
}

function stepCast(cast: NenCast | undefined, seconds: number) {
  if (!cast) return { recovery: 0 }
  const remaining = Math.max(0, cast.hatsu.duration - cast.elapsed)
  const complete = remaining <= seconds + 1e-9
  return {
    recovery:
      cast.hatsu.kind === 'rest' && complete && remaining > 0 ? 13 * cast.hatsu.duration : 0,
    next: complete ? undefined : { ...cast, elapsed: cast.elapsed + seconds },
  }
}

export function advanceIslandNen(
  state: IslandNen,
  step: { seconds: number; position: Point; held: ReadonlySet<NenControl> },
) {
  const { seconds, position, held } = step
  const current = held.has('zetsu') || state.exhausted ? undefined : continueCast(state, position)
  const { recovery, next } = stepCast(current, seconds)
  const aura = Math.max(
    0,
    Math.min(100, state.aura + auraFlow(state.technique) * seconds + recovery),
  )
  const exhausted = (aura === 0 || state.aura === 0 || state.exhausted) && aura < 18
  const technique = nenTechnique(state.technique, held, exhausted)
  if (aura === state.aura && technique === state.technique && !state.cast) return state
  return {
    technique,
    aura,
    exhausted,
    cast: exhausted ? undefined : next,
  }
}
