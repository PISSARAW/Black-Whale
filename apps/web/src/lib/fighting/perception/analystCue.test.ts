import { describe, expect, it } from 'vitest'
import { createFightState } from '@black-whale/clash/fightState'
import { SENSE_BITS } from '@black-whale/clash/saiyuSenses'
import { activeAnalystCue } from './analystCue'

describe('activeAnalystCue', () => {
  it('returns null when no Level 2 perception source is active', () => {
    const state = createFightState('kurapika', 'hisoka')
    expect(activeAnalystCue(state, 'player', 'fr')).toBeNull()
  })

  it('identifies Gyo and Melody hearing without invented Leorio or Furykov analysis', () => {
    const gyoState = createFightState('kurapika', 'hisoka')
    gyoState.player.nen.gyo = true
    expect(activeAnalystCue(gyoState, 'player', 'fr')).toEqual({
      id: 'gyo',
      label: 'GYO · LECTURE',
    })

    const sonarState = createFightState('leorio', 'hisoka')
    sonarState.opponent.sonarRevealFrames = 60
    expect(activeAnalystCue(sonarState, 'player', 'en')).toBeNull()

    const furykovState = createFightState('furykov', 'hisoka')
    expect(activeAnalystCue(furykovState, 'player', 'fr')).toBeNull()

    const melodyState = createFightState('melody', 'hisoka')
    melodyState.player.hatsuEffects.senseSeals = SENSE_BITS.sight
    // Melody still perceives via hearing even when blinded by Mizaru
    expect(activeAnalystCue(melodyState, 'player', 'fr')).toEqual({
      id: 'melody',
      label: 'OUÏE · MELODY',
    })
  })
})
