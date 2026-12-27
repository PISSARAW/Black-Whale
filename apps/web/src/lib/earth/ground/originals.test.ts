import { Scene } from 'three'
import { expect, it } from 'vitest'
import { builder } from './originals'

it.each([
  [60, 'meteor-city/quartier'],
  [61, 'meteor-city/abords'],
  [62, 'meteor-city/decharge'],
  [63, 'tome-0/village'],
  [64, 'tome-0/village'],
  [65, 'tome-0/nancha'],
  [131, 'tome-0/study'],
  [67, 'greed-island/route'],
  [68, 'greed-island/antokiba'],
  [70, 'greed-island/masadora'],
  [71, 'greed-island/route'],
] as const)('opens %i on a walkable path in %s', (id, source) => {
  const scene = new Scene()
  const model = builder(id)!(scene, id, true)
  try {
    expect(model.source).toBe(source)
    expect(scene.getObjectByProperty('isMesh', true)).toBeDefined()
    const [x, z, yaw] = model.at
    expect(model.accepts({ x, z })).toBe(true)
    expect(model.accepts({ x: x + Math.sin(yaw) * 0.3, z: z + Math.cos(yaw) * 0.3 })).toBe(true)
  } finally {
    model.dispose()
  }
})
