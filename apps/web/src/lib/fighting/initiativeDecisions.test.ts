import { expect, it } from 'vitest'
import { duel, checkOpenings } from './openingTestCases'
import {
  encounterChoices,
  encounterNen,
  encounterStep,
} from '@black-whale/clash/encounterDecisions'
import { encounterTiming } from '@black-whale/clash/encounterRhythm'
import { motionOf } from '@black-whale/clash/fighterMovement'
import { FIRST_ARSENAL_AI } from '@black-whale/clash/arsenalAiFirst'
import { emptyBattleCantabile } from '@black-whale/clash/battleCantabileTypes'

const group = ['hisoka', 'chrollo', 'benjamin', 'biscuit', 'bonolenov'] as const
checkOpenings(group)
function openBook() {
  const s = duel('chrollo')
  s.opponent.chrolloBook = {
    pages: ['sun-and-moon', 'black-voice'],
    page: 0,
    open: true,
    bookmark: null,
  }
  s.opponent.ryuWindow = 4
  return s
}
it.each(group)('%s commits selectively in either direction', (id) => {
  for (const facing of [1, -1] as const) {
    const f = duel(id, 'hisoka', facing).opponent
    expect(encounterTiming(f)).toBeUndefined()
    f.ryuWindow = 4
    if (id === 'chrollo') f.chrolloBook = openBook().opponent.chrolloBook
    if (id === 'hisoka' || id === 'benjamin')
      f.motion = {
        ...motionOf(f),
        heldDirection: id === 'benjamin' ? facing : facing === 1 ? -1 : 1,
      }
    const timing = encounterTiming(f)
    expect(timing?.drive).toBeGreaterThan(0)
    expect(Math.sign(timing!.miss)).toBe(id === 'benjamin' ? 0 : -1)
  }
})
it('Hisoka alternates invitations, then chooses a direction for the existing link', () => {
  const state = duel('hisoka', 'biscuit')
  const first = (roll: number, gap = 7) => FIRST_ARSENAL_AI.hisoka({ state, roll, gap })[0]
  expect([first(0.1), first(0.4), first(0.8)]).toEqual(['neutralSpecial', 'lowLight', 'backHeavy'])
  state.opponent.ryuWindow = 5
  expect(encounterChoices(state, 5)?.[0]).toBe('backHeavy')
  state.bungeeGum = { owner: 'opponent', target: 'player', hidden: false, retracting: false }
  expect(encounterChoices(state, 5)).toEqual([])
  expect([first(0.1, 18), first(0.9, 18)]).toEqual(['forwardSpecial', 'backSpecial'])
})
it('Chrollo yields to the page plan when Sun is on the target', () => {
  const state = openBook()
  expect(encounterChoices(state, 5)?.[0]).toBe('lowLight')
  state.player.hatsuEffects.sunMark = 1
  expect(encounterChoices(state, 5)).toEqual([])
  expect(FIRST_ARSENAL_AI.chrollo({ state, gap: 5, roll: 0.2 })[0]).toBe('downSpecial')
})
it('Benjamin plants his feet and cannot borrow an absent inheritance', () => {
  const state = duel('benjamin')
  const f = state.opponent
  expect([10, 6].map((gap) => encounterStep(f, state.player, gap))).toEqual([1, 0])
  f.ryuWindow = 3
  expect(encounterChoices(state, 5)?.[0]).toBe('throw')
  f.hatsuEffects.baton = null
  expect(FIRST_ARSENAL_AI.benjamin({ state, roll: 0.6, gap: 14 })).toEqual(['forwardHeavy'])
})
it('Biscuit tests from distance, then commits her natural weight after guard', () => {
  const s = duel('biscuit')
  const f = s.opponent
  expect(encounterChoices(s, 10)?.[0]).toBe('forwardLight')
  f.ryuWindow = 3
  expect(encounterChoices(s, 5)?.[0]).toBe('lowLight')
  f.biscuitTrueForm = true
  expect(encounterTiming(f)?.miss).toBeGreaterThan(0)
  expect(encounterChoices(s, 5)?.[0]).toBe('standingHeavy')
})
it('Bonolenov extends the reprise only with Prologue and enough aura to focus', () => {
  const s = duel('bonolenov')
  const f = s.opponent
  f.ryuWindow = 4
  f.aura = 80
  expect(encounterChoices(s, 10)).toEqual([])
  f.battleCantabile = { ...emptyBattleCantabile(), prologue: true }
  expect(encounterChoices(s, 10)?.[0]).toBe('forwardHeavy')
  expect(encounterNen(s, 10)).toEqual({ aura: true, focusHands: true })
  f.aura = 0
  expect(encounterNen(s, 10)).toBeUndefined()
})
