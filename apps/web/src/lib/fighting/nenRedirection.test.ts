import { expect, it } from 'vitest'
import { createFightState } from '@black-whale/clash/fightState'
import { applyAuraContext, nenTacticalState } from '@black-whale/clash/nen'
import { advanceNenTransfer, requestNenTransfer } from '@black-whale/clash/nenTransfer'
import { nenTransferReadout } from './nenTransferReadout'
import { DEFENSIVE_KO_COST } from '@black-whale/clash/nenCombat/guardKo'
import { EMPTY_INPUT } from '@black-whale/clash/types'

const hands = { ...EMPTY_INPUT, aura: true, focusHands: true }
const feet = { ...EMPTY_INPUT, aura: true, focusFeet: true }
const guard = { ...EMPTY_INPUT, aura: true, guard: true, gyo: true }
const low = { ...guard, focusFeet: true }
const high = { ...guard, focusHead: true }
function fresh() {
  return createFightState('bill', 'gel').player
}

it('keeps outgoing Ryu on a manual switch and progresses under held inputs', () => {
  const start = applyAuraContext(fresh(), hands)
  let next = applyAuraContext(start, feet)
  expect(next.nen.ryu).toEqual(start.nen.ryu)
  const duration = next.nenTransfer!.duration
  for (let frame = 0; frame < duration; frame++) {
    next = applyAuraContext(next, feet)
    expect(next.nenTransfer?.age).toBe(frame)
    const previous = next.nen.ryu.feet!
    next = advanceNenTransfer(next, 1 / 60)
    expect(next.nen.ryu.feet).toBeGreaterThan(previous)
    expect(Object.values(next.nen.ryu).reduce((a, b) => a + b, 0)).toBeCloseTo(1)
  }
  expect(next.nen.ryu.feet).toBeCloseTo(0.76)
  expect(next.nenTransfer).toBeUndefined()
})

function movingKo() {
  const fighter = { ...fresh(), aura: 100 }
  return advanceNenTransfer(applyAuraContext(applyAuraContext(fighter, high), low), 1 / 60)
}

it('redirects a paid Ko from the actual distribution and charges once per change', () => {
  const moving = movingKo()
  const redirect = applyAuraContext(moving, high)
  expect(redirect.nen.ko).toBeNull()
  expect(redirect.nenTransfer?.from).toEqual(moving.nen.ryu)
  expect(redirect.aura).toBe(100 - 3 * DEFENSIVE_KO_COST)
  expect(applyAuraContext(redirect, high)).toEqual(redirect)
  const done = advanceNenTransfer(redirect, 1)
  expect(nenTacticalState(done)).toMatchObject({
    technique: 'ko',
    focusZone: 'head',
    focusShare: 1,
    exposedZones: expect.arrayContaining(['hands', 'feet', 'torso']),
  })
})

it('cancels the pending Ko when the guard is released into Ryu', () => {
  const released = applyAuraContext(movingKo(), hands)
  expect(released.nenTransfer?.ko).toBeFalsy()
  expect(advanceNenTransfer(released, 1).nen.ko).toBeNull()
})

it('updates a changed allocation even when the target zone stays the same', () => {
  const moving = applyAuraContext(applyAuraContext(fresh(), hands), feet)
  const shares = { head: 0.1, torso: 0.1, hands: 0.1, feet: 0.7 }
  const changed = requestNenTransfer(moving, { zone: 'feet', shares })
  expect(changed.nenTransfer?.to).toEqual(shares)
  expect(requestNenTransfer(changed, { zone: 'feet', shares })).toBe(changed)
})

it('reports only live shares and simulation time in both languages', () => {
  const moving = movingKo()
  const last = {
    ...moving,
    nenTransfer: { ...moving.nenTransfer!, age: moving.nenTransfer!.duration - 1 },
  }
  expect(nenTransferReadout(last, 'fr')).toEqual({
    label: 'Ko · jambes',
    current: Math.round(last.nen.ryu.feet! * 100),
    target: 100,
    time: '1 image',
  })
  expect(nenTransferReadout(last, 'en')).toMatchObject({ label: 'Ko · legs', time: '1 frame' })
  expect(nenTransferReadout(advanceNenTransfer(last, 1), 'fr')).toBeNull()
  expect(
    nenTransferReadout(applyAuraContext(last, { ...EMPTY_INPUT, zetsuIntent: true }), 'en'),
  ).toBeNull()
})
