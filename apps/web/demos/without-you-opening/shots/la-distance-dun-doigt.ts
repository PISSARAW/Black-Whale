import * as THREE from 'three'
import { contactShadow } from '../../../src/lib/tour/contactShadow'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { humanHandRig, type HumanHandRig } from '../../../src/lib/tour/humanHandRig'
import { reachHumanLimb } from '../../../src/lib/tour/humanLimbReach'
import { ease, face, performer, type Performer } from '../cast'
import { wingStage } from '../justiceEnding'
import { lit } from '../justiceFinaleSets'
import { arc, type MouthAt } from '../passage'
import { reset } from '../reunionActing'
import { touch } from '../wormMotion'
import { frame, head, speech, v } from './secondWaveFinaleShared'

export const duration = 29
const kachoLine = [[.48, 3.033]] as const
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
  function vertex(x: number, y: number, z: number, a: number, b: number, blend: number) {
    positions.push(x, y, z)
    skin.push(a, b, 0, 0)
    weights.push(1 - blend, blend, 0, 0)
  }
  for (let i = 0; i < vertices.count; i += 3) {
    const anchor = bone.getX(i)
    if (anchor > 0 && anchor < 13) continue
    const start = positions.length / 3
    for (let j = i; j < i + 3; j++) vertex(vertices.getX(j), vertices.getY(j), vertices.getZ(j), anchor, 0, 0)
    indices.push(start, start + 1, start + 2)
  }
  for (const [digit, joint] of hand.fingers.entries()) {
    const origin = joint.proximal.position
    const first = -joint.middle.position.y
    const second = first - joint.distal.position.y
    const length = first / .42
    const base = positions.length / 3
    const sides = 10
    const rings = 16
    const anchor = 1 + digit * 3
    for (let ring = 0; ring <= rings; ring++) {
      const step = ring / rings
      const along = step * (length + .006) - .006
      const cap = 1 - ease(.88, 1.015, step)
      const radius = (.0092 - .0025 * step) * Math.sqrt(cap)
      const atJoint = along < (first + second) / 2 ? first : second
      const blend = ease(atJoint - .005, atJoint + .005, along)
      const start = anchor + Number(atJoint === second)
      for (let side = 0; side < sides; side++) {
        const angle = side * Math.PI * 2 / sides
        vertex(origin.x + radius * Math.cos(angle), origin.y - along,
          origin.z + radius * .82 * Math.sin(angle), start, start + 1, blend)
        if (!ring) continue
        const a = base + (ring - 1) * sides + side
        const next = base + (ring - 1) * sides + (side + 1) % sides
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
  const join = new THREE.Mesh(new THREE.SphereGeometry(.027, 12, 8), hand.mesh.material)
  join.position.y = .042
  join.scale.set(.89, 1.31, .80)
  wrist.add(join)
  return hand
}

function stage() {
  const stage = wingStage()
  stage.portal.door.visible = false
  stage.remote.visible = false
  stage.steiner.root.visible = false
  const melody = performer({ id: 'melody', position: [2.30, 0, -.33], heading: -1.33 })
  const waitingHand = bedsideHand(stage.fugetsu)
  const approachingHand = bedsideHand(stage.kacho)
  const shadow = contactShadow(THREE, { radius: .23, squash: .59, strength: .34 })
  shadow.position.set(.704, .521, .124)
  stage.scene.add(melody.root, shadow)
  lit(stage.scene, 0xffcdc1, [1.28, 2.17, -.02], 5.6)
  lit(stage.scene, 0xb5cffa, [.18, 1.31, -.85], 3.6)
  return { ...stage, melody, shadow, waitingHand, approachingHand }
}

function sheetFold(scene: THREE.Scene) {
  const mesh = new THREE.PlaneGeometry(.57, .38, 23, 18)
  const pattern = document.createElement('canvas')
  pattern.width = pattern.height = 128
  const ink = pattern.getContext('2d')!
  const diffuse = ink.createRadialGradient(61, 62, 5, 64, 64, 59)
  diffuse.addColorStop(0, 'rgba(150,155,131,.71)')
  diffuse.addColorStop(.48, 'rgba(150,155,131,.36)')
  diffuse.addColorStop(1, 'rgba(150,155,131,0)')
  ink.fillStyle = diffuse
  ink.fillRect(0, 0, 128, 128)
  const map = new THREE.CanvasTexture(pattern)
  map.colorSpace = THREE.SRGBColorSpace
  const cloth = new THREE.Mesh(mesh, new THREE.MeshStandardMaterial({
    map, transparent: true, depthWrite: false, roughness: 1, opacity: .8,
  }))
  const points = mesh.attributes.position!
  cloth.rotation.x = -Math.PI / 2
  cloth.position.set(.66, .519, .075)
  scene.add(cloth)
  return (t: number) => {
    const rises = ease(22.92, 27.50, t)
    const breath = Math.sin(t * 1.94) * (.004 + .012 * rises)
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i)
      const y = points.getY(i)
      const inFold = Math.exp(-(((x + .034) * 16)**2 + (y * 5.5)**2))
      points.setZ(i, .004 + (.009 + breath) * inFold)
    }
    points.needsUpdate = true
    mesh.computeVertexNormals()
  }
}

