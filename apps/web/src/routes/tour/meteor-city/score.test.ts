import { it, expect } from 'vitest'
import { PerspectiveCamera } from 'three'
import { starts } from './walking'
import type { ListenerFrame } from './footfalls'
import { blend, musicDirector, themes, titles } from './score'

function setup() {
  const director = musicDirector()
  const v: ListenerFrame = {
    camera: new PerspectiveCamera(),
    place: 'decharge',
    area: 'city',
    motion: { grip: null, ground: 0, feet: 0, airborne: false, velocity: 0 },
    fast: false,
  }
  const tick = (time: number) => director(v, time)
  tick(0)
  return { tick, v }
}
it('covers every location and waits for a stable crossing', () => {
  const { tick, v } = setup()
  for (const place of Object.keys(starts)) expect(titles[themes[place]]).toBeTruthy()
  expect(tick(0.6)).toBe('comete')
  v.place = 'foret'
  expect(tick(1)).toBeUndefined()
  expect(tick(1.5)).toBe('foret')
})
it('reacts to sustained movement, not Shift alone, and holds a climbing cue after a grip', () => {
  const { tick, v } = setup()
  v.fast = true
  expect(tick(2)).toBe('comete')
  v.camera.position.z = 2
  expect(tick(3)).toBe('comete')
  v.camera.position.z = 7
  expect(tick(4.5)).toBe('cleaners')
  v.fast = false
  expect(tick(6)).toBe('cleaners')
  v.motion.grip = {
    start: { x: 0, z: 0, height: 0 },
    end: { x: 1, z: 0, height: 1 },
    duration: 1,
    elapsed: 0,
  }
  expect(tick(7)).toBe('serment')
  v.motion.grip = null
  expect(tick(14)).toBe('serment')
  expect(tick(16)).toBe('comete')
})
it('keeps quiet locations calm even while running', () => {
  const { tick, v } = setup()
  v.place = 'cimetiere'
  v.fast = true
  tick(1)
  v.camera.position.x++
  tick(2)
  v.camera.position.x++
  expect(tick(4)).toBe('tombes')
})
it('maintains total power across a crossfade even when interrupted', () => {
  const a = blend(1, 0, 0.32),
    b = blend(0, 1, 0.32)
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    expect(blend(a, 0, t) ** 2 + blend(b, 0, t) ** 2 + blend(0, 1, t) ** 2).toBeCloseTo(1)
  }
})
