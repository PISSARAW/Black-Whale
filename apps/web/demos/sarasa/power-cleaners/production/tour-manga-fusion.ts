import * as T from 'three'
import { box, cable, group, oval, torus, tube } from '../models/geometry'
import { cleaners, makeCleaner } from '../models/heroes'
import { part, poseMatch, preserveRig } from './tour-pose'

const tau = Math.PI * 2
const ease = T.MathUtils.smoothstep
const order = ['pink', 'green', 'yellow', 'red', 'orange', 'purple', 'blue']
const byName = (id: string) => cleaners.find((cleaner) => cleaner.id === id)!
const glove = 0xffe6ca
type Motion = (phase: number, time: number) => void

export function clearStage(scene: T.Scene, id: string) {
  const box = part(scene, id)
  if (box) box.visible = false
}

export function fusionHand(owner: T.Object3D, id: string) {
  const at = group('index-' + id, owner)
  const colors: Record<string, number> = { orange: 0xff9f14, red: 0xe52e27, pink: 0xff71c8 }
  const color = owner.userData.finalCut ? (colors[id] ?? byName(id).color) : byName(id).color
  tube(at, 'manche-tour', {
    a: [0, 0, -0.83],
    b: [0, 0, -0.2],
    ra: 0.169,
    rb: 0.145,
    color,
    sides: 22,
  })
  tube(at, 'poignet-tour', {
    a: [0, 0, -0.28],
    b: [0, 0, -0.121],
    ra: 0.147,
    rb: 0.121,
    color: 0xd1c2ba,
    sides: 22,
  })
  oval(at, 'paume-tour', { radii: [0.107, 0.046, 0.153], at: [0, 0.008, -0.064], color: glove })
  cable(at, 'index-pointant', {
    points: [
      [0.043, 0.01, 0.057],
      [0.054, 0.01, 0.17],
      [0.055, 0.007, 0.28],
      [0.05, 0.007, 0.368],
    ],
    radius: 0.027,
    color: glove,
  })
  for (let i = 0; i < 3; i++) {
    const x = -0.072 + i * 0.042
    cable(at, 'doigt-replié', {
      points: [
        [x, 0, 0.002],
        [x, 0.021, 0.068],
        [x, 0.011, 0.106],
        [x, -0.018, 0.092],
        [x, -0.021, 0.067],
      ],
      radius: 0.023,
      color: glove,
    })
  }
  cable(at, 'pouce-replié', {
    points: [
      [-0.097, 0, -0.129],
      [-0.127, 0.022, -0.048],
      [-0.102, 0.044, 0.026],
      [-0.063, 0.04, 0.026],
    ],
    radius: 0.027,
    color: glove,
  })
  return at
}

