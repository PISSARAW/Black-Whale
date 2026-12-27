import {
  BoxGeometry,
  Color,
  Fog,
  HemisphereLight,
  DirectionalLight,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three'
import type { Solid } from './scene'
import type { Visitor } from './arrival'
import { software } from './software'
export type Eye = Visitor & { height: number; pitch: number; roll: number; rain: boolean }
export function renderStreet(canvas: HTMLCanvasElement, solids: Solid[]) {
  const gl = canvas.getContext('webgl2', { antialias: true })
  if (!gl) return software(canvas, solids)
  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: true })
  const scene = new Scene(),
    eye = new PerspectiveCamera(71, 1, 0.05, 580)
  const sun = new DirectionalLight(0xffefd2, 2)
  sun.position.set(7, 15, -9)
  scene.add(sun, new HemisphereLight(0xe4f6ff, 0xd4b996, 1.8))
  const geometry = new BoxGeometry(),
    material = new MeshLambertMaterial()
  const town = new InstancedMesh(geometry, material, solids.length),
    people = new InstancedMesh(geometry, material, 140)
  scene.add(town, people)
  const matrix = new Matrix4(),
    paint = new Color()
  function upload(mesh: InstancedMesh, items: Solid[]) {
    mesh.count = items.length
    items.forEach((s, i) => {
      matrix.makeScale(s.w, s.height, s.d)
      matrix.setPosition(s.x + s.w / 2, s.base + s.height / 2, s.z + s.d / 2)
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, paint.set(s.color))
    })
    mesh.frustumCulled = false
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  upload(town, solids)
  const sky = new Color()
  scene.background = sky
  const mist = new Fog(0xffffff, 20, 190)
  scene.fog = mist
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
      sky.set(v.rain ? '#7b919b' : '#aad4df')
      mist.color.copy(sky)
      mist.far = v.rain ? 68 : 190
      sun.intensity = v.rain ? 0.5 : 2
      eye.position.set(v.x, v.height, v.z)
      eye.rotation.set(-v.pitch, v.yaw + Math.PI, v.roll, 'YXZ')
      upload(people, actors)
      renderer.render(scene, eye)
    },
    destroy() {
      town.dispose()
      people.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    },
  }
}
