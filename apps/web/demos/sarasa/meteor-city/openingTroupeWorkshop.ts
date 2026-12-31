import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { accent } from './openingInvitationMotion'
import { buildRehearsal } from '../../../src/lib/scenery/meteor-city/rehearsal'
import { box } from './openingSet'
import { express, reach, stillFeet } from './openingScreeningDay'
import type { Troupe, TroupeActor } from './openingTroupeBeginningsCamera'

type Voice = readonly (number | undefined)[]
const { smoothstep } = THREE.MathUtils

export const roomMarks = {
  kuroro: [-0.64, 0.93, 2.83],
  uvo: [1.32, -0.88, -0.76],
  franklin: [1.75, 0.12, -1.38],
  nobunaga: [2.28, 0.9, -1.36],
  paku: [-1.55, -0.04, 1.17],
  salassa: [-0.12, -1.58, 0.24],
  sheera: [-1.16, -1.11, 0.38],
  machi: [0.56, -1.08, -0.23],
  phinks: [1.04, 0.94, -2.57],
  feitan: [-2.1, -0.91, 1.15],
  sharl: [0.13, 1.22, -3.09],
} as const

type WorkshopCue = {
  who: TroupeActor
  voice: number
  begin: number
  end: number
  toward: TroupeActor
}
const speakers: readonly WorkshopCue[] = [
  { who: 'machi', voice: 12, begin: 16.29, end: 18.4, toward: 'uvo' },
  { who: 'uvo', voice: 3, begin: 18.66, end: 20.72, toward: 'machi' },
  { who: 'machi', voice: 12, begin: 20.91, end: 22.66, toward: 'uvo' },
  { who: 'franklin', voice: 0, begin: 22.87, end: 25.58, toward: 'machi' },
  { who: 'paku', voice: 6, begin: 25.74, end: 28.74, toward: 'sheera' },
  { who: 'phinks', voice: 4, begin: 29.25, end: 32.55, toward: 'salassa' },
  { who: 'kuroro', voice: 2, begin: 32.75, end: 36.08, toward: 'phinks' },
  { who: 'sharl', voice: 1, begin: 36.32, end: 39.68, toward: 'kuroro' },
  { who: 'franklin', voice: 0, begin: 40.07, end: 41.72, toward: 'kuroro' },
  { who: 'uvo', voice: 3, begin: 41.88, end: 43.24, toward: 'franklin' },
  { who: 'nobunaga', voice: 15, begin: 43.42, end: 45.09, toward: 'uvo' },
  { who: 'paku', voice: 6, begin: 45.24, end: 46.9, toward: 'kuroro' },
  { who: 'uvo', voice: 3, begin: 47.08, end: 49.78, toward: 'kuroro' },
]

function script() {
  const page = new THREE.Group()
  page.add(box([0.216, 0.004, 0.292], [0, 0, 0], 0xe9d6a8))
  for (let row = 0; row < 7; row++)
    page.add(
      box(
        [0.125 + 0.015 * (row % 3), 0.001, 0.004],
        [0.013 * ((row % 3) - 1), 0.0025, -0.083 + 0.034 * row],
        0x726244,
      ),
    )
  return page
}

export function salassaWorkshopChair() {
  const seat = new THREE.Group()
  const wood = 0x7d6146
  const support = 0x614936
  seat.add(
    box([0.39, 0.061, 0.35], [0, 0.39, 0], wood),
    box([0.39, 0.13, 0.045], [0, 0.8, -0.15], wood),
  )
  for (const x of [-0.16, 0.16]) {
    seat.add(
      box([0.044, 0.38, 0.044], [x, 0.19, 0.13], support),
      box([0.048, 0.87, 0.048], [x, 0.435, -0.14], support),
    )
  }
  seat.position.set(roomMarks.salassa[0] - 0.07, 0, roomMarks.salassa[1] - 0.02)
  seat.rotation.y = 0.16
  seat.name = 'salassa-workshop-chair'
  return seat
}

export function prepareTroupeWorkshop() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x73634f)
  scene.fog = new THREE.FogExp2(0x746552, 0.022)
  scene.add(buildRehearsal(), new THREE.HemisphereLight(0xffe6c6, 0x605262, 1.72))
  const lamp = new THREE.PointLight(0xffd49d, 26, 10, 1.5)
  lamp.position.set(-0.65, 2.66, -0.54)
  const day = new THREE.PointLight(0xb9cbe7, 17, 8, 1.9)
  day.position.set(2.35, 2.43, 3.94)
  scene.add(lamp, day, box([2.35, 0.065, 0.84], [0.07, 0.695, -0.24], 0x765540))
  for (const x of [-0.97, 1.11])
    for (const z of [-0.55, 0.07]) scene.add(box([0.1, 0.68, 0.1], [x, 0.343, z], 0x574236))
  for (const [x, z, turn] of [
    [-0.58, 0.01, -0.21],
    [0.07, -0.46, 0.21],
    [-0.62, -0.44, -0.45],
    [0.81, -0.12, 0.09],
  ]) {
    const page = script()
    page.position.set(x, 0.732, z)
    page.rotation.y = turn
    scene.add(page)
  }
  const crown = new THREE.Group()
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.131, 0.13, 0.06, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xc68a42, roughness: 0.88, side: THREE.DoubleSide }),
  )
  crown.add(band)
  for (let i = 0; i < 6; i++) {
    const phase = (i * Math.PI) / 3
    const peak = new THREE.Mesh(new THREE.ConeGeometry(0.047, 0.076, 4), band.material)
    peak.position.set(0.12 * Math.sin(phase), 0.057, 0.12 * Math.cos(phase))
    peak.rotation.y = phase
    crown.add(peak)
  }
  crown.rotation.z = 0.09
  crown.position.set(0.52, 0.763, -0.45)
  const folded = box([0.34, 0.08, 0.27], [-0.7, 0.767, -0.55], 0x725580)
  const seam = box([0.268, 0.006, 0.03], [-0.7, 0.809, -0.52], 0x9a84a1)
  scene.add(crown, folded, seam)
  return { scene, crown, folded, seam }
}

