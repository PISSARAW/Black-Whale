import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { accent } from './openingInvitationMotion'
import { buildRehearsal } from './rehearsal'
import { box } from './openingSet'
import { express, reach, stillFeet } from './openingScreeningDay'
import type { Troupe, TroupeActor } from './openingTroupeBeginningsCamera'

type Voice = readonly (number | undefined)[]
const { smoothstep } = THREE.MathUtils

export const roomMarks = {
  kuroro: [-.64, .93, 2.83], uvo: [1.32, -.88, -.76], franklin: [1.75, .12, -1.38],
  nobunaga: [2.28, .90, -1.36], paku: [-1.55, -.04, 1.17], salassa: [-.12, -1.58, .24],
  sheera: [-1.16, -1.11, .38], machi: [.56, -1.08, -.23], phinks: [1.04, .94, -2.57],
  feitan: [-2.10, -.91, 1.15], sharl: [.13, 1.22, -3.09],
} as const

type WorkshopCue = {
  who: TroupeActor; voice: number; begin: number; end: number; toward: TroupeActor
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
  { who: 'paku', voice: 6, begin: 45.24, end: 46.90, toward: 'kuroro' },
  { who: 'uvo', voice: 3, begin: 47.08, end: 49.78, toward: 'kuroro' },
]

function script() {
  const page = new THREE.Group()
  page.add(box([.216, .004, .292], [0, 0, 0], 0xe9d6a8))
  for (let row = 0; row < 7; row++)
    page.add(box([.125 + .015 * (row % 3), .001, .004], [.013 * (row % 3 - 1), .0025, -.083 + .034 * row], 0x726244))
  return page
}


export function salassaWorkshopChair() {
  const seat = new THREE.Group()
  const wood = 0x7d6146
  const support = 0x614936
  seat.add(box([.39, .061, .35], [0, .39, 0], wood),
    box([.39, .13, .045], [0, .80, -.15], wood))
  for (const x of [-.16, .16]) {
    seat.add(box([.044, .38, .044], [x, .19, .13], support),
      box([.048, .87, .048], [x, .435, -.14], support))
  }
  seat.position.set(roomMarks.salassa[0] - .07, 0, roomMarks.salassa[1] - .02)
  seat.rotation.y = .16
  seat.name = 'salassa-workshop-chair'
  return seat
}

export function prepareTroupeWorkshop() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x73634f)
  scene.fog = new THREE.FogExp2(0x746552, .022)
  scene.add(buildRehearsal(), new THREE.HemisphereLight(0xffe6c6, 0x605262, 1.72))
  const lamp = new THREE.PointLight(0xffd49d, 26, 10, 1.5)
  lamp.position.set(-.65, 2.66, -.54)
  const day = new THREE.PointLight(0xb9cbe7, 17, 8, 1.9)
  day.position.set(2.35, 2.43, 3.94)
  scene.add(lamp, day, box([2.35, .065, .84], [.07, .695, -.24], 0x765540))
  for (const x of [-.97, 1.11])
    for (const z of [-.55, .07])
      scene.add(box([.10, .68, .10], [x, .343, z], 0x574236))
  for (const [x, z, turn] of [[-.58, .01, -.21], [.07, -.46, .21], [-.62, -.44, -.45], [.81, -.12, .09]]) {
    const page = script()
    page.position.set(x, .732, z)
    page.rotation.y = turn
    scene.add(page)
  }
  const crown = new THREE.Group()
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.131, .13, .060, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xc68a42, roughness: .88, side: THREE.DoubleSide }))
  crown.add(band)
  for (let i = 0; i < 6; i++) {
    const phase = i * Math.PI / 3
    const peak = new THREE.Mesh(new THREE.ConeGeometry(.047, .076, 4), band.material)
    peak.position.set(.120 * Math.sin(phase), .057, .120 * Math.cos(phase))
    peak.rotation.y = phase
    crown.add(peak)
  }
  crown.rotation.z = .09
  crown.position.set(.52, .763, -.45)
  const folded = box([.34, .080, .27], [-.70, .767, -.55], 0x725580)
  const seam = box([.268, .006, .03], [-.70, .809, -.52], 0x9a84a1)
  scene.add(crown, folded, seam)
  return { scene, crown, folded, seam }
}

type Workshop = ReturnType<typeof prepareTroupeWorkshop>

