import type { ArcadeFighter, FightSide } from './types'

export function teamEntry(actor: ArcadeFighter, side: FightSide): ArcadeFighter {
  return {
    ...structuredClone(actor),
    x: side === 'player' ? 7 : 93,
    y: 0,
    velocityY: 0,
    facing: side === 'player' ? 1 : -1,
    pose: 'idle',
    motion: undefined,
    bufferedAttack: null,
    blocking: false,
    guardFrames: 0,
  }
}