type Workshop = ReturnType<typeof prepareTroupeWorkshop>

function lookAtPerson(cast: Troupe[TroupeActor]['cast'], target: TroupeActor, weight: number) {
  const [x, z] = roomMarks[target]
  const { position, rotation } = cast.model.root
  const angle = Math.atan2(x - position.x, z - position.z) - rotation.y
  cast.rig.head.rotation.y +=
    weight * THREE.MathUtils.clamp(Math.atan2(Math.sin(angle), Math.cos(angle)), -0.56, 0.56)
  cast.rig.torso.rotation.y += 0.21 * weight * Math.sign(angle)
}

export function playWorkshop(
  set: Workshop,
  troupe: Troupe,
  {
    t,
    voice,
    cues = speakers,
    continuation = false,
  }: { t: number; voice: Voice; cues?: readonly WorkshopCue[]; continuation?: boolean },
) {
  const ids = Object.keys(roomMarks) as TroupeActor[]
  const cue = cues.find(({ begin, end }) => t >= begin - 0.17 && t < end + 0.16)
  const making = continuation ? 0 : accent(t, [8, 8.53, 12.22, 13.12])
  const testing = continuation ? 0 : accent(t, [12.49, 13.28, 15.58, 16.11])
  const joke = continuation ? 0 : accent(t, [20.9, 21.6, 22.85, 23.55])
  const named = continuation ? 0.55 * (1 - smoothstep(t, 0, 3)) : smoothstep(t, 46.2, 48.93)
  const dream = continuation ? accent(t, [20.4, 22.0, 29.8, 32.8]) : 0
  for (const [index, id] of ids.entries()) {
    const { cast } = troupe[id]
    const { model, rig } = cast
    const [x, z, yaw] = roomMarks[id]
    const work = ['kuroro', 'paku', 'sheera', 'machi'].includes(id) ? making : 0
    const isSpeaking = cue?.who === id
    const energy = isSpeaking
      ? accent(t, [cue.begin - 0.12, cue.begin + 0.31, cue.end - 0.18, cue.end + 0.14])
      : 0
    model.root.visible = !(continuation && t >= 33 && id === 'salassa')
    model.root.position.set(x, 0, z)
    model.root.rotation.y = yaw
    model.animate(470 + t + 0.13 * index, 'idle', {
      motion() {
        rig.figure.rotation.x += 0.19 * work + 0.1 * energy
        rig.head.rotation.x += 0.25 * work - 0.08 * energy
        rig.head.rotation.z +=
          0.074 * energy * Math.sin(t * 2.93) + 0.038 * joke * Math.sin(index * 2.2)
        rig.arms[0].rotation.x -= 0.73 * energy + 0.34 * testing * (id === 'uvo' ? 1 : 0.15)
        rig.arms[0].rotation.z -= 0.19 * energy
        model.joints.elbows[0].rotation.x -= 0.67 * energy
      },
    })
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, yaw)
    if (cue) lookAtPerson(cast, isSpeaking ? cue.toward : cue.who, isSpeaking ? 0.7 : 0.78)
    if (work > 0.01) {
      const px =
        id === 'kuroro'
          ? -0.58 + 0.043 * Math.sin(t * 8)
          : id === 'paku'
            ? -0.92
            : id === 'sheera'
              ? -0.62
              : 0.52
      const pz = id === 'kuroro' ? 0.06 : id === 'paku' ? -0.13 : id === 'sheera' ? -0.57 : -0.48
      reach(cast, { side: 1, point: new THREE.Vector3(px, 0.765, pz), weight: work * 0.83 })
    }
    if (id === 'salassa') rig.head.rotation.z += 0.1 * dream
    const dry = id === 'machi' ? 0.23 * energy : 0
    express(troupe[id], 200 + t + index * 0.12, {
      jaw: isSpeaking ? (voice[cue.voice] ?? 0) : 0.11 * joke,
      smile: Math.max(
        0,
        0.13 +
          (id === 'uvo' ? 0.61 * dream : 0.22 * dream) +
          0.35 * joke +
          0.31 * named +
          0.19 * testing -
          dry,
      ),
      brow: 0.2 * energy + 0.24 * dry,
      eye: 0.9 + 0.14 * energy - 0.13 * dry,
      frown: 0.42 * dry,
      cheekRaise: 0.27 * joke,
    })
  }
  const checkCloth = continuation ? 0 : accent(t, [10.51, 11.02, 12.21, 12.83])
  set.folded.position.y = 0.767 + 0.047 * checkCloth
  set.seam.position.y = 0.809 + 0.047 * checkCloth
  set.crown.rotation.y = 0.055 * testing * Math.sin(t * 3)
  reach(troupe.sheera.cast, {
    side: 0,
    weight: checkCloth * 0.7,
    point: new THREE.Vector3(-0.72, 0.79 + 0.05 * checkCloth, -0.56),
  })
  if (testing > 0.01) {
    const hand = troupe.uvo.cast.model.root.localToWorld(
      new THREE.Vector3(-0.3, 1.36 + 0.1 * Math.sin(t * 3), 0.3),
    )
    reach(troupe.uvo.cast, { side: 0, point: hand, weight: testing })
  }
}
