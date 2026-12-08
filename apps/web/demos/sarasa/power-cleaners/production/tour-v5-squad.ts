import * as T from 'three'
import { part, reachJoint } from './tour-pose'
import {
  contactShadow,
  cylinder,
  ease,
  freshCleaner,
  grounded,
  litFloor,
  orient,
  sides,
  v,
} from './tour-v4-rig'

const jobs = ['pink', 'green', 'yellow', 'red', 'orange', 'purple', 'blue'] as const
const wood = () => new T.MeshStandardMaterial({ color: 0xb88a59, roughness: 0.63 })
const steel = () =>
  new T.MeshStandardMaterial({ color: 0x72838a, roughness: 0.43, metalness: 0.45 })

function brush(mop: boolean) {
  const prop = new T.Group()
  prop.add(cylinder([v(0, 0.05, 0), v(0, 1.09, 0)], wood(), 0.024))
  const fiber = new T.MeshStandardMaterial({ color: mop ? 0xbab5d3 : 0xe9c690, roughness: 1 })
  const head = new T.Mesh(new T.BoxGeometry(mop ? 0.31 : 0.27, 0.125, 0.135), fiber)
  head.position.y = -0.011
  prop.add(head)
  return prop
}

function bottle() {
  const prop = new T.Group()
  const shell = new T.Mesh(
    new T.CylinderGeometry(0.048, 0.062, 0.168, 14),
    new T.MeshStandardMaterial({ color: 0xc98ea8, roughness: 0.52 }),
  )
  const cap = new T.Mesh(new T.BoxGeometry(0.084, 0.052, 0.13), steel())
  shell.position.y = 0.038
  cap.position.set(0, 0.13, 0.014)
  prop.add(shell, cap)
  return prop
}

function bin() {
  const prop = new T.Group()
  const size = [
    [0.38, 0.05, 0.31, 0, -0.12, 0],
    [0.05, 0.24, 0.31, -0.17, 0, 0],
    [0.05, 0.24, 0.31, 0.17, 0, 0],
    [0.37, 0.24, 0.05, 0, 0, 0.13],
    [0.37, 0.24, 0.05, 0, 0, -0.13],
  ]
  const metal = steel()
  for (const [w, h, d, x, y, z] of size) {
    const wall = new T.Mesh(new T.BoxGeometry(w, h, d), metal)
    wall.position.set(x, y, z)
    prop.add(wall)
  }
  return prop
}

function setup(scene: T.Scene, id: (typeof jobs)[number], i: number) {
  const hero = freshCleaner(scene, id, false)
  const x = (i - 3) * 0.91
  const z = [0.24, -0.07, 0.58, -0.25, 0.41, -0.21, 0.32][i]
  const side = i < 3 ? 1 : -1
  const yaw = side * (0.34 + Math.abs(3 - i) * 0.067)
  if (id === 'green') hero.scale.multiplyScalar(0.96)
  hero.position.set(x, 0, z)
  hero.rotation.set(0, yaw, 0, 'YXZ')
  const body = grounded(hero, 0)
  const arms = sides.map((name) => reachJoint(hero, 'arm', name))
  const head = part(hero, 'head')!
  const tool =
    id === 'pink' || id === 'blue'
      ? bottle()
      : id === 'yellow'
        ? bin()
        : brush(id === 'orange' || id === 'purple')
  const shadow = contactShadow(scene)
  scene.add(tool)
  return { id, hero, body, arms, head, tool, shadow, side, x, z, yaw, i }
}

type Worker = ReturnType<typeof setup>
type Timing = { work: number; returnToPose: number; stroke: number }

function aim(worker: Worker, index: number, wrist: T.Vector3) {
  const { arms, x, z } = worker
  const sign = index === 0 ? -1 : 1
  arms[index].aim(wrist, v(x + sign * 0.43, wrist.y - 0.07, z + 0.22))
  orient(arms[index].end, new T.Euler(-0.74, (wrist.x - x) * 1.42, 0.09 * sign, 'YXZ'))
}

