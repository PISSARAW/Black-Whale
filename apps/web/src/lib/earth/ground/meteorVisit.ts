import * as THREE from 'three'
import { createCity, visibility } from '../../../routes/tour/meteor-city/city'
import { areaFor, starts, lanes, inside, eyeHeight } from '../../../routes/tour/meteor-city/walking'
import { createLighting } from '../../../../demos/sarasa/meteor-city/lighting'
import { LOCATIONS } from '../../../../demos/sarasa/meteor-city/locations'
import type { Original } from './originals'
import { sectors } from './sectors'

export async function meteorVisit(id: string) {
  const area = areaFor(id)
  const city = createCity()
  const model = await city.load(area)
  const [x, z, turn] = starts[id]!
  const place = LOCATIONS.find((p) => p.id === id)!
  function build(scene: THREE.Scene): Original {
    scene.add(model)
    const light = createLighting(scene)
    light.shadeModel(model)
    light.setLighting(place.light, model)
    return {
      source: 'meteor-city/' + id,
      names: sectors[id],
      at: [x, z, Math.PI + (turn * Math.PI) / 2],
      extent: area === 'city' ? 140 : 32,
      floor: (p) => eyeHeight(area, p.z) - 1.62,
      accepts: (p) => lanes[area].some((r) => inside(p, r)),
      frame(camera, v) {
        if (area === 'city') visibility(model, v)
        else {
          camera.near = Math.max(0.045, v.height - 3.85)
          camera.updateProjectionMatrix()
        }
      },
      dispose() {
        light.dispose()
        city.dispose()
      },
    }
  }
  return Object.assign(build, { cancel: city.dispose })
}
