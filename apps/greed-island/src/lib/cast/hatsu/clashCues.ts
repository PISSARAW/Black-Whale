import type { FighterId, FightState, MoveSlot } from '../../../../../web/src/lib/fighting/types'
import type { HatsuShot, EffectKind } from './sequences'
import { gonPaperWindup } from './gonAccent'
import { withBlinkyDebris, withYorknewBook } from './brigadeClashSetup'
import type { machiReattachment } from './machiPreview'

export type ClashAction =
  { move: MoveSlot } | 'ranged' | 'cookie' | 'emperor-time' | typeof machiReattachment

export type ClashCue = {
  actions: readonly ClashAction[]
  gap?: number
  seconds?: number
  wounded?: boolean
  zoom?: number
  firstActionFrame?: number
  prepare?: (state: FightState) => FightState
  cyclotronTurns?: number
}

const move = (slot: MoveSlot): ClashAction => ({ move: slot })
const neutral = move('neutralSpecial')
const forward = move('forwardSpecial')
const back = move('backSpecial')
const down = move('downSpecial')
const finisher = move('finisher')

function prepareHolyChain(state: FightState): FightState {
  return { ...state, player: { ...state.player, health: state.player.maxHealth - 32 } }
}

// Matching the actual commands is deliberate: roster membership does not imply
// that the corresponding Greed Island technique was implemented in Clash.
const cues: Readonly<Partial<Record<FighterId | 'gon', Partial<Record<EffectKind, ClashCue>>>>> = {
  gon: {
    impact: { actions: [neutral] },
    shot: { actions: ['ranged'], gap: 12, firstActionFrame: gonPaperWindup },
    blade: { actions: [forward], gap: 8 },
  },
  biscuit: { cookie: { actions: ['cookie'] } },
  hisoka: {
    gum: { actions: [neutral, forward], gap: 4.3 },
    texture: { actions: [down] },
  },
  bonolenov: {
    battleSpear: { actions: [neutral, forward], seconds: 4.3, gap: 7 },
    battlePlanet: { actions: [finisher], seconds: 4.5, gap: 25, zoom: 0.66 },
  },
  feitan: { sun: { actions: [neutral, finisher], wounded: true, gap: 9, seconds: 4.8, zoom: 0.6 } },
  franklin: { barrage: { actions: [neutral], gap: 13 } },
  kalluto: {
    search: { actions: [neutral, back], gap: 7, seconds: 4.4, zoom: 0.83 },
    paper: { actions: [neutral, forward], gap: 8, seconds: 4.4, zoom: 0.8 },
  },
  machi: {
    thread: { actions: [forward, down], gap: 5, seconds: 4.4 },
    reattach: { actions: ['machi-reattach'], gap: 4, seconds: 4.3, zoom: 0.75 },
  },
  phinks: { impact: { actions: [neutral, finisher], gap: 4.3, seconds: 4.2, cyclotronTurns: 3 } },
  shizuku: {
    vacuum: { actions: [neutral, back], gap: 20, seconds: 4.6, prepare: withBlinkyDebris },
    bloodVacuum: { actions: [forward, finisher], gap: 4.3, seconds: 4.2 },
  },
  chrollo: { book: { actions: [back, neutral], gap: 4.8, seconds: 4, prepare: withYorknewBook } },
  illumi: {
    needles: { actions: [neutral, forward], gap: 3.9, seconds: 4.4, zoom: 0.86 },
    needleDisguise: { actions: [back], seconds: 3.6 },
  },
  kurapika: {
    chain: { actions: [forward], gap: 8 },
    chainJail: { actions: [neutral], gap: 6.2, seconds: 4, zoom: 0.84 },
    holyChain: { actions: ['emperor-time', down], prepare: prepareHolyChain },
    judgmentChain: { actions: ['emperor-time', finisher], gap: 5.2, seconds: 4.1, zoom: 0.84 },
    scarlet: { actions: ['emperor-time'], seconds: 2.8 },
  },
  leorio: { portal: { actions: [neutral], gap: 9.2, seconds: 3.6, zoom: 0.82 } },
  melody: { music: { actions: [neutral], gap: 9, seconds: 4.1, zoom: 0.82 } },
}

export function clashCue(fighter: FighterId, shot: HatsuShot) {
  return cues[fighter]?.[shot.effect]
}