function lookAtPerson(cast: Troupe[TroupeActor]['cast'], target: TroupeActor, weight: number) {
  const [x, z] = roomMarks[target]
  const { position, rotation } = cast.model.root
  const angle = Math.atan2(x - position.x, z - position.z) - rotation.y
  cast.rig.head.rotation.y += weight * THREE.MathUtils.clamp(Math.atan2(Math.sin(angle), Math.cos(angle)), -.56, .56)
  cast.rig.torso.rotation.y += .21 * weight * Math.sign(angle)
}

export function playWorkshop(set: Workshop, troupe: Troupe, {
  t, voice, cues = speakers, continuation = false,
}: { t: number; voice: Voice; cues?: readonly WorkshopCue[]; continuation?: boolean }) {
  const ids = Object.keys(roomMarks) as TroupeActor[]
  const cue = cues.find(({ begin, end }) => t >= begin - .17 && t < end + .16)
  const making = continuation ? 0 : accent(t, [8, 8.53, 12.22, 13.12])
  const testing = continuation ? 0 : accent(t, [12.49, 13.28, 15.58, 16.11])
  const joke = continuation ? 0 : accent(t, [20.90, 21.60, 22.85, 23.55])
  const named = continuation ? .55 * (1 - smoothstep(t, 0, 3)) : smoothstep(t, 46.2, 48.93)
  const dream = continuation ? accent(t, [20.4, 22.0, 29.8, 32.8]) : 0
  for (const [index, id] of ids.entries()) {
    const { cast } = troupe[id]
    const { model, rig } = cast
    const [x, z, yaw] = roomMarks[id]
    const work = ['kuroro', 'paku', 'sheera', 'machi'].includes(id) ? making : 0
    const isSpeaking = cue?.who === id
    const energy = isSpeaking ? accent(t, [cue.begin - .12, cue.begin + .31, cue.end - .18, cue.end + .14]) : 0
    model.root.visible = !(continuation && t >= 33 && id === 'salassa')
    model.root.position.set(x, 0, z)
    model.root.rotation.y = yaw
    model.animate(470 + t + .13 * index, 'idle', {
      motion() {
        rig.figure.rotation.x += .19 * work + .10 * energy
        rig.head.rotation.x += .25 * work - .08 * energy
        rig.head.rotation.z += .074 * energy * Math.sin(t * 2.93) + .038 * joke * Math.sin(index * 2.2)
        rig.arms[0].rotation.x -= .73 * energy + .34 * testing * (id === 'uvo' ? 1 : .15)
        rig.arms[0].rotation.z -= .19 * energy
        model.joints.elbows[0].rotation.x -= .67 * energy
      },
    })
    settleOn(model.root, model.joints.feet)
    stillFeet(cast, yaw)
    if (cue) lookAtPerson(cast, isSpeaking ? cue.toward : cue.who, isSpeaking ? .70 : .78)
    if (work > .01) {
      const px = id === 'kuroro' ? -.58 + .043 * Math.sin(t * 8) : id === 'paku' ? -.92 : id === 'sheera' ? -.62 : .52
      const pz = id === 'kuroro' ? .06 : id === 'paku' ? -.13 : id === 'sheera' ? -.57 : -.48
      reach(cast, { side: 1, point: new THREE.Vector3(px, .765, pz), weight: work * .83 })
    }
    if (id === 'salassa') rig.head.rotation.z += .10 * dream
    const dry = id === 'machi' ? .23 * energy : 0
    express(troupe[id], 200 + t + index * .12, {
      jaw: isSpeaking ? voice[cue.voice] ?? 0 : .11 * joke,
      smile: Math.max(0, .13 + (id === 'uvo' ? .61 * dream : .22 * dream) + .35 * joke + .31 * named + .19 * testing - dry),
      brow: .20 * energy + .24 * dry, eye: .90 + .14 * energy - .13 * dry,
      frown: .42 * dry, cheekRaise: .27 * joke,
    })
  }
  const checkCloth = continuation ? 0 : accent(t, [10.51, 11.02, 12.21, 12.83])
  set.folded.position.y = .767 + .047 * checkCloth
  set.seam.position.y = .809 + .047 * checkCloth
  set.crown.rotation.y = .055 * testing * Math.sin(t * 3)
  reach(troupe.sheera.cast, { side: 0, weight: checkCloth * .70,
    point: new THREE.Vector3(-.72, .79 + .05 * checkCloth, -.56) })
  if (testing > .01) {
    const hand = troupe.uvo.cast.model.root.localToWorld(new THREE.Vector3(-.30, 1.36 + .10 * Math.sin(t * 3), .30))
    reach(troupe.uvo.cast, { side: 0, point: hand, weight: testing })
  }
}
