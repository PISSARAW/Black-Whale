import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { addHumanHandRig, humanHandRig } from '../../../src/lib/tour/humanHandRig'
import { buildFounder } from './cast/castModel'
import { foundersKuroro } from './cast/foundersKuroro'
import { foundersMachi } from './cast/foundersMachi'
import { foundersUvo } from './cast/foundersUvo'
import { accent } from './openingInvitationMotion'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { addInvitationActor } from './openingInvitationStreet'
import { walkToStageMicrophone } from './openingKuroroStageWalk'
import { playStageMicrophone, prepareStageMicrophone } from './openingLiveMicrophone'
import { projectFromGallery, yellowWide } from './openingLiveProjectionCamera'
import { express, reach } from './openingScreeningDay'
import { playHall, prepareHall } from './openingScreeningStart'
import { box } from './openingSet'
import { makeTroupe } from './openingTroupeBeginnings'
import { portrait } from './openingTroupeBeginningsCamera'
import { playWorkshop, prepareTroupeWorkshop } from './openingTroupeWorkshop'

type Voice = readonly (number | undefined)[]
const { smoothstep, lerp } = THREE.MathUtils
const stageCut = 1.53
const release = 46.22
const catchAt = 47.08

function buildKeys() {
  const keys = new THREE.Group()
  keys.add(new THREE.Mesh(new THREE.TorusGeometry(.051, .0075, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xc3b082, metalness: .32, roughness: .39 })))
  keys.add(box([.027, .112, .009], [-.027, -.076, .012], 0xd2c198),
    box([.045, .025, .009], [-.029, -.122, .012], 0xd2c198),
    box([.038, .081, .015], [.023, -.071, -.024], 0x80594e))
  return keys
}

function prepareAnnouncementHall() {
  const hall = prepareHall()
  const founders = [...foundersKuroro, ...foundersUvo, ...foundersMachi]
  const child = (id: string) => addInvitationActor(hall.room, buildFounder(founders.find((item) => item.id === id)!, 'child'))
  const kuroro = child('chrollo-lucilfer')
  const uvo = child('uvogin')
  const phinks = child('phinks-magcub')
  addHumanHandRig({ THREE, root: uvo.cast.model.root, profile: uvo.cast.profile, side: 'right' })
  addHumanHandRig({ THREE, root: phinks.cast.model.root, profile: phinks.cast.profile, side: 'left' })
  const mic = prepareStageMicrophone(hall.room, kuroro.cast)
  const left = addHumanHandRig({ THREE, root: kuroro.cast.model.root, profile: kuroro.cast.profile, side: 'left' })
  const witnesses = [7, 8, 11, 17, 26, 31].map((index) => addInvitationActor(hall.room, hall.seats[index].cast))
  const keys = buildKeys()
  keys.scale.setScalar(.68)
  const keyLight = new THREE.PointLight(0xffe6c6, 13, 8, 1.51)
  keyLight.position.set(-4.05, 3.25, -7.3)
  hall.room.add(keys, keyLight)
  return { hall, kuroro, uvo, phinks, mic, left, witnesses, keys, keyLight }
}
type HallScene = ReturnType<typeof prepareAnnouncementHall>

function playKuroro({ kuroro, mic, left }: HallScene, t: number, voice: Voice) {
  const { cast } = kuroro
  const { rig } = cast
  walkToStageMicrophone(cast, Math.min(9.26, 5.79 + (t - stageCut) * .94))
  const dread = smoothstep(t, 6.32, 12.26)
  const guilt = smoothstep(t, 21.5, 25.12)
  const bow = accent(t, [27.70, 28.41, 29.12, 30.28])
  const lift = smoothstep(t, 30.33, 32.19)
  const grief = smoothstep(t, 43.18, 49.18)
  const grip = accent(t, [23.68, 24.32, 25.24, 27.19])
  rig.figure.rotation.x += .13 * guilt * (1 - lift) + .36 * bow
  rig.head.rotation.x += .115 * dread + .30 * bow + .18 * guilt * (1 - lift) - .16 * lift
  rig.head.rotation.y += -.15 * dread + .17 * lift
  rig.head.rotation.z += .07 * grip + .065 * grief * Math.sin(t * 3)
  const cloth = rig.legs[0].localToWorld(new THREE.Vector3(-.111, -.11, .047))
  const secondHand = rig.head.localToWorld(new THREE.Vector3(.277, -.315, .204))
  reach(cast, { side: 0, point: cloth, weight: grip })
  reach(cast, { side: 0, point: secondHand, weight: grief * .85 })
  left.pose('fist', .85 * Math.max(grip, grief))
  express(kuroro, t, {
    jaw: voice[2] ?? 0, smile: 0, eye: .90 - .28 * dread + .29 * lift + .28 * grief,
    brow: .26 + .56 * dread + .20 * grief, gazeY: -.56 * guilt * (1 - lift),
    mouthPress: .53 * dread + .29 * grief, frown: .43 * dread + .36 * grief,
    tremble: .51 * grief, tears: .99 * grief,
  })
  const pickup = 13.31 + (t - 5.73) * 1.2
  playStageMicrophone(mic, cast, { t: pickup, lowerBy: .057 * dread + .035 * bow })
}

