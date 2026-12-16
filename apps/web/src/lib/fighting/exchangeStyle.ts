import type { RosterFighterId } from './rosterChoreography'
import type { ArcadeFighter, FighterId, FightNenZone } from './types'

// Fractions of the committed distance covered at 1/3 and 2/3 of the action.
// A stop, a second impulse and a late commitment all keep the authored endpoint.
const TEMPO = {
  surge: [0.62, 0.92],
  measured: [0.29, 0.66],
  coil: [0.08, 0.44],
  check: [0.47, 0.54],
  glide: [0.34, 0.7],
  brake: [0.4, 0.95],
  chase: [0.23, 0.56],
  flick: [0.71, 0.85],
  snap: [0.19, 0.9],
} as const

type Tempo = keyof typeof TEMPO
type Style = {
  entry: Tempo
  strike: Tempo
  miss: number
  cover: FightNenZone
}
function style(entry: Tempo, strike: Tempo, recovery: [number, FightNenZone]): Style {
  return { entry, strike, miss: recovery[0], cover: recovery[1] }
}

// Signed miss travel in stage units for a heavy. Positive means giving up space
// behind you, negative means breaking off. Cover is the secondary Ryu priority.
const STYLES = {
  mizaistom: style('brake', 'flick', [0, 'torso']),
  rihan: style('check', 'measured', [-0.35, 'head']),
  camilla: style('measured', 'check', [0.48, 'torso']),
  lynch: style('surge', 'chase', [0.78, 'head']),
  bill: style('glide', 'measured', [0, 'torso']),
  furykov: style('check', 'flick', [-0.32, 'head']),
  cluck: style('surge', 'glide', [-0.84, 'feet']),
  beyond: style('chase', 'chase', [0.64, 'torso']),
  longhi: style('measured', 'coil', [-0.56, 'hands']),
  musse: style('brake', 'surge', [-0.88, 'head']),
  sayird: style('coil', 'surge', [-0.58, 'head']),
  terebellum: style('coil', 'check', [0.26, 'hands']),
  yokotani: style('glide', 'brake', [0.45, 'torso']),
  kurapika: style('measured', 'surge', [-0.23, 'hands']),
  hisoka: style('check', 'coil', [-1.42, 'feet']),
  chrollo: style('glide', 'check', [0, 'hands']),
  benjamin: style('surge', 'brake', [0.12, 'head']),
  biscuit: style('flick', 'coil', [-0.42, 'torso']),
  bonolenov: style('check', 'glide', [-0.88, 'feet']),
  franklin: style('check', 'brake', [-1.55, 'torso']),
  saiyu: style('chase', 'flick', [-1.17, 'feet']),
  shizuku: style('measured', 'measured', [1.02, 'hands']),
  padaille: style('coil', 'chase', [1.58, 'hands']),
  gel: style('coil', 'snap', [-1.62, 'hands']),
  leorio: style('surge', 'surge', [0.9, 'head']),
  tserriednich: style('check', 'check', [-0.18, 'head']),
  feitan: style('flick', 'surge', [-1.42, 'feet']),
  theta: style('brake', 'chase', [0.37, 'head']),
  phinks: style('coil', 'coil', [1.28, 'torso']),
  machi: style('brake', 'check', [-0.72, 'hands']),
  illumi: style('flick', 'brake', [-0.09, 'hands']),
  kalluto: style('glide', 'coil', [-1.54, 'feet']),
  hinrigh: style('chase', 'check', [0.27, 'hands']),
  hanzo: style('brake', 'measured', [-0.36, 'feet']),
  zakuro: style('chase', 'brake', [-0.93, 'hands']),
  melody: style('glide', 'glide', [-1.08, 'head']),
  basho: style('coil', 'brake', [0.96, 'hands']),
  luini: style('surge', 'flick', [-1.85, 'hands']),
  voconte: style('coil', 'flick', [-0.96, 'feet']),
  halkenburg: style('measured', 'glide', [-0.93, 'torso']),
} satisfies Record<RosterFighterId, Style>

export function exchangeStyle(id: FighterId): Style | undefined {
  return STYLES[id as RosterFighterId]
}

export function travelAt(tempo: Tempo, p: number): number {
  const [a, b] = TEMPO[tempo]
  const t = Math.max(0, Math.min(1, p)) * 3
  if (t <= 1) return a * t
  if (t <= 2) return a + (b - a) * (t - 1)
  return b + (1 - b) * (t - 2)
}

export function groundStrike(fighter: ArcadeFighter) {
  const attack = fighter.attack
  if (!attack || fighter.y !== 0 || attack.variant === 'air' || attack.variant === 'throw') return
  if (attack.kind === 'light' || attack.kind === 'heavy') return exchangeStyle(fighter.id)
}

export function missStep(
  fighter: ArcadeFighter,
  frames: { startup: number; active: number; recovery: number },
) {
  const attack = fighter.attack
  if (!attack || attack.confirmedHit || attack.confirmedBlock || attack.impacted) return fighter
  const tick = attack.frame - frames.startup - frames.active
  if (tick < 0 || tick >= frames.recovery) return fighter
  const profile = groundStrike(fighter)
  if (!profile?.miss) return fighter
  const distance = recoveryTravel(fighter, profile.miss)
  const at = (i: number) => travelAt(profile.entry, i / frames.recovery)
  const x = fighter.x + fighter.facing * distance * (at(tick + 1) - at(tick))
  return { ...fighter, x: Math.max(7, Math.min(93, x)) }
}

// Preserve the sum of the old linearly decaying impulses (n + 1)/2.
// Special slides, body crossings and retreat keep their own movement rules.
export function dashImpulse(fighter: ArcadeFighter, dash: import('./types').FighterDash) {
  const profile = exchangeStyle(fighter.id)
  if (!profile || dash.direction !== fighter.facing || dash.through || dash.lowDodge)
    return 1 - dash.frame / dash.frames
  const at = (i: number) => travelAt(profile.entry, i / dash.frames)
  return ((dash.frames + 1) / 2) * (at(dash.frame + 1) - at(dash.frame))
}

export function attackShares(fighter: ArcadeFighter, zone: FightNenZone, focus: number) {
  const cover = exchangeStyle(fighter.nenOwner ?? fighter.id)?.cover
  const guard = cover === zone ? (zone === 'torso' ? 'head' : 'torso') : cover
  const rest = (1 - focus) / (guard ? 4 : 3)
  const shares = { head: rest, torso: rest, hands: rest, feet: rest }
  shares[zone] = focus
  if (guard) shares[guard] = 2 * rest
  return shares
}

function recoveryTravel(fighter: ArcadeFighter, base: number) {
  return (fighter.attackDrive?.timing?.miss ?? base) * (fighter.attack?.kind === 'heavy' ? 1 : 0.42)
}
