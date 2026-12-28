import { expect, it } from 'vitest'
import { InstancedMesh, Scene } from 'three'
import { catalogue } from '../../catalogue.server'
import { builder } from '../originals'
import { prepareSite } from '../shared'
import { environment } from '../environment'
import type { LocatedCity } from '../../urban/cache'

const ids = catalogue(null, true)
  .directory!.filter((e) => e.kind === 'city')
  .map((e) => Number(e.id.slice(3)))
it.each(ids)(
  'places street pedestrians on the original exterior of city %i',
  async (seed) => {
    const scene = new Scene()
    const build = (await prepareSite(seed)) ?? builder(seed)
    const model = build!(scene, seed, true)
    const env = environment(scene, { s: { seed } } as LocatedCity, { model })
    try {
      const mesh = scene.getObjectByName('street-pedestrians')
      expect(mesh).toBeInstanceOf(InstancedMesh)
    } finally {
      env.dispose()
      model.dispose()
    }
  },
  30000,
)
