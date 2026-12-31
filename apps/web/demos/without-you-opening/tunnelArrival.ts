import * as THREE from 'three'
import { buildBeast } from '../kakin-princes/cast'
import { FUGETSU_BEDROOM } from '../../src/lib/tour/fugetsuView'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face, performer, type Performer } from './cast'
import { aimDown, touch } from './wormMotion'
import { bareFeet } from './worm'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const END = 7.52

function rail(s: number, x = 0, y = 0) {
  const center = 0.47 * Math.sin(s * 0.91) + 0.17 * Math.sin(s * 1.73)
  const dy = 0.045 * Math.sin(s * 0.79) + 0.014 * Math.sin(s * 1.32)
  return v(center + x, y + dy, -s)
}

function fixture(s: number, point = 0) {
  const spot = new THREE.PointLight(point ? 0xd6a78e : 0x9a9dc4, point ? 1.05 : 0.95, 2.8, 1.5)
  spot.position.copy(rail(s, point ? -0.26 : 0.27, 0.75))
  return spot
}

function sweepFloor() {
  const positions: number[] = []
  for (let i = 0; i < 86; i++) {
    const a = i * 0.1 - 0.45
    const corners = [
      rail(a, -0.52, 0.002),
      rail(a, 0.52, 0.002),
      rail(a + 0.1, -0.52, 0.002),
      rail(a + 0.1, 0.52, 0.002),
    ]
    for (const j of [0, 1, 2, 2, 1, 3]) positions.push(...corners[j].toArray())
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.computeVertexNormals()
  return new THREE.Mesh(
    g,
    new THREE.MeshLambertMaterial({ color: 0x544550, side: THREE.DoubleSide }),
  )
}

function heart(s: number) {
  const points = Array.from({ length: 48 }, (_, i) => {
    const t = (i * Math.PI * 2) / 48
    const z = 16 * Math.sin(t) ** 3 * 0.0098
    const y =
      (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.0085
    return rail(s + z, -0.565, 0.54 + y)
  })
  return new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 55, 0.012, 6, true),
    new THREE.MeshLambertMaterial({ color: 0xbf9a80, emissive: 0x171019 }),
  )
}

function dressTunnel() {
  const root = new THREE.Group()
  const path = new THREE.CatmullRomCurve3(
    Array.from({ length: 28 }, (_, i) => rail(i * 0.31 - 0.62, 0, 0.48)),
  )
  const shell = new THREE.Mesh(
    new THREE.TubeGeometry(path, 130, 0.62, 36, false),
    new THREE.MeshLambertMaterial({ color: 0x343041, side: THREE.BackSide, emissive: 0x101019 }),
  )
  const metal = [
    new THREE.MeshLambertMaterial({ color: 0x815f65, emissive: 0x19121c }),
    new THREE.MeshLambertMaterial({ color: 0x4c4357, emissive: 0x17121d }),
  ]
  const rib = new THREE.TorusGeometry(0.597, 0.037, 8, 36)
  for (let i = 0; i < 23; i++) {
    const s = 0.08 + i * 0.331
    const ring = new THREE.Mesh(rib, metal[i % 2])
    ring.position.copy(rail(s, 0, 0.48))
    ring.lookAt(rail(s + 0.08, 0, 0.48))
    root.add(ring)
    if (i % 4 === 0) root.add(fixture(s + 0.13, (i / 4) % 2))
  }
  root.add(shell, sweepFloor(), heart(3.14))
  return root
}

function exitDoor() {
  const door = buildBeast(
    { kind: 'portal', position: [0, 0, 0], size: 0.98, stage: 1 },
    FUGETSU_BEDROOM,
    0,
  ).root
  door.position.copy(rail(END, 0, 0.545))
  const leaf = door.getObjectByName('magical-worm-door-leaf')!
  const handle = door.getObjectByName('magical-worm-handle')!
  const pane = door.getObjectByName('magical-worm-destination') as THREE.Mesh
  pane.position.z = -0.075
  pane.material = new THREE.MeshBasicMaterial({ color: 0x8b765f })
  const warm = new THREE.PointLight(0xe6b888, 0, 2.45, 1.4)
  warm.position.copy(rail(END - 0.15, 0, 0.67))
  return { door, leaf, handle, warm }
}

function anchors(distance: number, phase: number) {
  const stride = 0.78
  const steps = distance / stride + phase
  const cycle = Math.floor(steps)
  const p = steps - cycle
  const swing = ease(0.53, 1, p)
  return {
    s: (cycle - phase + 0.4 + swing) * stride,
    lift: Math.sin(swing * Math.PI),
  }
}