export function radialFusion(scene: T.Scene): Motion {
  clearStage(scene, 'P2-05')
  scene.background = new T.Color(0x2a1549)
  const burst = new T.Mesh(
    new T.SphereGeometry(0.072, 22, 17),
    new T.MeshBasicMaterial({ color: 0xfff1de }),
  )
  const circle = torus(scene, 'onde-de-fusion', {
    major: 0.44,
    minor: 0.027,
    at: [0, 1.3, 0],
    color: 0xffa56f,
    metal: 0.2,
    glow: 2.4,
  })
  circle.rotation.x = Math.PI / 2
  burst.position.set(0, 1.35, 0)
  scene.add(burst)
  const point = new T.PointLight(0xffc7a6, 7, 5)
  point.position.set(0, 1.61, 0.02)
  scene.add(point)
  const hands = order.map((id, i) => ({
    actor: fusionHand(scene, id),
    angle: (tau * i) / 7 - 0.32,
  }))
  const rays = new T.InstancedMesh(
    new T.BoxGeometry(0.012, 0.009, 0.46),
    new T.MeshBasicMaterial({ color: 0xffab7b }),
    64,
  )
  rays.frustumCulled = false
  scene.add(rays)
  const beam = new T.Object3D()
  return (_: number, time: number) => {
    const lock = ease(time, 0.025, 0.66)
    const flare = ease(time, 0.5, 0.93)
    const wave = ease(time, 0.79, 1.34)
    for (const [i, { actor, angle }] of hands.entries()) {
      const travel = ease(time, 0.03 + i * 0.022, 0.61 + i * 0.035)
      const r = 1.69 - 1.1 * travel
      actor.position.set(
        Math.sin(angle) * r,
        1.29 + 0.031 * Math.sin(i * 3.1) * (1 - lock),
        Math.cos(angle) * r,
      )
      actor.rotation.set(
        -0.05 + 0.1 * lock,
        angle + Math.PI,
        0.17 * Math.sin(angle) * (1 - lock),
        'YXZ',
      )
    }
    burst.scale.setScalar(Math.max(0.01, Math.sin((flare * Math.PI) / 2) * (1 + 1.4 * wave)))
    point.intensity = 2.7 + 12 * flare
    circle.visible = wave > 0.006
    circle.scale.setScalar(0.23 + 2.1 * wave)
    rays.visible = flare > 0.01
    for (let i = 0; i < rays.count; i++) {
      const n = (time * 2.7 + i * 0.618) % 1
      const angle = i * 2.399
      const r = 0.2 + n * 2.5
      beam.position.set(
        Math.sin(angle) * r,
        1.318 + 0.18 * Math.sin(n * Math.PI) + 0.018 * (i % 7),
        Math.cos(angle) * r,
      )
      beam.rotation.y = angle
      beam.scale.setScalar((1 - n) * flare * (0.64 + (i % 5) * 0.25))
      beam.updateMatrix()
      rays.setMatrixAt(i, beam.matrix)
    }
    rays.instanceMatrix.needsUpdate = true
  }
}

export function cleanerTool(figure: T.Object3D, id: string) {
  const hand = part(
    figure,
    id === 'pink' || id === 'red' || id === 'blue' ? 'hand-right' : 'hand-left',
  )!
  const handle = group('outil-de-nettoyage-' + id, hand, [0, 0.004, 0.065])
  if (id === 'pink') {
    oval(handle, 'flacon-de-pink', {
      radii: [0.067, 0.095, 0.044],
      at: [0, 0.077, 0],
      color: 0xe9a9c2,
    })
    box(handle, 'gâchette-de-pink', {
      size: [0.098, 0.041, 0.044],
      at: [0.025, 0.165, 0.009],
      color: 0xc45180,
      radius: 0.01,
    })
    oval(handle, 'emblème-rose', {
      radii: [0.033, 0.03, 0.006],
      at: [0, 0.09, 0.044],
      color: 0xffd5e0,
    })
  } else if (id === 'red') {
    box(handle, 'brosse-rectangulaire-red', {
      size: [0.39, 0.085, 0.2],
      at: [0, 0.2, 0],
      color: 0xcc8d54,
      radius: 0.02,
    })
    for (let i = 0; i < 14; i++)
      tube(handle, 'soies-de-la-brosse', {
        a: [(i - 6.5) * 0.026, 0.155, 0.069],
        b: [(i - 6.5) * 0.027, 0.085, 0.075],
        ra: 0.01,
        rb: 0.012,
        color: 0xf5c380,
        sides: 6,
      })
    box(handle, 'poignée-red', {
      size: [0.13, 0.14, 0.065],
      at: [0, 0.101, 0],
      color: 0x83574a,
      radius: 0.019,
    })
  } else if (id !== 'yellow') {
    tube(handle, 'manche-a-balai', {
      a: [0, -0.59, 0],
      b: [0, 0.7, 0],
      ra: 0.024,
      rb: 0.022,
      color: 0xd3a36a,
      sides: 12,
    })
    const mop = id === 'purple' || id === 'orange'
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 0.021
      cable(handle, mop ? 'frange-de-serpillière' : 'faisceau-de-paille', {
        points: [
          [x * 0.31, -0.58, 0],
          [x * 0.75, -0.73, 0.012],
          [x, -0.88, 0.059 + Math.sin(i) * 0.047],
        ],
        radius: 0.015,
        color: mop ? 0xddd4e8 : 0xe8c389,
      })
    }
  }
  return handle
}

