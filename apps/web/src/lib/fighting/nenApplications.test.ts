import { expect, it } from 'vitest'
import { createFight } from '@black-whale/clash/engine'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { nenApplications } from '@black-whale/clash/nenApplications'
import { applyAuraContext } from '@black-whale/clash/nen'
import { EMPTY_INPUT } from '@black-whale/clash/types'

it.each(FIGHTING_ROSTER.map((f) => f.id))(
  '%s keeps personal conditions and bodily reinforcement separate',
  (id) => {
    const fighter = createFight(id, 'hisoka').player
    const basic = nenApplications(fighter)
    expect(basic.find((a) => a.id === 'strike')!.available).toBe(true)
    const sealed = { ...fighter, hatsuEffects: { ...fighter.hatsuEffects, hatsuStolen: 1 } }
    expect(nenApplications(sealed).find((a) => a.id === 'personal')!.available).toBe(false)
    expect(nenApplications(sealed).find((a) => a.id === 'strike')!.available).toBe(true)
    const exhausted = { ...fighter, auraExhausted: true }
    expect(nenApplications(exhausted).every((a) => !a.available)).toBe(true)
  },
)

it('never coats an absent weapon or creates a Hatsu for Theta and protects real supports', () => {
  const state = createFight('theta', 'hisoka')
  expect(nenApplications(state.player).find((a) => a.id === 'personal')!.available).toBe(false)
  expect(applyAuraContext(state.player, { ...EMPTY_INPUT, shu: true }).nen.shu).toEqual([])
  expect(applyAuraContext(state.opponent, { ...EMPTY_INPUT, shu: true }).nen.shu).toContain('cards')
  const disarmed = { ...state.opponent, weaponsConfiscated: true }
  expect(applyAuraContext(disarmed, { ...EMPTY_INPUT, shu: true }).nen.shu).toEqual([])
})