function audience(stage: HallScene, t: number, voice: Voice) {
  const { hall, witnesses } = stage
  const silence = smoothstep(t, 18.91, 21.25)
  hall.seats.forEach(({ phase, cast, lead }) => {
    const { rig, model } = cast
    if (lead) model.root.visible = false
    const delay = .22 * Math.sin(phase * 2.5) + .13 * Math.cos(phase * 3.18)
    const cheer = accent(t + delay, [2.83, 4.46, 5.74, 6.88])
    const relay = smoothstep(t + delay, 31.66 + .43 * phase, 32.38 + .47 * phase)
    const help = relay * (.73 + .27 * Math.sin(phase * 6.1))
    const chosen = Math.sin(phase * 4.6) > -.28
    const arm = Math.cos(phase * 2.7) > 0 ? 1 : 0
    rig.head.rotation.y += .10 * Math.sin(t * 2 + phase) * (1 - silence) + .26 * help * Math.sin(phase)
    rig.head.rotation.x -= .14 * cheer + .17 * silence + .10 * help
    rig.figure.rotation.x += .12 * silence - .17 * help
    rig.arms[arm].rotation.x -= (cheer * 2.22 + (chosen ? help * 1.24 : 0) * 2.31)
    rig.arms[arm].rotation.z += (arm ? 1 : -1) * (.17 * cheer + .18 * help)
    model.joints.elbows[arm].rotation.x -= .43 * cheer + .33 * help
  })
  const initiative = accent(t, [29.42, 30.00, 31.95, 32.49])
  witnesses.forEach((actor, index) => {
    const alarm = smoothstep(t, 19 + .18 * index, 21.28 + .15 * index)
    const speak = index === 1 ? voice[10] ?? 0 : voice[11] ?? 0
    const breath = accent(t + .17 * index, [19.08, 19.91, 20.86, 21.71])
    const resolve = smoothstep(t, 30.75 + index * .2, 32.38 + index * .4)
    if (index === 1) {
      actor.cast.rig.arms[1].rotation.x -= 2.1 * initiative
      actor.cast.rig.figure.rotation.x -= .11 * initiative
    }
    express(actor, t + index * .11, {
      jaw: Math.max(speak, (.47 + .10 * Math.sin(index)) * breath, .22 * alarm * (1 - resolve)),
      eye: .86 + .58 * alarm * (1 - .51 * resolve), brow: .14 - .49 * alarm, lift: .027 * alarm, pallor: .33 * alarm,
      smile: .18 * (1 - alarm) + .23 * resolve, frown: .40 * alarm * (1 - .70 * resolve),
      mouthPress: .18 * alarm * (1 - resolve), gaze: .13 * Math.sin(index * 2) * alarm,
    })
  })
}

function organize(stage: HallScene, t: number, voice: Voice) {
  const { uvo, phinks, keys } = stage
  const urge = accent(t, [36.24, 37.03, 39.40, 39.95])
  const rally = accent(t, [39.76, 40.41, 42.25, 42.59])
  const handoff = accent(t, [44.81, 46.19, 47.02, 48.21])
  const from = new THREE.Vector3(-.69, 2.28, -9.72)
  const to = new THREE.Vector3(-1.62, 2.24, -9.70)
  const lower = smoothstep(t, catchAt + .12, 47.76)
  for (const [index, actor] of [uvo, phinks].entries()) {
    const { cast } = actor
    const { model, rig } = cast
    model.root.visible = t >= 36.18
    model.root.position.set(index ? -.17 : -2.02, 1.06, -10.14)
    const yaw = index ? -.25 : .21
    model.root.rotation.y = yaw
    model.animate(t + 620, 'idle', {
      motion() {
        rig.head.rotation.y += index ? -.55 * handoff : -.51 * smoothstep(t, 46.62, 48.62)
        rig.head.rotation.x -= .18 * (index ? rally : urge)
        rig.arms[0].rotation.x -= .89 * (index ? rally : urge)
        rig.arms[0].rotation.z -= .35 * (index ? rally : urge)
        model.joints.elbows[0].rotation.x -= .91 * (index ? rally : urge)
      },
    })
    settleOn(model.root, model.joints.feet, 1.06)
    for (const [side, foot] of model.joints.feet.entries()) {
      const point = foot.getWorldPosition(new THREE.Vector3())
      point.y = 1.109
      placeKuroroFoot(cast, { point, yaw, pitch: 0 }, side)
    }
    const side = index ? 0 : 1
    const target = index ? from : to.clone().add(new THREE.Vector3(-.08 * lower, -.52 * lower, .03 * lower))
    reach(cast, { side, point: target, weight: handoff })
    const curl = index ? 1 - smoothstep(t, release - .065, release + .065)
      : smoothstep(t, catchAt - .06, catchAt + .09)
    humanHandRig(model.joints.hands[side])?.pose('fist', curl * handoff * .92)
    express(actor, t, { jaw: voice[index ? 4 : 3] ?? 0, brow: .54, eye: .98, frown: .16 })
  }
  keys.visible = t >= 45.94 && t < 47.73
  const source = phinks.cast.model.joints.hands[0].localToWorld(new THREE.Vector3(-.012, -.046, .014))
  const grip = uvo.cast.model.joints.hands[1].localToWorld(new THREE.Vector3(.012, -.046, .014))
  const u = THREE.MathUtils.clamp((t - release) / (catchAt - release), 0, 1)
  keys.position.copy(source).lerp(grip, u)
  keys.position.y += .26 * Math.sin(Math.PI * u)
  keys.rotation.set(.17 + u * 6.33, -.45 + u * 6.91, .21 + u * 6.02)
}

