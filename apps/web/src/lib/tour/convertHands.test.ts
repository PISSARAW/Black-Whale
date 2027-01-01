import { describe, expect, it } from 'vitest'
import type { Apparition } from './apparitions'
import { convertedAppearance, exchangeHands } from './convertHands'
import { EMPTY_WORLD } from './hatsu'
import {
  CONVERT_CONTACT_SECONDS,
  CONVERT_END_SECONDS,
  convertHandsAge,
  convertHandsInReach,
} from './ConvertHandsGesture'

describe('Convert Hands on a character', () => {
  it('exchanges the player and character appearances while keeping the latter in place', () => {
    const character = 'prince-halkenburg'
    const actor: Apparition = {
      id: `cast:${character}`,
      kind: 'avatar',
      spaceId: 'room',
      tierId: 'tier-1',
      at: [3, 5],
      y: 0,
      size: 0.42,
      colour: 0x8c785f,
      stage: 0,
      hidden: false,
      human: { identity: character, role: 'witness', dress: 'suit', pose: 'idle' },
    }
    const exchanged = exchangeHands(EMPTY_WORLD, character)
    const seen = convertedAppearance(actor, exchanged.body.convertedWith)
    expect(seen).toMatchObject({
      id: actor.id,
      at: actor.at,
      human: { identity: 'chrollo-lucilfer', pose: actor.human?.pose },
    })
    expect(actor.human?.identity).toBe(character)
    expect(convertedAppearance(actor, exchangeHands(exchanged, character).body.convertedWith)).toBe(
      actor,
    )
  })
})

describe('Convert Hands contact at uneven frame rates', () => {
  it.each([2.6, 3.1])('preserves one full-reach frame after a jump to %s seconds', (elapsed) => {
    expect(convertHandsAge(1.25, false)).toBe(1.25)
    expect(convertHandsAge(elapsed, false)).toBe(CONVERT_CONTACT_SECONDS)
    expect(convertHandsAge(elapsed + 0.1, true)).toBeCloseTo(elapsed + 0.1)
    expect(convertHandsAge(3.2, true)).toBeGreaterThan(CONVERT_END_SECONDS)
  })

  it('keeps the normal timing and contact distance', () => {
    expect(convertHandsAge(CONVERT_CONTACT_SECONDS, false)).toBe(CONVERT_CONTACT_SECONDS)
    expect(convertHandsAge(2, true)).toBe(2)
    expect(convertHandsInReach(1.02)).toBe(true)
    expect(convertHandsInReach(1.03)).toBe(false)
  })
})
