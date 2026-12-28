import { joinery } from './street/joinery'
import { atmosphere } from './atmosphere'
import { canopy } from './street/canopy'
import { isCity } from './neighborhood/profiles'
import { neighborhood } from './neighborhood/scenery'
import { horizon, mappedExterior } from './horizon'
import { ACESFilmicToneMapping, type Scene, type WebGLRenderer } from 'three'
import type { LocatedCity } from '../urban/cache'
import type { Eye } from './render'
import type { Original } from './originals'
import { approachTerrain } from './approachTerrain'
import { finishes } from './finish'
import { localLife } from './life'
import { air } from './air'

function sheltered(v: Eye, model?: Original) {
  return !!(model?.indoor || v.inside || (model?.nav && !model.nav.outside))
}
export function environment(
  scene: Scene,
  city: LocatedCity,
  { model, cpu }: { model?: Original; cpu?: boolean } = {},
) {
  const blocks = model && !model.indoor ? neighborhood(scene, city.s.seed) : undefined
  const backdrop = horizon(scene, city.anchor, model)
  const approach = approachTerrain(city.anchor)
  scene.traverse((o) => {
    if (o.userData.streamsDetails) o.userData.earthSeed = city.s.seed
  })
  const surfaces = finishes(scene, city.s.seed, cpu)
  const street = isCity(city.s.seed) && !model?.indoor
  const trim = street ? joinery(scene, city.s.seed) : undefined
  const trees = street ? canopy(scene) : undefined
  const people = localLife(scene, city, model)
  const sky = atmosphere(scene)
  const particles = air(scene, city.s.seed)
  return {
    frame(renderer: WebGLRenderer, v: Eye) {
      const inside = sheltered(v, model)
      const dark = v.darkness ?? Number(!!v.night)
      renderer.toneMapping = ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.13 + 0.16 * dark
      trees?.frame(v.level ?? 100)
      blocks?.frame(v)
      sky(v)
      backdrop.frame()
      surfaces.frame(v, inside)
      people?.frame(v)
      particles.frame(v, inside)
    },
    overlay(renderer: WebGLRenderer, v: Eye) {
      if (!model || !city.anchor || !mappedExterior(model, city.anchor)) approach.paint(renderer, v)
    },
    dispose() {
      trim?.()
      trees?.dispose()
      blocks?.dispose()
      backdrop.dispose()
      particles.dispose()
      people?.dispose()
      surfaces.dispose()
      approach.dispose()
    },
  }
}
