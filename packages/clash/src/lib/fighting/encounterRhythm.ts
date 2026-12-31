import type { ArcadeFighter, FighterId } from './types'
import type { FightImpactPunctuation } from './fightImpactPunctuation'
import type { FightSituation } from './fightSituationalExpressions'

// Mechanics depend on the acting body, never on a borrowed ability's identity.
// The endpoints of every lunge and the length of the punish window stay fixed.
type Timing = { drive: number; miss: number }
const choices: Partial<Record<FighterId, (f: ArcadeFighter) => Timing | undefined>> = {
  franklin: (f) => (f.ryuWindow > 0 ? { drive: 0.63, miss: -1.93 } : undefined),
  saiyu: (f) => (f.motion?.heldDirection === -f.facing ? { drive: 1.16, miss: -1.48 } : undefined),
  shizuku: (f) => (f.ryuWindow > 0 ? { drive: 0.82, miss: 0.52 } : undefined),
  gel: (f) => (f.ryuWindow > 0 ? { drive: 0.54, miss: -2.06 } : undefined),
  leorio: (f) => (f.motion?.heldDirection === f.facing ? { drive: 1.24, miss: 1.34 } : undefined),
  hisoka: (f) => (f.motion?.heldDirection === -f.facing ? { drive: 0.62, miss: -1.72 } : undefined),
  chrollo: (f) =>
    f.ryuWindow > 0 && f.chrolloBook?.open ? { drive: 1.26, miss: -0.55 } : undefined,
  benjamin: (f) => (f.motion?.heldDirection === f.facing ? { drive: 0.77, miss: 0 } : undefined),
  biscuit: (f) =>
    f.ryuWindow > 0
      ? f.biscuitTrueForm
        ? { drive: 1.12, miss: 0.85 }
        : { drive: 0.68, miss: -0.67 }
      : undefined,
  bonolenov: (f) => (f.ryuWindow > 0 ? { drive: 1.43, miss: -1.09 } : undefined),
  melody: (f) => (f.ryuWindow > 0 ? { drive: 1.41, miss: -1.35 } : undefined),
  basho: (f) =>
    f.bashoPoem?.ready && f.bashoPoem.effect === 'ignite-punched-target'
      ? { drive: 0.79, miss: 1.28 }
      : undefined,
  luini: (f) => (f.motion?.heldDirection === f.facing ? { drive: 0.61, miss: -2.12 } : undefined),
  halkenburg: (f) =>
    f.motion?.heldDirection === -f.facing ? { drive: 1.17, miss: -1.15 } : undefined,
  kurapika: (f) => (f.ryuWindow > 0 ? { drive: 0.74, miss: -0.49 } : undefined),
  illumi: (f) => (f.motion?.heldDirection === f.facing ? { drive: 0.66, miss: 0 } : undefined),
  kalluto: (f) =>
    f.motion?.heldDirection === -f.facing ? { drive: 1.24, miss: -1.85 } : undefined,
  hinrigh: (f) => (f.ryuWindow > 0 ? { drive: 0.84, miss: 0.45 } : undefined),
  hanzo: (f) => (!f.hanzoProjection && f.ryuWindow > 0 ? { drive: 0.69, miss: -0.21 } : undefined),
  zakuro: (f) => (f.ryuWindow > 0 ? { drive: 1.18, miss: -1.32 } : undefined),
  tserriednich: (f) =>
    f.guardFrames > 0 || f.ryuWindow > 0 ? { drive: 1.55, miss: -0.12 } : undefined,
  feitan: (f) => (f.motion?.heldDirection === f.facing ? { drive: 0.57, miss: -1.84 } : undefined),
  theta: (f) => (f.ryuWindow > 0 ? { drive: 0.79, miss: 0.53 } : undefined),
  phinks: (f) => (f.motion?.heldDirection === f.facing ? { drive: 1.46, miss: 1.68 } : undefined),
  machi: (f) => (f.ryuWindow > 0 ? { drive: 0.88, miss: -0.98 } : undefined),
  padaille: (f) => (f.padailleTool ? { drive: 0.76, miss: 1.85 } : undefined),
  sayird: (f) => (f.ryuWindow > 0 ? { drive: 0.63, miss: -0.35 } : undefined),
  terebellum: (f) => (f.ryuWindow > 0 ? { drive: 1.32, miss: 0.12 } : undefined),
  voconte: (f) => (f.motion?.heldDirection === f.facing ? { drive: 0.8, miss: -1.22 } : undefined),
  yokotani: (f) => (f.motion?.heldDirection === f.facing ? { drive: 1.16, miss: 0.18 } : undefined),
  furykov: (f) => (f.ryuWindow > 0 ? { drive: 1.28, miss: -0.65 } : undefined),
  cluck: (f) => (f.motion?.heldDirection === f.facing ? { drive: 0.68, miss: -1.12 } : undefined),
  beyond: (f) => (f.nen.mode === 'ren' ? { drive: 1.15, miss: 0.95 } : undefined),
  longhi: (f) => (f.ryuWindow > 0 ? { drive: 1.42, miss: -0.74 } : undefined),
  musse: (f) => (f.ryuWindow > 0 ? { drive: 0.86, miss: -1.25 } : undefined),
  mizaistom: (f) => (f.guardFrames > 0 || f.ryuWindow > 0 ? { drive: 1.35, miss: 0 } : undefined),
  rihan: (f) =>
    f.predator?.watching && !f.predator.sealFrames ? { drive: 1.18, miss: -1.2 } : undefined,
  camilla: (f) =>
    f.nen.mode === 'zetsu' && !f.auraExhausted ? { drive: 0.82, miss: 0.94 } : undefined,
  lynch: (f) => (f.lynchQuestion ? { drive: 0.55, miss: 1.32 } : undefined),
  bill: (f) => (f.ryuWindow > 0 || f.blocking ? { drive: 0.75, miss: 0 } : undefined),
}

