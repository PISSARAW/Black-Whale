import { describe, expect, it } from 'vitest'
import { advanceCareer, reward, standing } from './career'
import { freshArenaProfile, loadArenaProfile, saveArenaProfile } from './profile'

describe('solo career', () => {
  it('credits existing bouts without changing mastery or mission unlocks', () => {
    const old = freshArenaProfile()
    old.mastery.ryu = 8
    old.unlocked.push('test')
    old.bouts = 12
    old.wins = 6
    expect(standing(old)).toMatchObject({ xp: 210, level: 3, cleared: [], streak: 0 })
    expect(old.mastery.ryu).toBe(8)
    expect(old.unlocked).toContain('test')
  })
  it('awards each trial medal once, persists it and retains the best streak after a loss', () => {
    const first = advanceCareer(undefined, true, 'capture')
    const second = advanceCareer(first, true, 'capture')
    const career = advanceCareer(second, false, 'escape')
    expect(first.streak).toBe(1)
    let value = ''
    const storage = {
      getItem: () => value,
      setItem: (_key: string, raw: string) => {
        value = raw
      },
    }
    const profile = { ...freshArenaProfile(), bouts: 3, wins: 2, career }
    expect(saveArenaProfile(storage, profile)).toBe(true)
    expect(standing(loadArenaProfile(storage))).toMatchObject({
      xp: 85,
      streak: 0,
      best: 2,
      cleared: ['capture'],
    })
  })
  it('shows a promotion and bonus only on first success', () => {
    const before = { ...freshArenaProfile(), bouts: 2, wins: 2 }
    const after = { ...before, bouts: 3, wins: 3, career: advanceCareer(undefined, true, 'escape') }
    expect(reward(before, after, true)).toContain('+50 XP · Nouvelle médaille · ↑ Niveau 2')
    expect(reward(after, { ...after, bouts: 4, wins: 4 }, false)).toMatch(/^\+25 XP · Level 2/)
  })
  it('ignores malformed counters, repeated medals and unknown objectives', () => {
    const value = {
      ...freshArenaProfile(),
      bouts: -2,
      wins: 4,
      career: { streak: '3', best: null, cleared: ['capture', 'capture', 'fake'] },
    }
    const loaded = loadArenaProfile({ getItem: () => JSON.stringify(value), setItem: () => {} })
    expect(standing(loaded)).toMatchObject({ xp: 25, streak: 0, best: 0, cleared: ['capture'] })
  })
  it('keeps leveling beyond the last title', () => {
    expect(standing({ ...freshArenaProfile(), bouts: 500 })).toMatchObject({
      level: 51,
      title: ['Maître', 'Master'],
      next: undefined,
    })
  })
})
