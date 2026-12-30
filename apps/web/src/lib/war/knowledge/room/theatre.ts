import * as T from 'three'
import { statuette } from '../../network/figures'
import type { Stage, Part } from '../setting'
import { Workshop, dispose } from './workshop'
import { shell } from './shell'
import { furnish } from './furniture'
export type CameraView = { angle: number; elevation: number; scale: number }
export type Pin = { actor: Part; x: number; y: number; feet: number }
function lighting(scene: T.Scene) {
  const sun = new T.DirectionalLight('#fff1d2', 2.43)
  sun.position.set(3.21, 6, 3.83)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, {
    left: -5.5,
    right: 5.5,
    bottom: -4.7,
    top: 4.7,
    near: 0.1,
    far: 23,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00023
  sun.shadow.normalBias = 0.011
  const rim = new T.DirectionalLight('#b8ddff', 2.14)
  rim.position.set(-2, 4, -4)
  const fill = new T.HemisphereLight('#cfebff', '#ffdbb9', 1.33)
  scene.add(sun, rim, fill)
  return sun
}
function pose(index: number, count: number) {
  if (count === 1) return [-1.328, 0.54, 0.67]
  if (index === 0) return [-1.522, 0.47, 0.898]
  if (index === 1) return [1.579, 0.144, -0.782]
  return index === 2 ? [-0.208, -1.02, 0.298] : [2.737, 0.895, -0.57]
}
function cast(stage: Stage, room: Workshop) {
  const anchors: T.Vector3[] = []
  stage.cast.forEach((w, i) => {
    const body = statuette(w.id)
    const [x, z, turn] = pose(i, stage.cast.length)
    const h = w.id === 'queen-oito' ? 1.722 : w.id === 'prince-benjamin' ? 2.067 : 1.858
    body.scale.setScalar(h)
    body.rotation.y = turn
    body.position.set(x, 0.034, z)
    body.traverse((child) => {
      if (child instanceof T.Mesh) child.castShadow = child.receiveShadow = true
    })
    room.root.add(body)
    room.shadow(x, z, [1.012, 0.669])
    anchors.push(new T.Vector3(x, h + 0.064, z))
  })
  return anchors
}
function construct(stage: Stage) {
  const room = new Workshop()
  shell(room, stage.location.scene)
  furnish(room, stage)
  const anchors = cast(stage, room)
  room.batch()
  return { root: room.root, anchors }
}
function frame(camera: T.OrthographicCamera, view: CameraView, aspect: number) {
  const { angle, elevation, scale } = view
  const breadth = 8.7 * Math.abs(Math.cos(angle)) + 4.47 * Math.abs(Math.sin(angle))
  const depth = 8.7 * Math.abs(Math.sin(angle)) + 4.47 * Math.abs(Math.cos(angle))
  const height = 3.45 * Math.cos(elevation) + depth * Math.sin(elevation)
  const half = (Math.max(height * 1.065, (breadth * 1.115) / aspect) * 0.5) / scale
  Object.assign(camera, { top: half, bottom: -half, left: -half * aspect, right: half * aspect })
  const span = 15 * Math.cos(elevation)
  camera.position.set(
    span * Math.sin(angle),
    1.31 + 15 * Math.sin(elevation),
    span * Math.cos(angle),
  )
  camera.lookAt(0, 1.31, 0)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
function markers(stage: Stage, anchors: T.Vector3[], camera: T.Camera): Pin[] {
  return anchors.map((point, i) => {
    const p = point.clone().project(camera)
    const floor = point.clone().setY(0.02).project(camera)
    return { actor: stage.cast[i], x: (1 + p.x) * 50, y: (1 - p.y) * 50, feet: (1 - floor.y) * 50 }
  })
}
export function theatre(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  renderer.setClearColor(0, 0)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const sun = lighting(scene)
  const camera = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 64)
  let active: ReturnType<typeof construct> | undefined
  let signature = ''
  function show(stage: Stage, view: CameraView) {
    const key = [stage.location.scene, stage.prop, ...stage.cast.map((w) => w.id)].join('.')
    if (!active || signature !== key) {
      if (active) dispose(active.root)
      active = construct(stage)
      scene.add(active.root)
      signature = key
      renderer.shadowMap.needsUpdate = true
    }
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio * 1.25, 2.4, 2220 / Math.max(width, height))
    if (
      canvas.width !== Math.floor(width * ratio) ||
      canvas.height !== Math.floor(height * ratio)
    ) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
    }
    frame(camera, view, width / height)
    renderer.render(scene, camera)
    return markers(stage, active.anchors, camera)
  }
  function release() {
    if (active) dispose(active.root)
    sun.shadow.dispose()
    renderer.dispose()
  }
  return { show, release }
}