type Point = [number, number, number]
type PoseCard = {
  id: string
  head: Point
  hips: Point
  rightHand: Point
  leftHand: Point
  leftFoot: Point
  rightFoot: Point
  angle: number
}
export const collectivePoses: PoseCard[] = [
  {
    id: 'pink',
    head: [0.127, 0.32, 0.95],
    hips: [0.111, 0.58, 0.98],
    rightHand: [0.184, 0.114, 0.85],
    leftHand: [0.059, 0.48, 1],
    leftFoot: [0.087, 0.78, 1.15],
    rightFoot: [0.149, 0.74, 0.98],
    angle: 0.28,
  },
  {
    id: 'green',
    head: [0.237, 0.385, 1.04],
    hips: [0.242, 0.64, 1],
    rightHand: [0.212, 0.64, 1],
    leftHand: [0.257, 0.36, 1.01],
    leftFoot: [0.215, 0.875, 0.98],
    rightFoot: [0.286, 0.88, 1.2],
    angle: -0.19,
  },
  {
    id: 'yellow',
    head: [0.397, 0.45, 0.91],
    hips: [0.418, 0.7, 0.91],
    rightHand: [0.472, 0.355, 0.92],
    leftHand: [0.331, 0.405, 0.95],
    leftFoot: [0.448, 0.75, 0.72],
    rightFoot: [0.376, 0.79, 0.78],
    angle: 0.025,
  },
  {
    id: 'red',
    head: [0.564, 0.295, 0.88],
    hips: [0.553, 0.56, 0.96],
    rightHand: [0.574, 0.081, 0.87],
    leftHand: [0.492, 0.47, 1.05],
    leftFoot: [0.51, 0.71, 0.78],
    rightFoot: [0.599, 0.77, 1.15],
    angle: 0.05,
  },
  {
    id: 'orange',
    head: [0.665, 0.529, 0.95],
    hips: [0.672, 0.717, 1],
    rightHand: [0.745, 0.603, 0.93],
    leftHand: [0.713, 0.711, 0.85],
    leftFoot: [0.602, 0.87, 0.92],
    rightFoot: [0.72, 0.894, 1.15],
    angle: 0.3,
  },
  {
    id: 'purple',
    head: [0.809, 0.435, 0.98],
    hips: [0.832, 0.626, 1.01],
    rightHand: [0.879, 0.601, 0.9],
    leftHand: [0.865, 0.704, 0.85],
    leftFoot: [0.79, 0.837, 0.89],
    rightFoot: [0.892, 0.819, 1.08],
    angle: -0.39,
  },
  {
    id: 'blue',
    head: [0.895, 0.268, 0.92],
    hips: [0.903, 0.469, 1.01],
    rightHand: [0.947, 0.11, 0.99],
    leftHand: [0.828, 0.16, 1.01],
    leftFoot: [0.87, 0.63, 1.2],
    rightFoot: [0.945, 0.58, 0.92],
    angle: -0.19,
  },
]