export function encounterTiming(fighter: ArcadeFighter) {
  return choices[fighter.id]?.(fighter)
}

// Only cues already public in the duel. Never expose a private analysis or reply.
export function encounterExpression(f: ArcadeFighter): FightSituation | undefined {
  if (f.id === 'mizaistom' && f.crossGameCardFrames) return 'vigilance'
  if (f.id === 'camilla')
    return f.blockStun > 0 ? 'determination' : f.pose === 'walk' ? 'confidence' : undefined
  if (f.id === 'lynch' && f.attack?.kind === 'light') return 'determination'
  return defensiveExpression(f)
}

function defensiveExpression(f: ArcadeFighter): FightSituation | undefined {
  if (f.id === 'bill' && f.blocking && f.blockStun > 0) return 'determination'
  if (f.id === 'rihan' && f.pose === 'walk') return 'vigilance'
  if (f.id === 'cluck' && f.blockStun > 0) return 'determination'
  if (f.pose === 'walk') return WALK[f.id]
  return undefined
}
const WALK: Partial<Record<FighterId, FightSituation>> = {
  franklin: 'determination',
  saiyu: 'confidence',
  shizuku: 'concentration',
  gel: 'vigilance',
  leorio: 'determination',
  hisoka: 'confidence',
  chrollo: 'concentration',
  benjamin: 'determination',
  biscuit: 'confidence',
  bonolenov: 'vigilance',
  melody: 'concentration',
  basho: 'vigilance',
  luini: 'confidence',
  halkenburg: 'determination',
  kurapika: 'vigilance',
  illumi: 'concentration',
  kalluto: 'vigilance',
  hinrigh: 'confidence',
  hanzo: 'determination',
  zakuro: 'vigilance',
  tserriednich: 'confidence',
  feitan: 'determination',
  theta: 'vigilance',
  phinks: 'confidence',
  machi: 'vigilance',
  padaille: 'confidence',
  sayird: 'vigilance',
  terebellum: 'determination',
  voconte: 'vigilance',
  yokotani: 'confidence',
  beyond: 'confidence',
  longhi: 'vigilance',
  musse: 'vigilance',
  furykov: 'vigilance',
  cluck: 'determination',
}

