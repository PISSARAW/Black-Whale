import { cpuRendering } from '../budget'
import { isCity } from './neighborhood/profiles'
import { align } from './geography'
import { mappedExterior } from './horizon'
import { resize } from './resolution'
import { environment } from './environment'
import type { LocatedCity } from '../urban/cache'
import { PCFShadowMap, Color, Fog, Light, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { SiteBuilder } from './shared'
import { builder } from './originals'
import type { Eye } from './render'
import type { Space } from './move'
import type { Visitor } from './arrival'
import { smooth, descentView } from '../urban/approach'

export function originalView(
  canvas: HTMLCanvasElement,
  city: LocatedCity,
  options: { late: boolean; v: Visitor; space: Space; site?: SiteBuilder },
) {
  const id = city.s.seed
  const build = options.site ?? builder(id)
  if (!build) return
  const gl = canvas.getContext('webgl2', { antialias: true })
  if (!gl) {
    options.site?.cancel?.()
    return
  }
  const scene = new Scene()
  const model = build(scene, id, options.late)
  const street = isCity(id) && !model.indoor
  const [x, z, yaw] = model.at
  Object.assign(options.v, { x, z, yaw })
  options.space.accepts = model.accepts
  options.space.floor = model.floor ?? (() => 0)
  canvas.dataset.source = model.source
  const camera = new PerspectiveCamera(65, 1, 0.045, 18000)
  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: true })
  model.nav?.bind(options.v, renderer, camera)
  renderer.localClippingEnabled = true
  if (scene.children.some((o) => o instanceof Light && o.castShadow)) {
    renderer.shadowMap.type = PCFShadowMap
    renderer.shadowMap.enabled = !cpuRendering(gl)
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
  }
  const world = environment(scene, city, { model, cpu: cpuRendering(gl) })
  const skyMesh = scene.getObjectByName('earth-sky')
  const lights = scene.children
    .filter((l): l is Light => l instanceof Light)
    .map((l) => ({ l, intensity: l.intensity }))
  const sky = (scene.background as Color).clone()
  const fog = new Fog(sky, 25, 150)
  scene.fog = fog
  const dusk = new Color(0x14233b),
    cloud = new Color(0x8c999d)
  function weather(v: Eye) {
    const wet = v.mist ?? Number(v.rain)
    fog.color
      .copy(sky)
      .lerp(cloud, v.mist ?? Number(v.rain))
      .lerp(dusk, v.darkness ?? Number(!!v.night))
    scene.background = fog.color
    fog.near = v.height * 0.95 + 10
    fog.far = v.height * 2 + (42 * wet + (1 - wet) * Math.min(860, model.extent * 1.6))
    if (model.extent > 4000) {
      fog.near = v.height * 1.25 + 75
      fog.far = v.height * 4 + (900 - 720 * wet)
    }
  }
  function registerTerrain(v: Eye) {
    const anchor = city.anchor
    if (anchor?.region.layers && mappedExterior(model, anchor) && (v.level ?? 100) < 36) {
      const previous = camera.position.y
      align(camera, anchor, { model, level: v.level ?? 100 })
      const lift = camera.position.y - previous
      fog.near += lift
      fog.far += lift * 2
      skyMesh?.position.copy(camera.position)
    }
  }
  return {
    accepts: model.accepts,
    extent: model.extent,
    names: model.names,
    stops: model.stops,
    nav: model.nav,
    look: model.look,
    paint(v: Eye) {
      if (!resize(renderer, camera, v.level)) return
      for (const { l, intensity } of lights)
        l.intensity = intensity * (1 - 0.78 * (v.darkness ?? Number(!!v.night)))
      weather(v)
      camera.position.set(v.x, v.height, v.z)
      const ground = streetLens(camera, v, street)
      camera.rotation.set(-v.pitch, v.yaw + Math.PI, v.roll * (1 - 0.68 * ground), 'YXZ')
      model.frame?.(camera, v)
      registerTerrain(v)
      world.frame(renderer, v)
      renderer.render(scene, camera)
      world.overlay(renderer, v)
      model.nav?.after()
    },
    destroy() {
      world.dispose()
      model.dispose()
      renderer.dispose()
    },
  }
}
export function originalFlight(rise: number, extent: number) {
  const height = Math.expm1((Math.log1p(rise) * Math.log1p(extent)) / Math.log(1401))
  return { rise: height, lag: 0, pitch: Math.atan2(height, 5 + smooth(0, 40, height) * 2) }
}

// Keep the avenue in view from above the roofs down to the pedestrian overlook.
// Both ends share the street camera, so reversing at any altitude follows the same path.
export function avenueFlight(level: number, extent: number) {
  const t = Math.max(0, Math.min(1, (level - 20) / 80))
  const rise = Math.expm1(Math.log1p(extent * 2.25) * (1 - t))
  const lookAhead = 33 + 32 * smooth(0, 115, rise)
  return { rise, lag: 0, pitch: Math.atan2(rise, lookAhead) }
}
export function cameraPath(level: number, span: number, avenue = false) {
  if (avenue && span) return avenueFlight(level, span)
  const curve = descentView(level)
  return span ? originalFlight(curve.rise, span) : curve
}

function streetLens(camera: PerspectiveCamera, v: Eye, street: boolean) {
  const ground = street && !v.inside ? smooth(78, 100, v.level ?? 100) : 0
  const zoom = 1 + ground * (camera.aspect < 0.72 ? 0.12 : 0.045)
  if (camera.zoom !== zoom) {
    camera.zoom = zoom
    camera.updateProjectionMatrix()
  }
  return ground
}
