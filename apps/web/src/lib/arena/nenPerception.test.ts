import { describe, expect, it } from 'vitest'
import { detectWithEn, NEN_TECHNIQUES } from '@black-whale/nen-engine'
import { combatReducer, initialCombatState } from '../combat/reducer'
import { clashAuraFlow } from '../combat/clashNen'
import { readAura } from '../combat/perception'
import {
  activePrinciples,
  createPlayerNen,
  focusPrinciple,
  signature,
  tacticalHint,
} from './nenPerception'
import { enCommand, shuCommand, standardNenCommand } from './nenCommands'

describe('Arena Nen perception', () => {
  it('gives each principle a distinct glyph and a bilingual combat hint', () => {
    const ids = NEN_TECHNIQUES.filter((id) => id !== 'on')
    expect(new Set(ids.map((id) => signature(id).path)).size).toBe(10)
    const { player } = initialCombatState()
    for (const id of ids) {
      expect(signature(id).seconds).toBeGreaterThan(0)
      expect(tacticalHint({ ...player, en: 8 }, id, true)).not.toBe(
        tacticalHint({ ...player, en: 8 }, id, false),
      )
    }
  })
  it('keeps ongoing aura sounds stable across simulation ticks', () => {
    const project = createPlayerNen()
    const { player } = initialCombatState()
    const held = project(player, false)
    expect(project({ ...player, aura: 12, position: [1, 3] }, false)).toBe(held)
    expect(project(player, true)).not.toBe(held)
    expect(project({ ...player, gyo: true }, true).gyo).toBe(true)
  })
  it('keeps En, Shu and their combined cost in sync with the referee', () => {
    const project = createPlayerNen()
    const game = { ...initialCombatState(), nenRules: 'clash' as const }
    const en = combatReducer(game, enCommand(null).action)
    expect(clashAuraFlow(en.player)).toBeCloseTo(-7.6)
    const linked = combatReducer(en, shuCommand(null, 'crate')!.action)
    const nen = project(linked.player, false)
    expect(nen.shu).toEqual(['crate'])
    expect(nen.en?.radius).toBe(8)
    expect(clashAuraFlow(linked.player)).toBeCloseTo(-11.6)
    const zetsu = combatReducer(linked, { type: 'MODE', side: 'player', mode: 'zetsu' })
    expect(project(zetsu.player, false)).toMatchObject({ shu: [], en: null })
    expect(activePrinciples(zetsu.player)).toEqual(['zetsu'])
    expect(combatReducer(zetsu, enCommand(null).action)).toBe(zetsu)
    expect(clashAuraFlow(zetsu.player)).toBe(10)
  })
  it('detects an invisible presence without reading the guard until Gyo', () => {
    const { player, opponent } = initialCombatState()
    const nen = createPlayerNen()({ ...player, en: 8 }, false)
    expect(
      detectWithEn({ at: [0, 0], nen }, [
        { at: [8, 0], id: 'near' },
        { at: [8.1, 0], id: 'far' },
      ]).map((p) => p.id),
    ).toEqual(['near'])
    const target = { ...opponent, in: true }
    expect(readAura({ ...player, en: 8 }, target).guard).toBeNull()
    expect(readAura({ ...player, gyo: true }, target).guard).toBe(target.guard)
  })
  it('releases Shu after looking away and uses the correct feedback for both commands', () => {
    expect(shuCommand(null, null)).toBeNull()
    expect(shuCommand('crate', null)?.action).toMatchObject({ objectId: 'crate', on: false })
    const { player } = initialCombatState()
    expect(standardNenCommand({ type: 'SHU', on: true, objectId: 'crate' }, player)).toEqual(
      shuCommand(null, 'crate'),
    )
    expect(standardNenCommand({ type: 'EN', radius: 8 }, player)).toEqual(enCommand(null))
    expect(enCommand(8).action).toMatchObject({ radius: null })
  })
  it('prioritises Ko over redistribution and reflects the pending guard shift', () => {
    const { player } = initialCombatState()
    const moving = {
      ...player,
      ryuShift: { attackShare: 0.7, guard: 'head' as const, remaining: 0.1 },
    }
    expect(tacticalHint(moving, 'ryu', true)).toContain('70%')
    const ko = { ...moving, ko: { zone: 'arms' as const, remaining: 2 } }
    expect(focusPrinciple(activePrinciples(ko), 'ryu-up')).toBe('ko')
  })
})
