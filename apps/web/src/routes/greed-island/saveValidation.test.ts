import { afterEach, describe, expect, it, vi } from 'vitest'
import { readAntokibaSave } from './antokibaSave'
import { restoreCityPose } from './cityMap'
import { gestures } from './course'

function read(value: unknown) {
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(value) })
  return readAntokibaSave()
}

describe('save validation', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('rejects unknown versions and stages', () => {
    expect(read({ version: 999, stage: 'town' })).toBeNull()
    expect(read({ version: 16, stage: 'missing' })).toBeNull()
  })

  it('restores only the progress belonging to the current contest', () => {
    const saved = {
      version: 16,
      watched: true,
      played: gestures[0],
      bookOpen: true,
      contestProgress: { turn: 1 },
    }
    expect(read({ ...saved, stage: 'january' })).toMatchObject({
      watched: false,
      played: null,
      bookOpen: false,
      contestProgress: { turn: 1 },
    })
    expect(read({ ...saved, stage: 'tournament' })).toMatchObject({
      watched: true,
      played: gestures[0],
      bookOpen: true,
      contestProgress: null,
    })
  })

  it('accepts finite coordinates only', () => {
    const pose = { city: 'antokiba', x: 1, z: 2, yaw: 0 }
    expect(restoreCityPose(pose)).toEqual(pose)
    for (const key of ['x', 'z', 'yaw']) {
      for (const bad of [NaN, Infinity, '0', null]) {
        expect(restoreCityPose({ ...pose, [key]: bad })).toBeNull()
      }
    }
  })
})
