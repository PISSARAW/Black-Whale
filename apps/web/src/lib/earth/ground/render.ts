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
import type { City } from '../urban/city'
import type { Solid } from './scene'
import type { Visitor } from './arrival'
import { software } from './software'
export type Eye = Visitor & {
  height: number
  pitch: number
  roll: number
  rain: boolean
  night?: boolean
}
export function renderStreet(
  canvas: HTMLCanvasElement,
  solids: Solid[],
  city?: City & { kind?: GroundKind },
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
  renderer.shadowMap.enabled = true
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
  const sky = new Color()
  scene.background = sky
  const mist = new Fog(0xffffff, 20, 190)
  scene.fog = mist
  function lighting(v: Eye) {
    ambient.intensity = v.night ? 0.64 : 1.8
    sky.set(v.night ? '#09162e' : v.rain ? '#7b919b' : '#aad4df')
    mist.color.copy(sky)
    mist.near = v.height * 0.92 + 18
    mist.far = (v.rain ? 85 : 340) + v.height * 3.8
    scenery?.light(!!v.night, v.rain)
    sun.intensity = v.night ? 0.23 : v.rain ? 0.5 : 2
  }
  return {
    paint(v: Eye, actors: Solid[]) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      if (canvas.width !== w || canvas.height !== h) {
        renderer.setSize(w, h, false)
        eye.aspect = w / h
        eye.updateProjectionMatrix()
      }
      lighting(v)
      eye.position.set(v.x, v.height, v.z)
      eye.rotation.set(-v.pitch, v.yaw + Math.PI, v.roll, 'YXZ')
      upload(people, actors)
      renderer.render(scene, eye)
    },
    destroy() {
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
