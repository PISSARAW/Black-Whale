import { describe, it, expect } from 'vitest'
import { clashProfile, clashRoster, duelData } from './clash'
import { opening } from '$lib/clash/timing'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
describe('Clash discovery', () => {
  it('exposes complete, distinct profiles in each language', () => {
    const roster = clashRoster(null, 'en')
    expect(new Set(roster.map((f) => f.id)).size).toBe(FIGHTING_ROSTER.length)
    for (const f of roster) {
      const limited = clashProfile(f.id, [f.id], 'fr')
      expect(limited.moves.length, f.id).toBeGreaterThan(0)
      expect(limited.moves.every((move) => move.name === move.input)).toBe(true)
      for (const lang of ['en', 'fr'] as const) {
        const data = clashProfile(f.id, null, lang)
        expect(data.mechanic, f.id).toBeTruthy()
        expect(data.finisher, f.id).toBeTypeOf('string')
        expect(data.moves.length, f.id).toBeGreaterThan(0)
        expect(
          data.moves.every((m) => m.name && Number.isFinite(m.startup)),
          f.id,
        ).toBe(true)
        expect(new Set(data.moves.map((m) => m.slot)).size, f.id).toBe(data.moves.length)
      }
    }
    expect(roster.length).toBeGreaterThanOrEqual(40)
  })
  it('keeps hidden identities and techniques out of page data', () => {
    expect(() => clashProfile('chrollo', ['hisoka'], 'fr')).toThrow()
    expect(() => clashProfile('unknown', null, 'fr')).toThrow()
    const params = new URLSearchParams('fighter=chrollo&enemy=unknown')
    expect(duelData(params, [], 'fr').pair).toBeNull()
    expect(duelData(params, ['hisoka'], 'en').pair).toBeNull()
    const data = duelData(params, ['hisoka', 'kurapika'], 'en')
    expect(data.pair?.left.mechanic).toBeNull()
    expect(data.pair?.left.moves.length).toBeGreaterThan(0)
    expect(JSON.stringify(data)).not.toMatch(/chrollo|bungee|dowsing/i)
  })
  it('uses the requested matchup and computes both leads and a tie', () => {
    const pair = duelData(new URLSearchParams('fighter=hisoka&enemy=chrollo'), null, 'fr').pair!
    expect([pair.left.id, pair.right.id]).toEqual(['hisoka', 'chrollo'])
    expect(opening(5, 3, 0)).toEqual({ first: 'right', gap: 2 })
    expect(opening(5, 3, 2)).toEqual({ first: 'tie', gap: 0 })
    expect(opening(5, 3, 4)).toEqual({ first: 'left', gap: 2 })
  })
})
