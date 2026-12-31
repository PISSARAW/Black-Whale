import { describe, expect, it } from 'vitest'
import {
  dealTheGame,
  settle,
  sheWillNotPlay,
  theEyesTakeYou,
  type MorenaGame,
} from '../src/index.js'

describe('the seats that pay out after the last card', () => {
  /** A hand one card from the end, with whatever is being tested seated at it. */
  const settling = (game: Partial<MorenaGame>): MorenaGame => ({
    ...dealTheGame({ marked: null }),
    phase: 'settling',
    hand: ['yes'],
    ...game,
  })

  it('kills Morena when the vow kills the guest and the cat is in the corner', () => {
    const struck = settle(settling({ riders: ['sworn'], technique: 'resurrection' }))
    expect(struck.aftermath).toContain('sworn-struck')
    expect(struck.aftermath).toContain('avenged')
  })

  it('leaves the cat nothing to do where nobody died', () => {
    const alive = settle(settling({ technique: 'resurrection' }))
    expect(alive.aftermath).not.toContain('avenged')
    // And a death with no cat at the table is a death and nothing else.
    const unavenged = settle(settling({ riders: ['sworn'] }))
    expect(unavenged.aftermath).toContain('sworn-struck')
    expect(unavenged.aftermath).not.toContain('avenged')
  })

  it('lets her stand up rather than recruit somebody who is spending their life', () => {
    const standing = sheWillNotPlay(dealTheGame())
    expect(standing.phase).toBe('over')
    expect(standing.verdict).toBe('cancelled')
    expect(standing.ending).toBe('abandoned')
    expect(standing.aftermath).toEqual(['unaffordable'])
    // Nothing was narrowed and nobody said anything: she is the one who left.
    expect(standing.manipulated).toBe(false)
    // And a hand that is already over is not stood up from twice.
    const over = settle(settling({}))
    expect(sheWillNotPlay(over)).toBe(over)
  })

  it('collects the year, and pays whatever the guest brought that answers a death', () => {
    const burnt = theEyesTakeYou(dealTheGame())
    expect(burnt.aftermath).toEqual(['burnt-out'])

    const covered = theEyesTakeYou(
      dealTheGame({ marked: null, technique: 'resurrection', bookmark: 'guardian' }),
    )
    expect(covered.aftermath).toEqual(['burnt-out', 'avenged', 'stood-in'])
  })

  it('sits the double in the chair when the vow is what killed the guest', () => {
    const struck = settle(settling({ riders: ['sworn'], technique: 'guardian' }))
    expect(struck.aftermath).toContain('sworn-struck')
    expect(struck.aftermath).toContain('stood-in')
  })

  it('pays the pestering beast whatever this table did with its own Yes', () => {
    for (const hand of [['yes'], ['no'], ['x']] as const) {
      const played = settle(settling({ hand: [...hand], riders: ['solicited'] }))
      expect(played.aftermath).toContain('solicited')
    }
  })
})
