import { describe, expect, it } from 'vitest'
import type { FightImpact } from '@black-whale/clash/types'
import type { ReplayPacket } from '@black-whale/clash/fightReplayTypes'
import { lastExchange, pulseStrength } from './duelReview'
import { restoreControls } from './duelPreferences'
import { syllabus } from './lessonRecord'
import { fullFightReading } from './readingLimit'

describe('Clash review and presentation', () => {
  it('finds the closing six seconds even when inputs take no time', () => {
    const packets = [1, 1, 1, 1, 1, 0, 1, 1, 1, 0].map((dt): ReplayPacket => [dt, 0, 0, []])
    expect(lastExchange({ packets })).toBe(2)
    expect(lastExchange({ packets }, 20)).toBe(0)
    expect(lastExchange({ packets: [] })).toBe(0)
  })
  it('keeps hidden and avoided impacts silent and separates guards from finishers', () => {
    const touch = (flags: Partial<FightImpact>) =>
      pulseStrength({ damage: 8, ...flags } as FightImpact)
    expect(touch({ concealed: true, critical: true })).toBe(0)
    expect(touch({ avoided: true })).toBe(0)
    expect(touch({ blocked: true })).toBeLessThan(touch({}))
    expect(touch({ critical: true })).toBeGreaterThan(touch({}))
  })
  it('does not silently enable accessibility options from malformed storage', () => {
    expect(restoreControls({ scale: -2, vibration: 1 as unknown as boolean })).toEqual(
      restoreControls(null),
    )
    expect(restoreControls({ scale: 0.9, left: true })).toMatchObject({ scale: 0.9, left: true })
  })
  it('tracks a completed exercise once and advances past it', () => {
    const first = syllabus(fullFightReading, []).next!
    const next = syllabus(fullFightReading, [first.id, first.id])
    expect(next.completed).toBe(1)
    expect(next.next?.id).not.toBe(first.id)
  })
})
