import {
  ACESFilmicToneMapping,
  Color,
  Fog,
  Light,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three'
import type { SiteBuilder } from './shared'
import { builder } from './originals'
import type { Eye } from './render'
import type { Space } from './move'
import type { Visitor } from './arrival'
import { smooth } from '../urban/approach'

export function originalView(
  canvas: HTMLCanvasElement,
  id: number,
  options: { late: boolean; v: Visitor; space: Space; site?: SiteBuilder },
) {
  const build = options.site ?? builder(id)
  if (!build) return
  const gl = canvas.getContext('webgl2', { antialias: true })
  if (!gl) {
    options.site?.cancel?.()
    return
  }
  const scene = new Scene()
  const model = build(scene, id, options.late)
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
    renderer.shadowMap.enabled = true
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
  }
  if (model.source.startsWith('meteor-city')) {
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.17
  }
  const lights = scene.children
    .filter((l): l is Light => l instanceof Light)
    .map((l) => ({ l, intensity: l.intensity }))
  const sky = (scene.background as Color).clone()
  const fog = new Fog(sky, 25, 150)
  scene.fog = fog
  function weather(v: Eye) {
    fog.color.copy(sky)
    if (v.night) fog.color.set(0x14233b)
    else if (v.rain) fog.color.set(0x8c999d)
    scene.background = fog.color
    fog.near = v.height * 0.95 + 10
    fog.far = v.height * 2 + (v.rain ? 42 : Math.min(860, model.extent * 1.6))
    if (model.extent > 4000) {
      fog.near = v.height * 1.25 + 75
      fog.far = v.height * 4 + (v.rain ? 180 : 900)
    }
  }
  return {
    extent: model.extent,
    names: model.names,
    stops: model.stops,
    nav: model.nav,
    look: model.look,
    paint(v: Eye) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      if (canvas.width !== w || canvas.height !== h) {
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
      }
      for (const { l, intensity } of lights) l.intensity = intensity * (v.night ? 0.22 : 1)
      weather(v)
      camera.position.set(v.x, v.height, v.z)
      camera.rotation.set(-v.pitch, v.yaw + Math.PI, v.roll, 'YXZ')
      model.frame?.(camera, v)
      renderer.render(scene, camera)
      model.nav?.after()
    },
    destroy() {
      model.dispose()
      renderer.dispose()
    },
  }
}
export function originalFlight(rise: number, extent: number) {
  const height = Math.expm1((Math.log1p(rise) * Math.log1p(extent)) / Math.log(1401))
  return { rise: height, lag: 0, pitch: Math.atan2(height, 5 + smooth(0, 40, height) * 2) }
}