export function collectiveCleaning(scene: T.Scene, camera: T.PerspectiveCamera): Motion {
  clearStage(scene, 'P3-08')
  scene.background = new T.Color(0x293252)
  const floor = box(scene, 'dalle-du-nettoyage', {
    size: [16, 0.15, 9],
    at: [0, -0.12, -0.3],
    color: 0x504863,
  })
  floor.material.roughness = 0.8
  const glow = new T.PointLight(0xffbfa7, 7, 9)
  const finalCut = Boolean(scene.userData.finalCut)
  glow.position.set(0, 1.72, 1.96)
  scene.add(glow)
  const squad = collectivePoses.map((card) => {
    const actor = makeCleaner(byName(card.id), false).root
    scene.add(actor)
    actor.position.set((card.head[0] - 0.5) * 7, 0.17, card.id === 'blue' ? -0.32 : 0.3)
    if (finalCut && card.id === 'yellow') {
      const stomach = part(actor, 'yellow-volume-veste')
      const panel = part(actor, 'yellow-panneau-ventral')
      for (const mesh of [stomach, panel]) {
        if (mesh instanceof T.Mesh) {
          mesh.material = new T.MeshStandardMaterial({ color: 0xd5a141, roughness: 1 })
          mesh.scale.z *= 0.86
        }
      }
    }
    return { actor, card, tool: cleanerTool(actor, card.id), restore: preserveRig(actor) }
  })
  const sweep = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.025, 0),
    new T.MeshStandardMaterial({ color: 0xffd1ab, emissive: 0xec8db1, emissiveIntensity: 2 }),
    104,
  )
  sweep.frustumCulled = false
  scene.add(sweep)
  const marker = new T.Object3D()
  return (_: number, time: number) => {
    const rise = ease(time, 0.08, 0.67)
    const sweepTime = ease(time, 0.28, 1.39)
    const release = ease(time, 1.36, 2.4)
    for (const [i, { actor, card, tool: prop, restore }] of squad.entries()) {
      restore()
      const lift =
        (1 - rise) * 0.125 + Math.sin(Math.PI * release) * 0.035 + Math.sin(time * 5 + i) * 0.01
      const reachShift = card.id === 'purple' || card.id === 'orange' ? 0.085 * sweepTime : 0
      const jawY = card.head[1] + lift
      const pinkSafe = finalCut && card.id === 'pink'
      const orangeRise = finalCut && card.id === 'orange' ? 0.081 : 0
      poseMatch(actor, camera, {
        head: [card.head[0], jawY - orangeRise, card.head[2]],
        hips: [card.hips[0], card.hips[1] + lift, card.hips[2]],
        angle: card.angle,
        leftHand: [card.leftHand[0] + reachShift, card.leftHand[1] + lift, card.leftHand[2]],
        rightHand: [card.rightHand[0] + reachShift, card.rightHand[1] + lift, card.rightHand[2]],
        leftFoot: pinkSafe ? [0.09, 0.79, 1.09] : card.leftFoot,
        rightFoot: pinkSafe ? [0.126, 0.82, 1.06] : card.rightFoot,
      })
      prop.rotation.set(
        0.16 + 0.27 * release,
        0.16 * i,
        (card.id === 'blue'
          ? -1.35
          : card.id === 'purple'
            ? 0.39
            : card.id === 'orange'
              ? -0.42
              : 0.1) +
          0.33 * sweepTime,
      )
    }
    glow.intensity = finalCut ? 4.5 : 4.2 + 11 * Math.max(0, Math.sin(Math.PI * sweepTime))
    for (let i = 0; i < sweep.count; i++) {
      const t = (time * 0.9 + i * 0.618) % 1
      const spread = 0.48 + (i % 17) * 0.09
      const a = i * 2.39
      marker.position.set(
        Math.cos(a) * spread * (0.79 + t * 1.1),
        0.18 + Math.sin(t * Math.PI) * (1 + (i % 9) * 0.26) * sweepTime,
        -0.35 + Math.sin(a) * spread * 0.76,
      )
      marker.scale.setScalar(Math.sin(Math.PI * t) * sweepTime * (0.72 + (i % 5) * 0.18))
      marker.updateMatrix()
      sweep.setMatrixAt(i, marker.matrix)
    }
    sweep.instanceMatrix.needsUpdate = true
  }
}
