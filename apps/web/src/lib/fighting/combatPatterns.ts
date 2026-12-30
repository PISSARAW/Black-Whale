import type { DirectionalEnding } from './directionalChain'
import type { RosterFighterId } from './rosterChoreography'
import type { FighterId } from './types'

type Link = 'forwardLight' | 'lowLight'
type HeavyFinish = Exclude<DirectionalEnding, 'air'>
export type Footwork = 'press' | 'plant' | 'slip' | 'spring' | 'check'
export type GuardLine = 'reach' | 'shell' | 'draw' | 'palm' | 'blade' | 'loose' | 'cross' | 'box'

interface CombatPattern {
  link: Link
  light: DirectionalEnding
  heavy: HeavyFinish
  footwork: Footwork
  distance: number
  guard: GuardLine
  beat: number
}

function pattern(
  light: [Link, DirectionalEnding],
  heavy: HeavyFinish,
  stance: [Footwork, number, GuardLine, number],
): CombatPattern {
  const [footwork, distance, guard, beat] = stance
  return { link: light[0], light: light[1], heavy, footwork, distance, guard, beat }
}

// L L L, H H, then the step after a clean contact (stage units), guard and
// duration of the second light's preparation (ticks). Directional inputs win.
const PATTERNS = {
  kurapika: pattern(['forwardLight', 'close'], 'ground', ['check', 1.25, 'reach', 6]),
  hisoka: pattern(['lowLight', 'close'], 'carry', ['spring', 2.45, 'loose', 5]),
  chrollo: pattern(['forwardLight', 'ground'], 'close', ['check', 1.05, 'cross', 8]),
  benjamin: pattern(['forwardLight', 'carry'], 'close', ['press', 1.8, 'shell', 8]),
  tserriednich: pattern(['lowLight', 'close'], 'ground', ['plant', 0.35, 'loose', 9]),
  feitan: pattern(['lowLight', 'ground'], 'carry', ['slip', 2.3, 'blade', 4]),
  saiyu: pattern(['lowLight', 'air'], 'ground', ['spring', 1.75, 'reach', 6]),
  theta: pattern(['forwardLight', 'close'], 'carry', ['plant', 0.45, 'palm', 6]),
  biscuit: pattern(['lowLight', 'air'], 'close', ['check', 1.3, 'palm', 5]),
  phinks: pattern(['lowLight', 'carry'], 'ground', ['press', 2.1, 'draw', 8]),
  franklin: pattern(['forwardLight', 'carry'], 'ground', ['slip', 1.75, 'palm', 9]),
  machi: pattern(['lowLight', 'close'], 'ground', ['check', 1.6, 'reach', 5]),
  illumi: pattern(['lowLight', 'ground'], 'close', ['plant', 0.25, 'blade', 7]),
  kalluto: pattern(['forwardLight', 'close'], 'ground', ['spring', 1.9, 'cross', 7]),
  bonolenov: pattern(['lowLight', 'air'], 'carry', ['spring', 1.35, 'draw', 6]),
  shizuku: pattern(['lowLight', 'ground'], 'carry', ['press', 1.15, 'cross', 8]),
  hinrigh: pattern(['forwardLight', 'ground'], 'carry', ['press', 1.55, 'box', 7]),
  mizaistom: pattern(['forwardLight', 'air'], 'carry', ['plant', 0.55, 'shell', 8]),
  leorio: pattern(['lowLight', 'air'], 'carry', ['press', 2.25, 'box', 5]),
  hanzo: pattern(['lowLight', 'ground'], 'close', ['spring', 2.1, 'blade', 4]),
  rihan: pattern(['lowLight', 'close'], 'carry', ['check', 0.95, 'palm', 8]),
  zakuro: pattern(['forwardLight', 'close'], 'ground', ['press', 1.35, 'draw', 5]),
  melody: pattern(['lowLight', 'ground'], 'close', ['slip', 1.5, 'loose', 7]),
  basho: pattern(['forwardLight', 'carry'], 'close', ['plant', 0.65, 'draw', 9]),
  camilla: pattern(['forwardLight', 'close'], 'carry', ['check', 0.75, 'loose', 8]),
  halkenburg: pattern(['forwardLight', 'carry'], 'ground', ['plant', 0.5, 'draw', 8]),
  gel: pattern(['forwardLight', 'ground'], 'close', ['spring', 2.25, 'reach', 6]),
  lynch: pattern(['lowLight', 'carry'], 'close', ['press', 1.95, 'box', 5]),
  luini: pattern(['forwardLight', 'close'], 'carry', ['slip', 2.65, 'blade', 4]),
  bill: pattern(['lowLight', 'carry'], 'ground', ['plant', 0.7, 'palm', 7]),
  furykov: pattern(['lowLight', 'air'], 'close', ['plant', 0.4, 'box', 6]),
  cluck: pattern(['lowLight', 'air'], 'ground', ['slip', 1.85, 'loose', 4]),
  beyond: pattern(['forwardLight', 'carry'], 'ground', ['press', 2.55, 'loose', 10]),
  longhi: pattern(['forwardLight', 'ground'], 'close', ['slip', 1.15, 'palm', 9]),
  musse: pattern(['lowLight', 'close'], 'carry', ['slip', 1.45, 'shell', 6]),
  padaille: pattern(['forwardLight', 'ground'], 'close', ['press', 2.05, 'draw', 6]),
  sayird: pattern(['forwardLight', 'close'], 'ground', ['slip', 1.35, 'box', 7]),
  terebellum: pattern(['lowLight', 'air'], 'close', ['press', 0.9, 'palm', 9]),
  voconte: pattern(['lowLight', 'carry'], 'close', ['spring', 1.6, 'cross', 5]),
  yokotani: pattern(['forwardLight', 'carry'], 'close', ['check', 1.15, 'palm', 7]),
} satisfies Record<RosterFighterId, CombatPattern>

export function combatPattern(id: FighterId): CombatPattern | undefined {
  return PATTERNS[id as RosterFighterId]
}