function workBottle(worker: Worker, { work, returnToPose }: Timing) {
  const { id, x, z, side, tool, arms } = worker
  const hand = v(x + side * (0.22 + 0.22 * work), 1.01 - 0.18 * work, z + 0.37 + 0.2 * work)
  aim(worker, 1, hand)
  aim(worker, 0, v(x - side * 0.22, 0.93 - 0.09 * work + 0.09 * returnToPose, z + 0.19))
  arms[1].end.localToWorld(tool.position.set(0.007, -0.056, 0.036))
  tool.rotation.set((id === 'blue' ? 0.92 : 0.57) * work, side * 0.47, side * 0.78 * work, 'YXZ')
}

function workBin(worker: Worker, { work, returnToPose }: Timing) {
  const { x, z, tool } = worker
  tool.position.set(x - 0.21 * work, 0.87 - 0.3 * work + 0.15 * returnToPose, z + 0.3 + 0.14 * work)
  tool.rotation.set(0.12 * work, -0.26 * work, -0.17 * work)
  aim(worker, 0, tool.localToWorld(v(-0.214, 0.062, 0.006)))
  aim(worker, 1, tool.localToWorld(v(0.214, 0.062, 0.006)))
}

function workBrush(worker: Worker, { work, returnToPose, stroke }: Timing) {
  const { x, z, side, tool, i } = worker
  tool.position.set(x + side * (0.23 - 0.47 * stroke), 0.074, z + 0.69 - 0.34 * stroke)
  tool.rotation.set(-0.37 + 0.12 * returnToPose, -side * 0.22, side * (0.12 - 0.38 * stroke))
  aim(worker, i % 2, tool.localToWorld(v(0, 0.79 + 0.08 * returnToPose, 0.035)))
  aim(worker, 1 - (i % 2), tool.localToWorld(v(0, 0.56 + 0.04 * work, 0.021)))
}

function perform(worker: Worker, time: number) {
  const { hero, body, head, shadow, side, z, i, id, yaw } = worker
  const starts = [0.19, 0.42, 0.72, 0.95, 1.04, 1.25, 1.41]
  const move = ease(time, starts[i], starts[i] + 0.53)
  const recover = ease(time, starts[i] + 0.56, starts[i] + 1.17)
  const returnToPose = ease(time, 2.26, 2.81)
  const work = move * (1 - 0.77 * recover) * (1 - 0.92 * returnToPose)
  const stroke = move - 0.55 * recover - 0.44 * returnToPose
  const shift = side * (-0.1 * work + 0.07 * returnToPose)
  body.rest()
  hero.position.x += shift
  hero.position.y -= 0.14 * work
  hero.position.z += 0.08 * work
  hero.rotation.set(
    0.09 + 0.19 * work - 0.08 * returnToPose,
    yaw * (1 - 0.86 * returnToPose) - side * 0.38 * work,
    side * 0.094 * work,
    'YXZ',
  )
  body.settle([
    v(0, 0, 0),
    v(0.15 * side * move, 0.095 * Math.sin(Math.PI * move), 0.17 * move - 0.13 * returnToPose),
  ])
  head.rotation.set(
    0.17 + 0.29 * work - 0.24 * returnToPose,
    -side * 0.33 * work + 0.23 * returnToPose,
    0.047 * side * (1 - returnToPose),
  )
  shadow.position.set(hero.position.x, 0.004, z + 0.17)
  const timing = { work, returnToPose, stroke }
  if (id === 'pink' || id === 'blue') workBottle(worker, timing)
  else if (id === 'yellow') workBin(worker, timing)
  else workBrush(worker, timing)
}