function searchCamera(camera: THREE.PerspectiveCamera, stage: HallScene, t: number) {
  if (t < 3.06) {
    camera.position.set(-5.23, 1.82, -6.82)
    camera.lookAt(-4.64, 1.96, -10.09)
    return 40
  }
  if (t < 7.04) return projectFromGallery(camera, yellowWide)
  if (t < 19.75) {
    camera.position.set(-2.20, 2.16, -5.79)
    camera.lookAt(-3.17, 1.99, -9.93)
    return 40
  }
  if (t < 21.84) {
    const child = t < 20.86 ? stage.witnesses[4] : stage.witnesses[2]
    return portrait(camera, child, { x: .37, z: -1.38, height: .02, lens: 44 })
  }
  if (t < 29.52) {
    camera.position.set(-3.17, 2.39, -12.54)
    camera.lookAt(-2.03, 2.34, 1.05)
    return 47
  }
  if (t < 32.24) return portrait(camera, stage.witnesses[1], { x: -.34, z: -1.67, height: .24, lens: 49 })
  if (t < 34.00 || (t >= 42.4 && t < 43.81)) {
    camera.position.set(.10, 2.02, -8.67)
    camera.lookAt(.08, 1.89, .16)
    return 42
  }
  if (t >= 47.73) return portrait(camera, stage.kuroro, { x: .08, z: 1.20, height: .08, lens: 43 })
  if (t < 36.26) return portrait(camera, stage.kuroro, { x: -.40, z: 1.52, height: .08, lens: 45 })
  if (t < 39.99)
    return portrait(camera, stage.uvo, { x: -.57, z: 1.89, height: .02, lens: 47 })
  if (t >= catchAt) {
    camera.position.set(-2.23, 2.54, -7.77)
    camera.lookAt(-1.84, 2.30, -9.93)
    return 40
  }
  if (t < 46.17) return portrait(camera, stage.phinks, { x: -.47, z: 1.39, height: .10, lens: 46 })
  camera.position.set(-.98, 2.64, -7.38)
  camera.lookAt(-1.16, 2.20, -9.94)
  return 38
}

export function prepareSearchCall() {
  const workshop = prepareTroupeWorkshop()
  const group = makeTroupe(workshop.scene)
  const stage = prepareAnnouncementHall()
  return {
    camera(camera: THREE.PerspectiveCamera, time: number) {
      const t = time - 620
      if (t < .61) return portrait(camera, group.kuroro, { x: .53, z: -1.15, height: .1, lens: 45 })
      if (t < 1.04) return portrait(camera, group.uvo, { x: -.87, z: 1.63, height: .11 })
      if (t < stageCut) return portrait(camera, group.machi, { x: .59, z: 1.70, lens: 54 })
      return searchCamera(camera, stage, t)
    },
    scene: (time: number) => time - 620 < stageCut ? workshop.scene : stage.hall.room,
    play(time: number, voice: Voice) {
      const t = time - 620
      if (t < stageCut) {
        playWorkshop(workshop, group, { t: 83 + t, voice, cues: [], continuation: true })
        return
      }
      const { hall, keyLight } = stage
      playHall(hall, 12.2 + t * .009, [])
      hall.image.visible = false
      hall.beam.visible = false
      hall.lens.visible = false
      hall.rearWall.visible = t < 3.06 || t >= 7.04
      hall.balconyStructure.visible = hall.rearWall.visible
      keyLight.intensity = lerp(14, 11, smoothstep(t, 12.8, 21.1))
      playKuroro(stage, t, voice)
      audience(stage, t, voice)
      organize(stage, t, voice)
    },
  }
}
