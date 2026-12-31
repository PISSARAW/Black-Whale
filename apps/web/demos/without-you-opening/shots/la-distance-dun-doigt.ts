import * as THREE from 'three'
import { contactShadow } from '@black-whale/scene-kit/tour/contactShadow'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig, type HumanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, face, performer, type Performer } from '../cast'
import { wingStage } from '../justiceEnding'
import { lit } from '../justiceFinaleSets'
import { arc, type MouthAt } from '../passage'
import { reset } from '../reunionActing'
import { touch } from '../wormMotion'
import { frame, head, speech, v } from './secondWaveFinaleShared'

export const duration = 29
const kachoLine = [[0.48, 3.033]] as const
const melodyLine = [[8.23, 11.062]] as const
const kaiserLine = [[15.55, 19.917]] as const

function bedsideHand(actor: Performer) {
  const joints = humanJointSlots(actor.rig)
  const wrist = joints.hands[0]
  const hand = humanHandRig(wrist)
  if (!hand) return
  const original = hand.mesh.geometry
  const vertices = original.getAttribute('position')
  const bone = original.getAttribute('skinIndex')
  const positions: number[] = []
  const indices: number[] = []
  const skin: number[] = []
  const weights: number[] = []
  function vertex(
    x: number,
    y: number,
    { z, a, b, blend }: { z: number; a: number; b: number; blend: number },
  ) {
    positions.push(x, y, z)
    skin.push(a, b, 0, 0)
    weights.push(1 - blend, blend, 0, 0)
  }
  for (let i = 0; i < vertices.count; i += 3) {
    const anchor = bone.getX(i)
    if (anchor > 0 && anchor < 13) continue
    const start = positions.length / 3
    for (let j = i; j < i + 3; j++)
      vertex(vertices.getX(j), vertices.getY(j), { z: vertices.getZ(j), a: anchor, b: 0, blend: 0 })
    indices.push(start, start + 1, start + 2)
  }
  for (const [digit, joint] of hand.fingers.entries()) {
    const origin = joint.proximal.position
    const first = -joint.middle.position.y
    const second = first - joint.distal.position.y
    const length = first / 0.42
    const base = positions.length / 3
    const sides = 10
    const rings = 16
    const anchor = 1 + digit * 3
    for (let ring = 0; ring <= rings; ring++) {
      const step = ring / rings
      const along = step * (length + 0.006) - 0.006
      const cap = 1 - ease(0.88, 1.015, step)
      const radius = (0.0092 - 0.0025 * step) * Math.sqrt(cap)
      const atJoint = along < (first + second) / 2 ? first : second
      const blend = ease(atJoint - 0.005, atJoint + 0.005, along)
      const start = anchor + Number(atJoint === second)
      for (let side = 0; side < sides; side++) {
        const angle = (side * Math.PI * 2) / sides
        vertex(origin.x + radius * Math.cos(angle), origin.y - along, {
          z: origin.z + radius * 0.82 * Math.sin(angle),
          a: start,
          b: start + 1,
          blend,
        })
        if (!ring) continue
        const a = base + (ring - 1) * sides + side
        const next = base + (ring - 1) * sides + ((side + 1) % sides)
        indices.push(a, next, a + sides, next, next + sides, a + sides)
      }
    }
  }
  const continuous = new THREE.BufferGeometry()
  continuous.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  continuous.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skin, 4))
  continuous.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4))
  continuous.setIndex(indices)
  continuous.computeVertexNormals()
  hand.mesh.geometry = continuous
  const forearmInk = joints.elbows[0].children[0]?.children[0]
  if (forearmInk) forearmInk.scale.y = 1.017
  const join = new THREE.Mesh(new THREE.SphereGeometry(0.027, 12, 8), hand.mesh.material)
  join.position.y = 0.042
  join.scale.set(0.89, 1.31, 0.8)
  wrist.add(join)
  return hand
}

function stage() {
  const stage = wingStage()
  stage.portal.door.visible = false
  stage.remote.visible = false
  stage.steiner.root.visible = false
  const melody = performer({ id: 'melody', position: [2.3, 0, -0.33], heading: -1.33 })
  const waitingHand = bedsideHand(stage.fugetsu)
  const approachingHand = bedsideHand(stage.kacho)
  const shadow = contactShadow(THREE, { radius: 0.23, squash: 0.59, strength: 0.34 })
  shadow.position.set(0.704, 0.521, 0.124)
  stage.scene.add(melody.root, shadow)
  lit(stage.scene, 0xffcdc1, { at: [1.28, 2.17, -0.02], power: 5.6 })
  lit(stage.scene, 0xb5cffa, { at: [0.18, 1.31, -0.85], power: 3.6 })
  return { ...stage, melody, shadow, waitingHand, approachingHand }
}