export function rooftop(scene: T.Scene) {
  const scenery = part(scene, 'quartier-industriel-en-gradins')
  if (scenery) {
    scene.attach(scenery)
    scenery.position.y += 1.24
    scenery.position.z -= 2.13
  }
  const source = part(scene, 'P3-08')
  if (source) source.visible = false
  const sky = document.createElement('canvas')
  sky.width = 16
  sky.height = 144
  const p = sky.getContext('2d')!
  const dusk = p.createLinearGradient(0, 0, 0, 144)
  dusk.addColorStop(0, '#4d4269')
  dusk.addColorStop(0.7, '#aa7087')
  dusk.addColorStop(1, '#eab089')
  p.fillStyle = dusk
  p.fillRect(0, 0, 16, 144)
  const texture = new T.CanvasTexture(sky)
  texture.colorSpace = T.SRGBColorSpace
  scene.background = texture
  scene.fog = new T.FogExp2(0x816787, 0.03)
  const base = litFloor(scene, 0x626273)
  base.scale.set(2.4, 1, 2.25)
  const seam = new T.BoxGeometry(0.025, 0.006, 7.7)
  const seamMaterial = new T.MeshStandardMaterial({ color: 0x3e4454, roughness: 0.73 })
  for (let i = 0; i < 16; i++) {
    const strip = new T.Mesh(seam, seamMaterial)
    strip.position.set((i - 7.5) * 0.54, 0, -0.35)
    scene.add(strip)
  }
  const key = new T.DirectionalLight(0xffdfb8, 2.3)
  key.position.set(-5.3, 5, 6)
  const fill = new T.HemisphereLight(0xcfdbff, 0x685773, 1.25)
  scene.add(key, fill)
}

export function cleanupRelay(scene: T.Scene) {
  rooftop(scene)
  const team = jobs.map((id, i) => setup(scene, id, i))
  const stain = new T.InstancedMesh(
    new T.DodecahedronGeometry(0.069, 0),
    new T.MeshStandardMaterial({ color: 0x8c6b5b, roughness: 1 }),
    70,
  )
  const runoff = new T.InstancedMesh(
    new T.SphereGeometry(0.018, 6, 5),
    new T.MeshBasicMaterial({ color: 0xa2e8fa }),
    28,
  )
  const sweep = new T.Object3D()
  stain.frustumCulled = false
  runoff.frustumCulled = false
  scene.add(stain, runoff)
  return (_: number, time: number) => {
    for (const worker of team) perform(worker, time)
    for (let i = 0; i < stain.count; i++) {
      const row = Math.floor(i / 10)
      const x = (row - 3) * 0.91
      const clear = ease(time, 0.45 + row * 0.177, 1.27 + row * 0.185)
      sweep.position.set(
        x + 0.38 * Math.sin(i * 3.2) + (row < 2 ? 0.59 : 0.32) * clear,
        0.022 + (0.15 * Math.sin(Math.PI * clear) * (i % 5)) / 5,
        0.9 + Math.sin(i * 2.41) * 0.24 - clear * 0.16,
      )
      if (row === 1 && i % 2 === 0) {
        const handoff = ease(time, 0.98, 1.54)
        sweep.position.lerp(team[2].tool.position, handoff * 0.99)
        sweep.position.y += 0.38 * Math.sin(Math.PI * handoff)
      }
      sweep.scale.setScalar(Math.max(0.002, (0.35 + (i % 6) * 0.105) * (1 - clear)))
      sweep.updateMatrix()
      stain.setMatrixAt(i, sweep.matrix)
    }
    for (let i = 0; i < runoff.count; i++) {
      const worker = i < 14 ? team[0] : team[6]
      const timeOffset = i < 14 ? 0.27 : 1.5
      const flow =
        ease(time, timeOffset, timeOffset + 0.22) *
        (1 - ease(time, timeOffset + 0.59, timeOffset + 0.88))
      const trail = (time * 3.43 + i * 0.618) % 1
      sweep.position
        .copy(worker.tool.position)
        .lerp(v(worker.x + worker.side * 0.45, 0.024, 1.05), trail)
      sweep.position.y += 0.25 * Math.sin(trail * Math.PI)
      sweep.position.z += 0.1 * Math.sin(i * 8) * trail
      sweep.scale.setScalar(Math.max(0.001, flow * (0.69 + (i % 5) * 0.13)))
      sweep.updateMatrix()
      runoff.setMatrixAt(i, sweep.matrix)
    }
    stain.instanceMatrix.needsUpdate = true
    runoff.instanceMatrix.needsUpdate = true
  }
}
