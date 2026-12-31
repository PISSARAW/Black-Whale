import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { concertTableSeats } from './banquetSeating'
import { ease, face, performer, type Performer } from './cast'
import { concertIntroFrame, concertIntroStage, earpieces, poseIntro } from './concertIntro'
import { phrase } from './concertOpeningScore.json'
import { concertDissolve, concertVision } from './concertVision'
import { arc, progress, walk, type MouthAt } from './passage'
import { holdFlute } from './rehearsal'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const mute: MouthAt = () => undefined
const fingering: Record<number, number[]> = {
  0: [0],
  2: [0, 1, 2, 3, 4, 5],
  5: [0, 1, 2, 3],
  7: [0, 1, 2],
  9: [0, 1],
  10: [0, 2],
  11: [0],
}

export function playFlute(
  t: number,
  { melody, flute }: { melody: Performer; flute: THREE.Object3D },
  notes = phrase,
) {
  const pulse = 0.013 * Math.sin(t * 1.78) * ease(0, 0.81, t)
  melody.rig.torso.position.y += pulse
  melody.head.rotation.z += 0.024 * Math.sin(t * 1.08) * ease(0.16, 1.65, t)
  holdFlute(melody, flute, { lift: 1, breath: 1 + pulse })
  const pressures = Array.from({ length: 6 }, () => 0)
  for (const [start, stop, note] of notes as [number, number, number, number][]) {
    const down = arc(t, [start - 0.055, start + 0.036, stop - 0.11, stop - 0.009])
    for (const key of fingering[note % 12] ?? []) pressures[key] = Math.max(pressures[key]!, down)
  }
  pressures.forEach((down, index) => {
    flute.getObjectByName(`signature-flute-key-${index}`)!.position.z = 0.017 - 0.005 * down
  })
  humanJointSlots(melody.rig).hands.forEach((hand, index) => {
    for (const [digit, finger] of (humanHandRig(hand)?.fingers ?? []).entries()) {
      const down = pressures[index * 3 + (digit % 3)]!
      finger.proximal.rotation.x += 0.064 - 0.14 * down
      finger.middle.rotation.x -= 0.058 * down
    }
  })
}

function nearestTable() {
  const {
    seating: [guest, neighbor],
    chairs,
  } = concertTableSeats()
  const glass = new THREE.Group()
  const crystal = new THREE.MeshStandardMaterial({
    color: 0xe8dbd6,
    transparent: true,
    opacity: 0.52,
    roughness: 0.15,
  })
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.027, 0.092, 14, 1, true), crystal)
  cup.position.y = 0.081
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.088, 8), crystal)
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.009, 16), crystal)
  foot.position.y = -0.044
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.028, 0.038, 14),
    new THREE.MeshStandardMaterial({ color: 0x8d263b }),
  )
  liquid.position.y = 0.057
  glass.add(cup, stem, foot, liquid)
  return { guest: guest!, neighbor: neighbor!, glass, chairs }
}

function takenByMusic(t: number, { guest, neighbor, glass }: ReturnType<typeof nearestTable>) {
  const lift = ease(2.89, 4.1, t)
  const turns = ease(3.78, 5.05, t)
  guest.update(Math.min(t, 4.26) + 4.66)
  neighbor.update(Math.min(t, 4.85) + 1.9)
  guest.head.rotation.x += 0.079 * lift
  guest.head.rotation.y -= 0.09 * lift
  neighbor.head.rotation.y += 0.71 * (1 - turns)
  face(guest, { t: 3.47, details: { brow: 0.1, mouthPress: 0.035 } })
  face(neighbor, { t: 8.2, look: -0.62 + 0.64 * turns, details: { brow: 0.18 } })
  const head = guest.head.getWorldPosition(v())
  glass.position.copy(head.add(v(-0.115, -0.35 + 0.175 * lift, 0.23 - 0.045 * lift)))
  glass.rotation.set(-0.13 * lift, 0, 0.06)
  touch(guest, 0, {
    point: glass.localToWorld(v(-0.024, -0.013, -0.014)),
    amount: 0.98,
    fingers: v(0.53, 0.44, 0.19),
    palm: v(0.79, 0.14, -0.48),
    pole: guest.root.localToWorld(v(-0.41, 0.83, 0.13)),
    pose: 'book',
  })
}

