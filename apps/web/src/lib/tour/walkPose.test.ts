import { describe, expect, it } from 'vitest'
import { walkFrameDelta } from './walkPose'

describe('walk frame time', () => {
  it('uses the full frame interval at normal frame rates', () => {
    expect(walkFrameDelta(100, 116)).toBe(0.016)
  })

  it('caps a delayed frame so movement and its observers advance together', () => {
    expect(walkFrameDelta(100, 475)).toBe(0.1)
    expect(walkFrameDelta(100, 99)).toBe(0)
  })
})
