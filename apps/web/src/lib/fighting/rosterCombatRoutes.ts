import type { RosterFighterId } from './rosterChoreography'
import type { MoveSlot } from './types'

type RouteSlots = readonly [
  readonly MoveSlot[],
  readonly MoveSlot[],
  readonly MoveSlot[],
  readonly MoveSlot[],
]

/** Confirm, low, punish, air. Physical routes leave personal Hatsu preparations intact. */
export const ROSTER_COMBAT_ROUTES: Record<
  Exclude<RosterFighterId, 'kurapika' | 'hisoka' | 'chrollo' | 'benjamin'>,
  RouteSlots
> = {
  tserriednich: [
    ['standingLight', 'standingHeavy', 'backHeavy'],
    ['lowLight', 'lowHeavy', 'forwardHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  feitan: [
    ['standingLight', 'forwardLight', 'lowHeavy'],
    ['lowLight', 'standingHeavy', 'forwardLight'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  saiyu: [
    ['standingLight', 'standingHeavy', 'lowHeavy'],
    ['lowLight', 'forwardLight', 'forwardHeavy'],
    ['backHeavy', 'forwardLight'],
    ['airLight', 'airHeavy'],
  ],
  theta: [
    ['standingLight', 'forwardLight', 'standingHeavy'],
    ['lowLight', 'standingHeavy', 'backHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  biscuit: [
    ['standingLight', 'forwardLight', 'standingHeavy'],
    ['lowLight', 'standingHeavy', 'lowHeavy'],
    ['backHeavy', 'standingHeavy'],
    ['airLight', 'airHeavy'],
  ],
  phinks: [
    ['standingLight', 'standingHeavy', 'forwardHeavy'],
    ['lowLight', 'forwardLight', 'standingHeavy'],
    ['backHeavy', 'forwardLight'],
    ['airLight', 'airHeavy'],
  ],
  franklin: [
    ['standingLight', 'standingHeavy', 'lowHeavy'],
    ['lowLight', 'forwardLight', 'lowHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  machi: [
    ['standingLight', 'standingHeavy', 'backHeavy'],
    ['lowLight', 'forwardLight', 'lowHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  illumi: [
    ['standingLight', 'forwardLight', 'standingHeavy'],
    ['lowLight', 'forwardLight', 'forwardHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  kalluto: [
    ['standingLight', 'forwardLight', 'backHeavy'],
    ['lowLight', 'standingHeavy', 'lowHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  bonolenov: [
    ['standingLight', 'forwardLight', 'forwardHeavy'],
    ['lowLight', 'standingHeavy', 'backHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  shizuku: [
    ['standingLight', 'forwardLight', 'lowHeavy'],
    ['lowLight', 'standingHeavy', 'forwardHeavy'],
    ['backHeavy', 'standingHeavy'],
    ['airLight', 'airHeavy'],
  ],
  hinrigh: [
    ['standingLight', 'forwardLight', 'forwardHeavy'],
    ['lowLight', 'forwardLight', 'standingHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  mizaistom: [
    ['standingLight', 'standingHeavy', 'forwardLight'],
    ['lowLight', 'standingHeavy', 'lowHeavy'],
    ['backHeavy', 'forwardLight'],
    ['airLight', 'airHeavy'],
  ],
  leorio: [
    ['standingLight', 'forwardLight', 'backHeavy'],
    ['lowLight', 'standingHeavy', 'forwardHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  hanzo: [
    ['standingLight', 'standingHeavy', 'forwardLight'],
    ['lowLight', 'forwardLight', 'backHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  rihan: [
    ['standingLight', 'standingHeavy', 'backHeavy'],
    ['lowLight', 'forwardLight', 'standingHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  zakuro: [
    ['standingLight', 'standingHeavy', 'forwardLight'],
    ['lowLight', 'standingHeavy', 'backHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  melody: [
    ['standingLight', 'standingHeavy', 'forwardLight'],
    ['lowLight', 'forwardLight', 'lowHeavy'],
    ['backHeavy', 'forwardLight'],
    ['airLight', 'airHeavy'],
  ],
  basho: [
    ['standingLight', 'standingHeavy', 'forwardHeavy'],
    ['lowLight', 'standingHeavy', 'backHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  camilla: [
    ['standingLight', 'forwardLight', 'forwardHeavy'],
    ['lowLight', 'standingHeavy', 'backHeavy'],
    ['backHeavy', 'forwardLight'],
    ['airLight', 'airHeavy'],
  ],
  halkenburg: [
    ['standingLight', 'standingHeavy', 'lowHeavy'],
    ['lowLight', 'standingHeavy', 'backHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  gel: [
    ['standingLight', 'standingHeavy', 'forwardLight'],
    ['lowLight', 'standingHeavy', 'lowHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  lynch: [
    ['standingLight', 'forwardLight', 'standingHeavy'],
    ['lowLight', 'standingHeavy', 'forwardHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  luini: [
    ['standingLight', 'forwardLight', 'lowHeavy'],
    ['lowLight', 'standingHeavy', 'backHeavy'],
    ['backHeavy', 'forwardLight'],
    ['airLight', 'airHeavy'],
  ],
  bill: [
    ['standingLight', 'standingHeavy', 'forwardHeavy'],
    ['lowLight', 'standingHeavy', 'lowHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  furykov: [
    ['standingLight', 'forwardLight', 'lowHeavy'],
    ['lowLight', 'forwardLight', 'standingHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  cluck: [
    ['standingLight', 'forwardLight', 'forwardHeavy'],
    ['lowLight', 'standingHeavy', 'forwardLight'],
    ['backHeavy', 'forwardLight'],
    ['airLight', 'airHeavy'],
  ],
  beyond: [
    ['standingLight', 'standingHeavy', 'forwardHeavy'],
    ['lowLight', 'forwardLight', 'forwardHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  longhi: [
    ['standingLight', 'standingHeavy', 'lowHeavy'],
    ['lowLight', 'standingHeavy', 'forwardLight'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  musse: [
    ['standingLight', 'standingHeavy', 'backHeavy'],
    ['lowLight', 'forwardLight', 'forwardHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  padaille: [
    ['standingLight', 'standingHeavy', 'forwardHeavy'],
    ['lowLight', 'forwardLight', 'lowHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  sayird: [
    ['standingLight', 'forwardLight', 'forwardHeavy'],
    ['lowLight', 'standingHeavy', 'lowHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  terebellum: [
    ['standingLight', 'standingHeavy', 'backHeavy'],
    ['lowLight', 'standingHeavy', 'forwardHeavy'],
    ['backHeavy', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
  voconte: [
    ['standingLight', 'forwardLight', 'lowHeavy'],
    ['lowLight', 'standingHeavy', 'lowHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
  yokotani: [
    ['standingLight', 'forwardLight', 'forwardHeavy'],
    ['lowLight', 'standingHeavy', 'forwardHeavy'],
    ['backHeavy', 'forwardHeavy'],
    ['airLight', 'airHeavy'],
  ],
}
