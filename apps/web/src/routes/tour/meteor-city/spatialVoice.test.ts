import { PerspectiveCamera, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { relativeVoice, response, voiceGain } from './spatialVoice'

it('turns the stereo field with the walker without moving the mouths', () => {
  const camera = new PerspectiveCamera()
  camera.position.set(1, 1.6, 3)
  const mouth = new Vector3(3, 1.3, 1)
  const right = relativeVoice(mouth, camera, false)
  expect(right.x).toBe(2)
  expect(right.z).toBe(-2)
  camera.rotation.y = Math.PI
  const left = relativeVoice(mouth, camera, false)
  expect(left.x).toBeCloseTo(-2)
  expect(left.z).toBeCloseTo(2)
  expect(left.length()).toBeCloseTo(right.length())
  expect(relativeVoice(mouth, camera, true).toArray()).toEqual([0, 0, -1])
})
it('attenuates with distance and fades out by the conversation radius', () => {
  expect(voiceGain(0)).toBe(1)
  expect(voiceGain(2)).toBeGreaterThan(voiceGain(4))
  expect(voiceGain(6)).toBeGreaterThan(voiceGain(7.5))
  expect(voiceGain(8)).toBe(0)
  expect(voiceGain(10)).toBe(0)
})
it('delays and diffuses the church reflections in stereo with a longer tail than other rooms', () => {
  const ir = response(24000, 'eglise', 0)
  const other = response(24000, 'eglise', 1)
  expect(ir.findIndex((v) => v !== 0)).toBe(1152)
  expect(ir[1152]).toBeGreaterThan(other[1152])
  expect(ir.length).toBeGreaterThan(response(24000, 'auditorium', 0).length)
  const energy = (start: number) => ir.slice(start, start + 4800).reduce((sum, v) => sum + v * v, 0)
  expect(energy(4800)).toBeGreaterThan(energy(24000))
  expect(energy(24000)).toBeGreaterThan(energy(48000))
})
