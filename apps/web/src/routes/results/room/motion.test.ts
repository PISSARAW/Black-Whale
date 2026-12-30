import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { solve } from './arms'
import { movement, service, type Cue } from './motion'

const sample = (cue: Cue, age: number) => movement({ cue, time: age, age, voice: 0, look: 0 })

describe('bartender motion', () => {
  it('keeps both limb lengths constant even beyond the reach of either hand', () => {
    for (const side of [-1, 1]) {
      const shoulder = new Vector3(side * 0.218, 1.342, 0)
      for (const z of [0.1, 0.34, 1.3]) {
        const wrist = new Vector3(0, 1.1, z)
        const elbow = solve(shoulder, wrist, side)
        expect(elbow.distanceTo(shoulder)).toBeCloseTo(0.272, 5)
        expect(elbow.distanceTo(wrist)).toBeCloseTo(0.285, 5)
      }
    }
  })
  it('holds the glass still while stirring, then releases it to slide down the counter', () => {
    expect(service(0).z).toBeCloseTo(0.147)
    const hold = service(1.3)
    expect(hold.z).toBeCloseTo(0.333)
    expect(hold.stirring).toBe(1)
    expect(hold.left.weight).toBe(1)
    expect(hold.right.weight).toBe(1)
    expect(service(2.5).stirring).toBe(0)
    expect(service(3.2).left.weight).toBe(0)
    for (let i = 1; i <= 240; i++)
      expect(service(i / 60).z).toBeGreaterThanOrEqual(service((i - 1) / 60).z)
    expect(service(4).z).toBeCloseTo(0.725)
    expect(sample('rest', 0).order.z).toBeCloseTo(service(4).z)
  })
  it('reserves the towel and glasses adjustment for breaks in the conversation', () => {
    expect(sample('welcome', 0.7).left.weight).toBe(1)
    expect(sample('listen', 6).lean).toBeGreaterThan(0.1)
    expect(sample('listen', 6).rest.wipe).toBe(0)
    expect(sample('rest', 6).rest.wipe).toBe(1)
    expect(sample('rest', 15.8).right.point[1]).toBeGreaterThan(1.5)
    expect(sample('adjust', 0.3).rest.lift).toBe(0)
    expect(sample('adjust', 0.8).rest.lift).toBe(1)
    expect(sample('adjust', 1.4).rest.lift).toBe(0)
    expect(sample('reply', 0.75).right.weight).toBe(1)
  })
})