type Accent = { push: number; pitch: number; rays: number }
const CONTACTS: Partial<Record<FighterId, Accent>> = {
  franklin: { push: 1.2, pitch: -18, rays: 1 },
  saiyu: { push: 0.95, pitch: 9, rays: 2 },
  shizuku: { push: 1.04, pitch: -6, rays: -1 },
  gel: { push: 0.72, pitch: 16, rays: -2 },
  leorio: { push: 1.12, pitch: -11, rays: 3 },
  hisoka: { push: 0.87, pitch: 14, rays: 1 },
  chrollo: { push: 0.68, pitch: 6, rays: -2 },
  benjamin: { push: 1.17, pitch: -14, rays: 1 },
  biscuit: { push: 1.05, pitch: -6, rays: 0 },
  bonolenov: { push: 0.99, pitch: 2, rays: 2 },
  melody: { push: 0.56, pitch: 14, rays: -2 },
  basho: { push: 1.12, pitch: -11, rays: 1 },
  luini: { push: 0.88, pitch: 8, rays: -1 },
  halkenburg: { push: 0.91, pitch: -5, rays: 0 },
  kurapika: { push: 0.83, pitch: 3, rays: -1 },
  illumi: { push: 0.61, pitch: 16, rays: -2 },
  kalluto: { push: 0.76, pitch: 12, rays: 1 },
  hinrigh: { push: 1.07, pitch: -9, rays: 0 },
  hanzo: { push: 0.98, pitch: -3, rays: -1 },
  zakuro: { push: 0.87, pitch: 5, rays: -1 },
  tserriednich: { push: 0.84, pitch: 6, rays: -1 },
  feitan: { push: 0.94, pitch: 15, rays: 1 },
  theta: { push: 0.72, pitch: 4, rays: -2 },
  phinks: { push: 1.24, pitch: -18, rays: 2 },
  machi: { push: 0.64, pitch: 11, rays: -2 },
  padaille: { push: 1.19, pitch: -14, rays: 2 },
  sayird: { push: 0.73, pitch: 10, rays: -2 },
  terebellum: { push: 1.02, pitch: -7, rays: 0 },
  voconte: { push: 0.89, pitch: 12, rays: -1 },
  yokotani: { push: 0.79, pitch: 2, rays: -2 },
  furykov: { push: 0.71, pitch: 14, rays: -2 },
  cluck: { push: 0.98, pitch: 7, rays: 1 },
  beyond: { push: 1.22, pitch: -16, rays: 2 },
  longhi: { push: 0.65, pitch: 3, rays: -1 },
  musse: { push: 0.78, pitch: -4, rays: -2 },
  mizaistom: { push: 0.68, pitch: 9, rays: -2 },
  rihan: { push: 0.74, pitch: 5, rays: -1 },
  camilla: { push: 0.87, pitch: 13, rays: -2 },
  lynch: { push: 1.14, pitch: -12, rays: 1 },
  bill: { push: 0.81, pitch: -8, rays: -1 },
}
export function encounterContact(base: FightImpactPunctuation, moveId?: string) {
  const [id, slot] = moveId?.split(':') ?? []
  if (!/^(standing|forward|low|back)(Heavy|Light)$/.test(slot)) return base
  const accent = CONTACTS[id as FighterId]
  if (!accent) return base
  return {
    ...base,
    rays: base.rays + accent.rays,
    cameraPush: base.cameraPush * accent.push,
    thumpHz: base.thumpHz + accent.pitch,
  }
}
