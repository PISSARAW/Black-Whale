import { expect, it } from 'vitest'
import {
  attackShares,
  dashImpulse,
  exchangeStyle,
  travelAt,
} from '@black-whale/clash/exchangeStyle'
import { advanceFighterAttack, startFighterAttack } from '@black-whale/clash/fighterAttacks'
import { createFight } from '@black-whale/clash/engine'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { COMBAT_ROUTES } from '@black-whale/clash/combatRoutes'
import { moveForSlot } from '@black-whale/clash/movesets'
import { attackData } from '@black-whale/clash/frameData'
import type { FighterId } from '@black-whale/clash/types'

const ids = FIGHTING_ROSTER.map((f) => f.id)
it('keeps forty different basic lesson sets and forty different ground rhythms', () => {
  const sets = ids.map((id) =>
    COMBAT_ROUTES.filter((r) => r.id === id + ':' + r.kind).map((r) => r.moves),
  )
  expect(sets.every((r) => r.length === 4)).toBe(true)
  expect(new Set(sets.map((r) => JSON.stringify(r))).size).toBe(40)
  expect(
    new Set(
      ids.map((id) => {
        const { entry, strike } = exchangeStyle(id)!
        return [
          travelAt(entry, 1 / 3),
          travelAt(entry, 2 / 3),
          travelAt(strike, 1 / 3),
          travelAt(strike, 2 / 3),
        ].join()
      }),
    ).size,
  ).toBe(40)
})

function heavy(id: FighterId, facing: 1 | -1) {
  const fighter = { ...createFight(id, 'bill').player, x: 50, facing }
  const move = moveForSlot(id, 'standingHeavy')!
  return startFighterAttack({
    fighter,
    kind: 'heavy',
    moveId: move.id,
    variant: move.variant,
    auraCharged: false,
    concealed: false,
  })
}

it.each(ids)('%s keeps reach, mirrors missed heavies and plants on contact', (id) => {
  for (const facing of [1, -1] as const) {
    let f = heavy(id, facing)
    const data = attackData('heavy', f)
    for (let i = 0; i < data.startup + data.active - 1; i++) f = advanceFighterAttack(f)
    expect(f.x).toBeCloseTo(50 + facing * data.lunge)
    const contact = f.x
    let blocked = {
      ...f,
      attack: { ...f.attack!, confirmedBlock: true, impacted: true },
    } as typeof f
    for (let i = 0; i < data.recovery; i++) {
      f = advanceFighterAttack(f)
      blocked = advanceFighterAttack(blocked)
    }
    expect(f.x).toBeCloseTo(contact + facing * exchangeStyle(id)!.miss)
    expect(blocked.x).toBeCloseTo(contact)
  }
})
it.each(ids)('%s keeps dash distance and the total Ryu budget', (id) => {
  const f = createFight(id, 'bill').player
  const dash = { frames: 17, direction: f.facing, peak: 90, frame: 0 }
  const impulses = Array.from({ length: 17 }, (_, frame) => dashImpulse(f, { ...dash, frame }))
  expect(Math.min(...impulses)).toBeGreaterThan(0)
  expect(impulses.reduce((a, b) => a + b)).toBeCloseTo(9)
  for (const zone of ['head', 'hands', 'feet', 'torso'] as const) {
    const shares = attackShares(f, zone, 0.72)
    expect(shares[zone]).toBe(0.72)
    expect(Object.values(shares).reduce((a, b) => a + b)).toBeCloseTo(1)
  }
})
