import { describe, expect, it } from 'vitest'
import type { Apparition } from './apparitions'
import { convertedAppearance, exchangeHands } from './convertHands'
import { EMPTY_WORLD } from './hatsu'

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
