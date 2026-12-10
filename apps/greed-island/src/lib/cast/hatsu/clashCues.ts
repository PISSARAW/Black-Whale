import type { FighterId, MoveSlot } from '../../../../../web/src/lib/fighting/types'
import type { HatsuShot, EffectKind } from './sequences'

export type ClashAction = { move: MoveSlot } | 'ranged' | 'cookie' | 'emperor-time'

export type ClashCue = {
  actions: readonly ClashAction[]
  gap?: number
  seconds?: number
  wounded?: boolean
  zoom?: number
}

const move = (slot: MoveSlot): ClashAction => ({ move: slot })
const neutral = move('neutralSpecial')
const forward = move('forwardSpecial')
const back = move('backSpecial')
const down = move('downSpecial')
const finisher = move('finisher')

// Matching the actual commands is deliberate: roster membership does not imply
// that the corresponding Greed Island technique was implemented in Clash.
const cues: Readonly<Partial<Record<FighterId | 'gon', Partial<Record<EffectKind, ClashCue>>>>> = {
  gon: {
    impact: { actions: [neutral] },
    shot: { actions: ['ranged'], gap: 12 },
    blade: { actions: [forward], gap: 8 },
  },
  biscuit: { cookie: { actions: ['cookie'] } },
  hisoka: {
    gum: { actions: [neutral, forward], gap: 4.3 },
    texture: { actions: [down] },
  },
  bonolenov: { music: { actions: [neutral, finisher], seconds: 5.2, gap: 25, zoom: 0.66 } },
  feitan: { sun: { actions: [neutral, finisher], wounded: true, gap: 9, seconds: 4.8, zoom: 0.6 } },
  franklin: { barrage: { actions: [neutral], gap: 13 } },
  kalluto: {
    search: { actions: [neutral, back], gap: 7, seconds: 4.4 },
    paper: { actions: [neutral, forward], gap: 8, seconds: 4.4 },
  },
  machi: { thread: { actions: [forward], gap: 5 } },
  phinks: { impact: { actions: [neutral, finisher], gap: 4.3, seconds: 4.2 } },
  shizuku: { vacuum: { actions: [forward, finisher], gap: 4.3, seconds: 4.2 } },
  chrollo: { book: { actions: [back, neutral], gap: 5, seconds: 4.0 } },
  illumi: { needles: { actions: [neutral], gap: 3.9 } },
  kurapika: {
    chain: { actions: [forward], gap: 8 },
    scarlet: { actions: ['emperor-time', forward], gap: 8 },
  },
  leorio: { portal: { actions: [neutral], gap: 10 } },
  melody: { music: { actions: [neutral], gap: 9 } },
}

export function clashCue(fighter: FighterId, shot: HatsuShot) {
  return cues[fighter]?.[shot.effect]
}
