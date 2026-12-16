import { Group, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { initialCombatState, type CombatEvent } from '../combat/types'
import { step, createLocomotion } from '../tour/humanSceneCarry'
import { exchangeMotion, visibleExchange } from './exchangeMotion'

const event: CombatEvent = {
  at: 1,
  attacker: 'player',
  zone: 'head',
  impact: 'clean',
  points: 1,
  technique: 'strike',
}
const duel = { ...initialCombatState(), clock: 1, lastEvent: event }

describe('Arena contact samples', () => {
  it('extends only visible attacks and withdraws after contact', () => {
    const view = initialCombatState()
    view.opponent.intent = { zone: 'arms', remaining: 0.07, targetAt: [0, 0] }
    expect(exchangeMotion(visibleExchange(view, true), 'opponent')).toEqual({ motion: 'idle' })
    expect(exchangeMotion(view, 'opponent').contact).toMatchObject({ extension: 0.5 })
    expect(exchangeMotion(duel, 'player').contact).toMatchObject({ extension: 1 })
    expect(exchangeMotion({ ...duel, clock: 1.2 }, 'player').contact).toMatchObject({
      kind: 'strike',
    })
    expect(exchangeMotion({ ...duel, clock: 1.3 }, 'player')).toEqual({ motion: 'idle' })
  })

  it('freezes on contact and releases on combat time', () => {
    const peak = exchangeMotion(duel, 'opponent')
    expect(peak.contact).toMatchObject({ kind: 'recoil', zone: 'head', strength: 0.8 })
    expect(exchangeMotion({ ...duel, hitstop: 0.05 }, 'opponent')).toEqual(peak)
    expect(exchangeMotion({ ...duel, clock: 1.4 }, 'opponent')).toEqual({ motion: 'idle' })
    expect(exchangeMotion(initialCombatState(), 'opponent')).toEqual({ motion: 'idle' })
  })

  it('separates parries, misses, criticals and knockdowns', () => {
    function response(change: Partial<CombatEvent>) {
      return exchangeMotion({ ...duel, lastEvent: { ...event, ...change } }, 'opponent')
    }
    expect(response({ impact: 'miss' })).toEqual({ motion: 'idle' })
    expect(response({ impact: 'blocked', parried: true }).contact).toMatchObject({
      kind: 'brace',
      strength: 0.35,
    })
    expect(response({ impact: 'critical', zone: 'legs' }).contact).toMatchObject({
      zone: 'legs',
      strength: 1.3,
    })
    expect(response({ impact: 'knockdown' })).toEqual({ motion: 'down' })
  })

  it.each([true, false])('passes the contact through scene motion (pinned %s)', (humanPinned) => {
    const contact = exchangeMotion(duel, 'player').contact
    const held = {
      root: new Group(),
      humanPinned,
      humanLocomotion: createLocomotion(),
      at: [0, 0] as const,
      y: 0,
      contact,
    }
    const frame = step(held, { position: new Vector3() }, { seconds: 1, delta: 0.016 })
    expect(frame?.layer?.contact).toBe(contact)
  })
})