function dazed(t: number, guard: Performer) {
  const attention = ease(4.38, 6.41, t)
  guard.update(Math.min(t, 6.21) + 23.69)
  guard.head.rotation.x += 0.25 * attention
  guard.head.rotation.y += 0.15 * attention
  guard.rig.figure.rotation.z -= 0.085 * attention
  face(guard, { t: 4.6, details: { eye: 1 - 0.47 * attention, brow: 0.1, mouthPress: 0.055 } })
}

function sisterMoves(
  t: number,
  { kacho, fugetsu }: ReturnType<typeof concertIntroStage>['banquet']['twins'],
) {
  const sees = arc(t, [10.49, 11.12, 11.75, 12.39])
  const checks = arc(t, [11.43, 12.16, 13.03, 14.02])
  const nods = arc(t, [12.19, 12.54, 12.66, 13.11])
  kacho.head.rotation.y -= 0.56 * checks
  kacho.head.rotation.x += 0.115 * nods
  fugetsu.head.rotation.y += 0.54 * sees + 0.65 * checks
  face(kacho, { t: t + 31, look: -0.53 * checks, details: { brow: 0.24, mouthPress: 0.18 } })
  face(fugetsu, {
    t: t + 29,
    look: 0.37 * checks,
    details: { brow: 0.25 + 0.12 * sees, mouthPress: 0.16 },
  })
  for (const [i, who] of [kacho, fugetsu].entries()) {
    const start = 16.44 + 0.33 * i
    const forward = progress(t, [start, 20.48, 0.47])
    const headsOut = ease(start - 0.17, start + 0.62, t)
    who.root.position.x += (4.56 + 0.43 * i) * forward
    who.root.position.z += (0.66 - 0.28 * i) * ease(start, start + 1.78, t)
    who.root.rotation.y = THREE.MathUtils.lerp(i ? 0.12 : -0.1, 1.54, headsOut)
    walk(who, (4.63 + 0.4 * i) * forward, ease(start, start + 0.43, t))
    who.rig.figure.rotation.x += 0.065 * headsOut
  }
}

function keeneyActs(t: number, who: Performer, mouthAt: MouthAt) {
  const arrives = progress(t, [12.72, 15.17, 0.54])
  const leaving = progress(t, [16.36, 20.45, 0.46])
  const turnsOut = ease(14.7, 15.46, t)
  const rotates = ease(16, 16.86, t)
  const points = arc(t, [14.68, 15.18, 15.89, 16.66])
  who.update(t + 7.25)
  who.root.visible = t >= 12.75
  const lane = ease(17.04, 19.12, t)
  who.root.position.set(10.56 - 1.45 * arrives + 3.61 * leaving, 0, -15.53 + 0.61 * lane)
  who.root.rotation.y =
    -Math.PI / 2 +
    (Math.PI / 2) * (turnsOut + rotates) -
    0.19 * arc(t, [17.04, 17.72, 18.56, 19.12])
  const pacing = arc(t, [12.73, 13.27, 14.63, 15.16]) + ease(16.41, 16.87, t)
  if (pacing > 0) walk(who, 1.45 * arrives + 3.61 * leaving, pacing)
  who.head.rotation.y -= 0.83 * turnsOut * (1 - rotates)
  face(who, { t: t + 3.3, mouth: mouthAt('keeney'), details: { brow: 0.25, mouthPress: 0.15 } })
  touch(who, 1, {
    point: who.root.position.clone().add(v(0.55, 1.22, 0.04)),
    amount: 0.95 * points,
    fingers: v(1, 0.11, 0.04),
    palm: v(0.12, 0.11, -0.89),
    pole: who.root.position.clone().add(v(0.24, 0.86, 0.28)),
    pose: 'point',
  })
}