function sheetFold(scene: THREE.Scene) {
  const mesh = new THREE.PlaneGeometry(0.57, 0.38, 23, 18)
  const pattern = document.createElement('canvas')
  pattern.width = pattern.height = 128
  const ink = pattern.getContext('2d')!
  const diffuse = ink.createRadialGradient(61, 62, 5, 64, 64, 59)
  diffuse.addColorStop(0, 'rgba(150,155,131,.71)')
  diffuse.addColorStop(0.48, 'rgba(150,155,131,.36)')
  diffuse.addColorStop(1, 'rgba(150,155,131,0)')
  ink.fillStyle = diffuse
  ink.fillRect(0, 0, 128, 128)
  const map = new THREE.CanvasTexture(pattern)
  map.colorSpace = THREE.SRGBColorSpace
  const cloth = new THREE.Mesh(
    mesh,
    new THREE.MeshStandardMaterial({
      map,
      transparent: true,
      depthWrite: false,
      roughness: 1,
      opacity: 0.8,
    }),
  )
  const points = mesh.attributes.position!
  cloth.rotation.x = -Math.PI / 2
  cloth.position.set(0.66, 0.519, 0.075)
  scene.add(cloth)
  return (t: number) => {
    const rises = ease(22.92, 27.5, t)
    const breath = Math.sin(t * 1.94) * (0.004 + 0.012 * rises)
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i)
      const y = points.getY(i)
      const inFold = Math.exp(-(((x + 0.034) * 16) ** 2 + (y * 5.5) ** 2))
      points.setZ(i, 0.004 + (0.009 + breath) * inFold)
    }
    points.needsUpdate = true
    mesh.computeVertexNormals()
  }
}

function actors(t: number, room: ReturnType<typeof stage>, mouthAt: MouthAt) {
  const { kacho, fugetsu, kaiser, melody } = room
  for (const [i, actor] of [kacho, fugetsu, kaiser, melody].entries())
    reset(actor, 51 + t + 0.42 * i)
  fugetsu.root.position.set(0.42, 0.521, -0.64)
  fugetsu.root.rotation.y = Math.PI
  fugetsu.rig.figure.rotation.set(-Math.PI / 2 + 0.018, 0.028, -0.025)
  for (const [i, leg] of fugetsu.rig.legs.entries()) leg.rotation.x += 0.025 + 0.018 * i
  fugetsu.rig.torso.position.z += 0.0073 * Math.sin(t * 1.94)
  kacho.root.position.set(1.3, 0, 0.29)
  kacho.root.rotation.y = -1.31
  kaiser.root.position.set(2.42, 0, 1.23)
  kaiser.root.rotation.y = -2.04
  const doubt = arc(t, [0.54, 1.96, 6.27, 9.98])
  const stays = ease(8.64, 13.42, t)
  const kneels = ease(19.92, 23.61, t)
  kacho.head.rotation.x += 0.25 + 0.093 * doubt - 0.16 * stays + 0.09 * kneels
  kacho.head.rotation.y += 0.45 * doubt - 0.34 * stays
  kacho.rig.figure.rotation.x += 0.12 + 0.23 * kneels
  kacho.rig.figure.position.y -= 0.27 * kneels
  kacho.root.position.z += 0.018 * kneels
  const { knees, feet } = humanJointSlots(kacho.rig)
  kacho.rig.legs.forEach((leg, i) => {
    leg.rotation.x -= 0.41 * kneels
    kacho.rig.knees[i]!.rotation.x += 0.65 * kneels
    const foot = v(i ? 1.4 : 1.33, 0.039, i ? 0.61 : 0.37)
    reachHumanLimb({ root: leg, hinge: knees[i]!, end: feet[i]! }, foot, {
      weight: 0.98 * kneels,
      pole: v(1.34, 0.31, i ? 0.45 : 0.25),
    })
  })
  melody.head.rotation.x += 0.08 + 0.18 * arc(t, [7.9, 8.7, 10.67, 12.3])
  melody.head.rotation.y += 0.13 * doubt
  face(kacho, {
    t: t + 67,
    mouth: mouthAt('kacho') ?? speech(t, kachoLine),
    look: 0.23 * doubt - 0.42 * stays,
    details: {
      brow: 0.29 + 0.38 * doubt,
      frown: 0.16 + 0.23 * doubt,
      eye: 0.9 - 0.16 * stays,
      mouthPress: 0.17,
    },
  })
  face(fugetsu, { t: t + 72.8, details: { eye: 0.026, brow: 0.18, mouthPress: 0.1 } })
  face(kaiser, {
    t: t + 79,
    mouth: mouthAt('kaiser') ?? speech(t, kaiserLine),
    details: { brow: 0.4, mouthPress: 0.145 },
  })
  face(melody, {
    t: t + 76,
    mouth: mouthAt('melody') ?? speech(t, melodyLine),
    details: { brow: 0.33 + 0.11 * doubt, mouthPress: 0.17 },
  })
}