function actors(t: number, room: ReturnType<typeof stage>, mouthAt: MouthAt) {
  const { kacho, fugetsu, kaiser, melody } = room
  for (const [i, actor] of [kacho, fugetsu, kaiser, melody].entries()) reset(actor, 51 + t + .42 * i)
  fugetsu.root.position.set(.42, .521, -.64)
  fugetsu.root.rotation.y = Math.PI
  fugetsu.rig.figure.rotation.set(-Math.PI / 2 + .018, .028, -.025)
  for (const [i, leg] of fugetsu.rig.legs.entries()) leg.rotation.x += .025 + .018 * i
  fugetsu.rig.torso.position.z += .0073 * Math.sin(t * 1.94)
  kacho.root.position.set(1.30, 0, .29)
  kacho.root.rotation.y = -1.31
  kaiser.root.position.set(2.42, 0, 1.23)
  kaiser.root.rotation.y = -2.04
  const doubt = arc(t, [.54, 1.96, 6.27, 9.98])
  const stays = ease(8.64, 13.42, t)
  const kneels = ease(19.92, 23.61, t)
  kacho.head.rotation.x += .25 + .093 * doubt - .16 * stays + .09 * kneels
  kacho.head.rotation.y += .45 * doubt - .34 * stays
  kacho.rig.figure.rotation.x += .12 + .23 * kneels
  kacho.rig.figure.position.y -= .27 * kneels
  kacho.root.position.z += .018 * kneels
  const { knees, feet } = humanJointSlots(kacho.rig)
  kacho.rig.legs.forEach((leg, i) => {
    leg.rotation.x -= .41 * kneels
    kacho.rig.knees[i]!.rotation.x += .65 * kneels
    const foot = v(i ? 1.40 : 1.33, .039, i ? .61 : .37)
    reachHumanLimb({ root: leg, hinge: knees[i]!, end: feet[i]! }, foot, {
      weight: .98 * kneels,
      pole: v(1.34, .31, i ? .45 : .25),
    })
  })
  melody.head.rotation.x += .08 + .18 * arc(t, [7.9, 8.7, 10.67, 12.3])
  melody.head.rotation.y += .13 * doubt
  face(kacho, { t: t + 67, mouth: mouthAt('kacho') ?? speech(t, kachoLine), look: .23 * doubt - .42 * stays,
    details: { brow: .29 + .38 * doubt, frown: .16 + .23 * doubt, eye: .90 - .16 * stays, mouthPress: .17 } })
  face(fugetsu, { t: t + 72.8, details: { eye: .026, brow: .18, mouthPress: .10 } })
  face(kaiser, { t: t + 79, mouth: mouthAt('kaiser') ?? speech(t, kaiserLine), details: { brow: .40, mouthPress: .145 } })
  face(melody, { t: t + 76, mouth: mouthAt('melody') ?? speech(t, melodyLine), details: { brow: .33 + .11 * doubt, mouthPress: .17 } })
}

function hands(t: number, room: ReturnType<typeof stage>) {
  const { kacho, fugetsu, shadow, waitingHand, approachingHand } = room
  const rest = v(.659, .551, .125)
  const rests = ease(20.63, 24.50, t)
  const turns = ease(22.88, 24.57, t)
  const tries = ease(25.44, 26.68, t)
  const close = v(.791 - .057 * tries, .551 + .072 * (1 - turns) + .009 * tries, .127 - .019 * tries)
  touch(fugetsu, 0, { point: rest, amount: .99, fingers: v(.06, .03, -.99), palm: v(.018, -.98, -.14),
    pole: v(.78, .62, .37), pose: 'relaxed' })
  touch(kacho, 0, { point: close, amount: .98 * rests,
    fingers: v(-.42 - .21 * tries, -.04, -.88), palm: v(.08, -.55 - .44 * turns, -.68 + .77 * turns),
    pole: kacho.root.localToWorld(v(-.36, .80, -.09)), pose: 'relaxed' })
  touch(kacho, 1, { point: v(1.010, .550, .327), amount: .98 * rests,
    fingers: v(-.75, -.04, -.61), palm: v(.03, -.99, .02), pole: v(1.33, .81, .53), pose: 'relaxed' })
  settleDigits(waitingHand, .20, .12)
  settleDigits(approachingHand, .19 * turns + .24 * tries, .10 * turns + .18 * tries)
  shadow.visible = rests > .07
  return rest.clone().lerp(close, .55)
}

function settleDigits(hand: HumanHandRig | undefined, curl: number, relax: number) {
  if (!hand) return
  for (const [index, digit] of hand.fingers.entries()) {
    digit.proximal.rotation.x -= curl * (.77 + index * .09)
    digit.middle.rotation.x -= curl * (.44 + index * .06)
    digit.distal.rotation.x += relax * (1.1 - index * .13)
  }
  hand.thumb.proximal.rotation.x -= .3 * curl
}

function sceneFrame(t: number, camera: THREE.PerspectiveCamera, cue: {
  cast: ReturnType<typeof stage>; gesture: THREE.Vector3
}) {
  const { cast, gesture } = cue
  const drifts = ease(.11, 10.19, t)
  if (t < 7.95) {
    frame(camera, { at: v(.29 + .22 * drifts, 1.53, 1.26 + .18 * drifts),
      aim: head(cast.kacho).add(v(0, -.055, 0)), fov: 38 })
  } else if (t < 11.35) {
    frame(camera, { at: v(1.20, 1.41, .93), aim: head(cast.melody).add(v(0, -.08, 0)), fov: 44 })
  } else if (t < 20.10) {
    const listens = ease(14.6, 16.6, t)
    frame(camera, { at: v(.37 - .13 * listens, 1.60, 1.64),
      aim: head(cast.kacho).lerp(head(cast.kaiser), .32 + .18 * listens).add(v(0, -.10, 0)), fov: 52 })
  } else if (t < 22.75) {
    frame(camera, { at: v(1.96, 1.27, 1.15), aim: v(.93, .77, .17), fov: 52 })
  } else {
    const finishes = ease(23.1, 28.13, t)
    frame(camera, { at: gesture.clone().add(v(.09, .82 - .15 * finishes, -.69 + .06 * finishes)),
      aim: gesture.clone().add(v(-.015, -.006, -.028)), fov: 35 - 4 * finishes })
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
