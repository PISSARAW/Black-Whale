import { describe, expect, it } from 'vitest'
import { BLACK_VOICE_CONTACT_MS, blackVoiceEndsAt, blackVoiceMotion } from './blackVoice'

describe('Black Voice self-cast', () => {
  it('lets the antenna reach the arm before the automatic walk starts', () => {
    const castAt = 50_000
    const ends = blackVoiceEndsAt(castAt)
    expect(blackVoiceMotion(ends, castAt)).toEqual({ sinceCast: 0, active: false })
    expect(blackVoiceMotion(ends, castAt + BLACK_VOICE_CONTACT_MS - 1)?.active).toBe(false)
    expect(blackVoiceMotion(ends, castAt + BLACK_VOICE_CONTACT_MS)?.active).toBe(true)
    expect(ends - (castAt + BLACK_VOICE_CONTACT_MS)).toBe(10_000)
    expect(blackVoiceMotion(ends, ends)).toBeNull()
  })
})
