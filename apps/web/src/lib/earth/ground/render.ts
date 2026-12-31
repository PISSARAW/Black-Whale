import { cpuRendering } from '../budget'
import { resize } from './resolution'
import { environment } from './environment'
import {
  BoxGeometry,
  Color,
  Fog,
  HemisphereLight,
  DirectionalLight,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three'
import { streetscapeMaterial } from './material'
import { landscape } from './landscape'
import type { GroundKind } from '../terrain'
import type { LocatedCity } from '../urban/cache'
import type { Solid } from './solids'
import type { Visitor } from './arrival'
import { software } from './software'
export type Eye = Visitor & {
  height: number
  pitch: number
  roll: number
  rain: boolean
  night?: boolean
  seconds?: number
  darkness?: number
  mist?: number
  level?: number
  inside?: boolean
}
export function renderStreet(
  canvas: HTMLCanvasElement,
  solids: Solid[],
  city?: LocatedCity & { kind?: GroundKind },
) {
  solids = solids.filter((s) => s.height > 0 && s.w > 0 && s.d > 0)
  const colors = new Map<string, Color>()
  function tint(name: string) {
    if (!colors.has(name)) colors.set(name, new Color(name))
    return colors.get(name)!
  }
  const gl = canvas.getContext('webgl2', { antialias: true })
  if (!gl) return software(canvas, solids)
  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: true })
  const scene = new Scene(),
    eye = new PerspectiveCamera(71, 1, 0.12, 5500)
  const scenery = city ? landscape(scene, city) : undefined
  const sun = new DirectionalLight(0xffefd2, 2)
  sun.position.set(435, 405, -85)
  sun.target.position.set(200, 0, 200)
  scene.add(sun.target)
  sun.castShadow = true
  const tex = innerWidth < 700 ? 768 : 1536
  sun.shadow.mapSize.set(tex, tex)
  Object.assign(sun.shadow.camera, {
    left: -292,
    right: 292,
    bottom: -292,
    top: 292,
    near: 1,
    far: 980,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.09
  sun.shadow.bias = -0.0002
  renderer.shadowMap.enabled = !cpuRendering(gl)
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const ambient = new HemisphereLight(0xe4f6ff, 0xd4b996, 1.8)
  scene.add(sun, ambient)
  const geometry = new BoxGeometry(),
    material = streetscapeMaterial()
  const town = new InstancedMesh(geometry, material, solids.length),
    people = new InstancedMesh(geometry, material, 140)
  const lights = solids.filter((s) => s.color === '#ffe19a')
  const glow = new MeshBasicMaterial()
  const lamps = new InstancedMesh(geometry, glow, lights.length)
  town.castShadow = town.receiveShadow = people.receiveShadow = true
  scene.add(town, people, lamps)
  const matrix = new Matrix4()
  function upload(mesh: InstancedMesh, items: Solid[]) {
    mesh.count = items.length
    items.forEach((s, i) => {
      matrix.makeScale(s.w, s.height, s.d)
      matrix.setPosition(s.x + s.w / 2, s.base + s.height / 2, s.z + s.d / 2)
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, tint(s.color))
    })
    mesh.frustumCulled = false
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  upload(
    town,
    solids.filter((s) => s.color !== '#ffe19a'),
  )
  upload(lamps, lights)
  const world = city ? environment(scene, city, { cpu: cpuRendering(gl) }) : undefined
  const sky = new Color()
  scene.background = sky
  const mist = new Fog(0xffffff, 20, 190)
  scene.fog = mist
  const cloud = new Color('#7b919b'),
    dusk = new Color('#09162e')
  function lighting(v: Eye) {
    const dark = v.darkness ?? Number(!!v.night),
      wet = v.mist ?? Number(v.rain)
    ambient.intensity = 1.8 - 1.16 * dark
    sky.set('#aad4df').lerp(cloud, wet).lerp(dusk, dark)
    mist.color.copy(sky)
    mist.near = v.height * 0.92 + 18
    mist.far = 340 - 255 * wet + v.height * 3.8
    scenery?.light(dark, wet)
    sun.intensity = (2 - 1.5 * wet) * (1 - dark) + 0.23 * dark
  }
  return {
    paint(v: Eye, actors: Solid[]) {
      if (!resize(renderer, eye, v.level)) return
      lighting(v)
      eye.position.set(v.x, v.height, v.z)
      eye.rotation.set(-v.pitch, v.yaw + Math.PI, v.roll, 'YXZ')
      upload(people, actors)
      world?.frame(renderer, v)
      renderer.render(scene, eye)
      world?.overlay(renderer, v)
    },
    destroy() {
      world?.dispose()
      scenery?.dispose()
      sun.shadow.dispose()
      colors.clear()
      town.dispose()
      people.dispose()
      lamps.dispose()
      glow.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    },
  }
}