function hallFrame(t: number, camera: THREE.PerspectiveCamera, stage: ReturnType<typeof setup>) {
  const { intro, table, keeney } = stage
  const { twins } = intro.banquet
  camera.far = 230
  if (t < 3.25) {
    concertIntroFrame(t + 20, camera, intro)
    return
  }
  camera.up.set(0, 1, 0)
  if (t < 10.5) {
    const slide = ease(3.25, 6.5, t)
    camera.position.set(4.99 + 1.87 * slide, 1.42 + 0.05 * slide, -12.99 - 0.58 * slide)
    const aim = table.guest.head.getWorldPosition(v()).lerp(v(7.91, 1.38, -16.42), slide)
    camera.lookAt(aim.add(v(0.11, -0.045, 0)))
    camera.fov = 48
  } else if (t < 13.75) {
    const wait = ease(10.5, 13.75, t)
    camera.position.set(7.33 + 0.11 * wait, 1.54, -14.68 - 0.06 * wait)
    camera.lookAt(7.63, 1.41, -16.32)
    camera.fov = 50
  } else if (t < 17) {
    const move = ease(13.75, 17, t)
    camera.position.set(7.68 + 0.23 * move, 1.47, -14.99 - 0.09 * move)
    camera.lookAt(keeney.head.getWorldPosition(v()).add(v(-0.17, -0.29, 0)))
    camera.fov = 50
  } else {
    const k = twins.kacho.root.position
    const f = twins.fugetsu.root.position
    const centre = k.clone().lerp(f, 0.38)
    const lowers = ease(17, 19.25, t)
    camera.position.set(Math.max(6.58, centre.x - 1.77), 1.24 - 0.37 * lowers, -15.4)
    camera.lookAt(centre.add(v(0.92, 1.03, -0.05)))
    camera.fov = 61
  }
  camera.updateProjectionMatrix()
}

function setup() {
  const intro = concertIntroStage()
  const table = nearestTable()
  const keeney = performer({ id: 'keeney', position: [10.56, 0, -15.53], heading: -Math.PI / 2 })
  const { kacho, fugetsu } = intro.banquet.twins
  const twinMarks = { kacho: kacho.root.position.clone(), fugetsu: fugetsu.root.position.clone() }
  earpieces(keeney).forEach((piece) => (piece.visible = true))
  intro.banquet.scene.add(
    table.guest.root,
    table.neighbor.root,
    table.chairs,
    table.glass,
    keeney.root,
  )
  return { intro, table, keeney, twinMarks }
}

function poseHall(t: number, stage: ReturnType<typeof setup>, mouthAt: MouthAt) {
  const { intro, table, keeney, twinMarks } = stage
  const { twins } = intro.banquet
  twins.kacho.root.position.copy(twinMarks.kacho)
  twins.fugetsu.root.position.copy(twinMarks.fugetsu)
  poseIntro(t + 20, intro, mute)
  const { banquet, guard } = intro
  for (const [i, guest] of banquet.guests.entries())
    guest.update(39.97 + i * 0.48 + Math.min(t, 3.69 + (i % 5) * 0.28))
  playFlute(t, intro)
  takenByMusic(t, table)
  dazed(t, guard)
  sisterMoves(t, banquet.twins)
  keeneyActs(t, keeney, mouthAt)
}

export {
  hallFrame as concertOpeningFrame,
  poseHall as poseConcertOpening,
  setup as concertOpeningStage,
}

export function concertOpening(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = setup()
  const { intro } = stage
  const vision = concertVision()
  const dissolve = concertDissolve(renderer)
  return (t: number, mouthAt: MouthAt) => {
    const drawHall = () => {
      poseHall(t, stage, mouthAt)
      hallFrame(t, camera, stage)
      renderer.render(intro.banquet.scene, camera)
    }
    const drawVision = () => {
      vision.melody.update(t + 24.73)
      vision.melody.head.rotation.x += 0.046
      vision.melody.head.rotation.y -= 0.082
      playFlute(t, vision)
      vision.frame(t, camera)
      renderer.render(vision.scene, camera)
    }
    if (t < 6.5 || t >= 10.5) drawHall()
    else if (t < 7.1) dissolve(ease(6.5, 7.1, t), [drawHall, drawVision])
    else drawVision()
  }
}