function hands(t: number, room: ReturnType<typeof stage>) {
  const { kacho, fugetsu, shadow, waitingHand, approachingHand } = room
  const rest = v(0.659, 0.551, 0.125)
  const rests = ease(20.63, 24.5, t)
  const turns = ease(22.88, 24.57, t)
  const tries = ease(25.44, 26.68, t)
  const close = v(
    0.791 - 0.057 * tries,
    0.551 + 0.072 * (1 - turns) + 0.009 * tries,
    0.127 - 0.019 * tries,
  )
  touch(fugetsu, 0, {
    point: rest,
    amount: 0.99,
    fingers: v(0.06, 0.03, -0.99),
    palm: v(0.018, -0.98, -0.14),
    pole: v(0.78, 0.62, 0.37),
    pose: 'relaxed',
  })
  touch(kacho, 0, {
    point: close,
    amount: 0.98 * rests,
    fingers: v(-0.42 - 0.21 * tries, -0.04, -0.88),
    palm: v(0.08, -0.55 - 0.44 * turns, -0.68 + 0.77 * turns),
    pole: kacho.root.localToWorld(v(-0.36, 0.8, -0.09)),
    pose: 'relaxed',
  })
  touch(kacho, 1, {
    point: v(1.01, 0.55, 0.327),
    amount: 0.98 * rests,
    fingers: v(-0.75, -0.04, -0.61),
    palm: v(0.03, -0.99, 0.02),
    pole: v(1.33, 0.81, 0.53),
    pose: 'relaxed',
  })
  settleDigits(waitingHand, 0.2, 0.12)
  settleDigits(approachingHand, 0.19 * turns + 0.24 * tries, 0.1 * turns + 0.18 * tries)
  shadow.visible = rests > 0.07
  return rest.clone().lerp(close, 0.55)
}

function settleDigits(hand: HumanHandRig | undefined, curl: number, relax: number) {
  if (!hand) return
  for (const [index, digit] of hand.fingers.entries()) {
    digit.proximal.rotation.x -= curl * (0.77 + index * 0.09)
    digit.middle.rotation.x -= curl * (0.44 + index * 0.06)
    digit.distal.rotation.x += relax * (1.1 - index * 0.13)
  }
  hand.thumb.proximal.rotation.x -= 0.3 * curl
}

function sceneFrame(
  t: number,
  camera: THREE.PerspectiveCamera,
  cue: {
    cast: ReturnType<typeof stage>
    gesture: THREE.Vector3
  },
) {
  const { cast, gesture } = cue
  const drifts = ease(0.11, 10.19, t)
  if (t < 7.95) {
    frame(camera, {
      at: v(0.29 + 0.22 * drifts, 1.53, 1.26 + 0.18 * drifts),
      aim: head(cast.kacho).add(v(0, -0.055, 0)),
      fov: 38,
    })
  } else if (t < 11.35) {
    frame(camera, { at: v(1.2, 1.41, 0.93), aim: head(cast.melody).add(v(0, -0.08, 0)), fov: 44 })
  } else if (t < 20.1) {
    const listens = ease(14.6, 16.6, t)
    frame(camera, {
      at: v(0.37 - 0.13 * listens, 1.6, 1.64),
      aim: head(cast.kacho)
        .lerp(head(cast.kaiser), 0.32 + 0.18 * listens)
        .add(v(0, -0.1, 0)),
      fov: 52,
    })
  } else if (t < 22.75) {
    frame(camera, { at: v(1.96, 1.27, 1.15), aim: v(0.93, 0.77, 0.17), fov: 52 })
  } else {
    const finishes = ease(23.1, 28.13, t)
    frame(camera, {
      at: gesture.clone().add(v(0.09, 0.82 - 0.15 * finishes, -0.69 + 0.06 * finishes)),
      aim: gesture.clone().add(v(-0.015, -0.006, -0.028)),
      fov: 35 - 4 * finishes,
    })
  }
}

export function build(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const room = stage()
  const camera = source.clone()
  const cloth = sheetFold(room.scene)
  return (t: number, speechAt: (time: number) => MouthAt) => {
    actors(t, room, speechAt(t + 239))
    const gesture = hands(t, room)
    cloth(t)
    sceneFrame(t, camera, { cast: room, gesture })
    renderer.render(room.scene, camera)
  }
}
