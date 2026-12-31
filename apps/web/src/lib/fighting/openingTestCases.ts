import { expect, it } from 'vitest'
import { beginFight, createFight, performMove, tickFight } from '@black-whale/clash/engine'
import { fightImpactPunctuation } from '@black-whale/clash/fightImpactPunctuation'
import { combatRoute } from '@black-whale/clash/combatRoutes'
import { EMPTY_INPUT, type FighterId } from '@black-whale/clash/types'

export function duel(id: FighterId, other: FighterId = 'hisoka', facing: 1 | -1 = -1) {
  const s = beginFight(createFight(other, id, { mode: 'versus-ai' }))
  s.opponent = { ...s.opponent, x: 50, facing }
  s.player = { ...s.player, x: 50 + facing * 10, facing: facing === 1 ? -1 : 1 }
  return s
}
export function checkOpenings(group: readonly FighterId[]) {
  it('separates the five confirms and reserves accents for actual physical hits', () => {
    const confirms = group.map((id) => combatRoute(id + ':confirm').moves.join())
    expect(new Set(confirms).size).toBe(5)
    const hit = {
      kind: 'light',
      blocked: false,
      critical: false,
      counterHit: false,
      punish: false,
      knockdown: false,
      wallSplat: false,
      zone: 'torso',
    } as const
    const guard = { ...hit, blocked: true }
    const accents = group.map((id) => {
      const move = id + ':standingLight'
      expect(fightImpactPunctuation(guard, move)).toEqual(fightImpactPunctuation(guard))
      expect(fightImpactPunctuation(hit, id + ':neutralSpecial')).toEqual(
        fightImpactPunctuation(hit),
      )
      return fightImpactPunctuation(hit, move).thumpHz
    })
    expect(new Set(accents).size).toBe(5)
  })

  for (const id of group)
    for (const other of group.filter((x) => x !== id)) {
      it.each([1, -1] as const)(id + ' vs ' + other + ' opening, facing %s', (facing) => {
        let s = duel(id, other, facing)
        for (let i = 0; i < 120 && s.phase === 'fighting'; i++) {
          const input = { ...EMPTY_INPUT, left: facing === 1, right: facing === -1 }
          if (i === 22 || i === 72)
            s = performMove({ state: s, side: 'player', action: 'light', input })
          s = tickFight(s, input, { dt: 1 / 60, ai: true })
        }
        expect(s.frame).toBeGreaterThan(0)
        for (const f of [s.player, s.opponent]) {
          expect(f.x).toBeGreaterThanOrEqual(7)
          expect(f.x).toBeLessThanOrEqual(93)
          expect(f.aura).toBeGreaterThanOrEqual(0)
          expect(Number.isFinite(f.health)).toBe(true)
        }
      })
    }
}
