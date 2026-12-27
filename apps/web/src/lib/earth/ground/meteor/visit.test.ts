import { expect, it } from 'vitest'
import { Scene, PerspectiveCamera } from 'three'
import { church } from './church'
import { street, itinerary } from './visit'
import { indoor } from '../exterior'
import { meteor } from '../originals'

it('connects the dump, neighbourhood and nave along the same street', () => {
  for (let z = -510; z <= 440; z++) expect(street({ x: 0, z: z / 10 }, true)).toBe(true)
  for (const key of ['quartier', 'abords', 'decharge']) {
    for (const stop of itinerary(key, true)) expect(street(stop, true)).toBe(true)
  }
  expect(street({ x: 2, z: -36.9 }, true)).toBe(false)
  expect(street({ x: 3, z: 25 }, true)).toBe(false)
})
it('keeps the flashback out of earlier chapters', () => {
  const scene = new Scene()
  const city = meteor(scene, 60, false)
  try {
    expect(city.stops).toEqual([])
    expect(scene.getObjectByName('abords')).toBeUndefined()
    expect(scene.getObjectByName('decharge')).toBeUndefined()
    expect(city.accepts({ x: 0, z: 16 })).toBe(false)
  } finally {
    city.dispose()
  }
})
it('opens each church room on its own floor and returns outside for flight', () => {
  const scene = new Scene()
  const site = church(scene, 61, true)
  const camera = new PerspectiveCamera()
  try {
    expect(site.stops?.map((s) => s.label[1])).toEqual([
      'Parvis',
      'Nef',
      'Auditorium',
      'Salle audiovisuelle',
      'Salle de répétition',
    ])
    for (const stop of site.stops!) {
      expect(site.accepts(stop)).toBe(true)
      expect(indoor(61, '', stop)).toBe(stop.z !== -17)
      const height = site.floor!(stop) + 1.65
      expect(height).toBeCloseTo(stop.label[0] === 'Auditorium' ? 4.674 : 1.65)
      const eye = { ...stop, height, walked: 0, roll: 0, pitch: 0, rain: false }
      site.frame!(camera, eye)
      expect(scene.getObjectByName('meteor-streets')!.visible).toBe(stop.x === 0)
      site.frame!(camera, { ...eye, height: 24 })
      expect(scene.getObjectByName('meteor-streets')!.visible).toBe(true)
      expect(camera.position.x).toBeCloseTo(0)
    }
  } finally {
    site.dispose()
  }
})