function gait(t: number, distance: number, actor: Performer) {
  const { rig, root } = actor
  const hip = rail(distance)
  actor.update(t + 23)
  root.position.copy(hip)
  const forward = rail(distance + 0.1).sub(hip)
  root.rotation.y = Math.atan2(forward.x, forward.z)
  const sway = Math.sin((distance * Math.PI * 2) / 0.78)
  rig.figure.rotation.set(1.4 + 0.027 * sway, 0.022 * sway, 0.045 * sway)
  rig.figure.position.y += 0.109 + 0.018 * sway ** 2
  rig.figure.position.z -= 0.61
  rig.head.rotation.x -= 1.11
  rig.head.rotation.z -= 0.062 * sway
  floorContacts(distance, actor)
  face(actor, { t: t + 1.11, details: { brow: 0.18, gazeY: -0.006, mouthPress: 0.14 } })
}

function floorContacts(distance: number, who: Performer) {
  const { knees, feet, hands } = humanJointSlots(who.rig)
  for (const i of [0, 1]) {
    const side = i ? -1 : 1
    const palm = anchors(distance, i * 0.5)
    const leg = anchors(distance, i * 0.5 + 0.24)
    const knee = rail(leg.s, side * 0.155, 0.092 + leg.lift * 0.08)
    aimDown(who.rig.legs[i], knees[i], { to: knee, weight: 1 })
    const joint = knees[i].getWorldPosition(v())
    aimDown(knees[i], feet[i], { to: joint.clone().add(v(side * 0.025, -0.013, 0.39)), weight: 1 })
    hands[i].rotation.set(0, 0, 0)
    touch(who, i, {
      point: rail(palm.s + 0.61, side * 0.2, 0.075 + 0.078 * palm.lift),
      amount: 1,
      fingers: rail(palm.s + 1)
        .sub(rail(palm.s + 0.65))
        .normalize(),
      palm: v(0, -1, 0),
      pole: rail(distance + 0.49, side * 0.38, 0.35),
    })
  }
}

function track(t: number, s: number, camera: THREE.PerspectiveCamera) {
  const drift = ease(0.72, 3.99, t)
  camera.up.set(0, 1, 0)
  if (t < 4) {
    camera.position.copy(rail(s + 1.62 - 0.1 * drift, -0.15 + 0.31 * drift, 0.2 + 0.13 * drift))
    camera.lookAt(rail(s + 0.58, 0.014, 0.46))
    camera.rotateZ(-0.12 + 0.22 * drift)
    camera.fov = 62
  } else if (t < 8.5) {
    const cross = ease(4.05, 8.42, t)
    const side = 0.395 - 0.132 * cross
    camera.position.copy(
      rail(s + 0.46 - 0.96 * cross, side, 0.7 + 0.17 * Math.sin(cross * Math.PI)),
    )
    camera.lookAt(rail(s + 0.39 + 0.11 * cross, -0.067, 0.37))
    camera.rotateZ(0.26 - 0.46 * cross)
    camera.fov = 67 - 6 * cross
  } else {
    const closure = ease(8.5, 12.48, t)
    camera.position.copy(
      rail(s - 0.48 + 0.065 * closure, 0.27 - 0.02 * closure, 0.78 - 0.044 * closure),
    )
    camera.lookAt(rail(s + 0.88, -0.023, 0.39 + 0.12 * closure))
    camera.rotateZ(-0.15 * (1 - closure))
    camera.fov = 58 - 3 * closure
  }
  camera.updateProjectionMatrix()
}

export function tunnelArrival(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x14111c)
  const who = performer({
    id: 'prince-fugetsu',
    position: [0, 0, 0],
    royalCostume: 'fugetsu-night',
  })
  bareFeet(who)
  const exit = exitDoor()
  const pool = new THREE.PointLight(0xb9bfd7, 0.57, 2.25, 1.7)
  scene.add(
    dressTunnel(),
    exit.door,
    exit.warm,
    who.root,
    pool,
    new THREE.HemisphereLight(0xb1a5b8, 0x382a46, 0.72),
  )
  return (t: number) => {
    const s = 0.31 + 0.69 * (Math.min(t, 8.55) - 0.72) + 1.01 * ease(8.55, 10.75, t)
    gait(t, s, who)
    const unlock = ease(10.08, 11.12, t)
    const open = ease(11.04, 12.35, t)
    exit.leaf.rotation.y = 1.49 * open
    exit.warm.intensity = 2.2 * open
    touch(who, 1, {
      point: exit.handle.getWorldPosition(v()).add(v(-0.009, -0.024, 0.035)),
      amount: unlock,
      fingers: v(0.26, 0.96, -0.09),
      palm: v(0, 0, 1),
      pole: rail(s + 0.46, -0.38, 0.31),
      pose: 'book',
    })
    pool.position.copy(rail(s + 0.82, 0.18, 0.62))
    track(t, s, camera)
    renderer.render(scene, camera)
  }
}
