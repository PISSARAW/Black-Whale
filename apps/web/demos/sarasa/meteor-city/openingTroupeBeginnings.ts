import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildFounder, buildSupporting } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { foundersMachi } from '../../../src/lib/scenery/meteor-city/cast/foundersMachi'
import { foundersUvo } from '../../../src/lib/scenery/meteor-city/cast/foundersUvo'
import { namedSupporting } from './cast/namedSupporting'
import { accent } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { handheld } from './openingMissionLive'
import { updateRangerArgument } from './openingRangerBroadcast'
import { express, reach } from './openingScreeningDay'
import { playHall, prepareHall } from './openingScreeningStart'
import { beginningsCamera, type Troupe, type TroupeActor } from './openingTroupeBeginningsCamera'
import { playWorkshop, prepareTroupeWorkshop } from './openingTroupeWorkshop'

type Voice = readonly (number | undefined)[]
const workshopCut = 8

export function makeTroupe(scene: THREE.Scene): Troupe {
  const founders = [...foundersKuroro, ...foundersUvo, ...foundersMachi]
  const child = (name: string) =>
    addInvitationActor(
      scene,
      buildFounder(
        founders.find(({ id }) => name === id)!,
        'child',
      ),
    )
  const named = (name: string) =>
    addInvitationActor(scene, buildSupporting(namedSupporting.find(({ id }) => name === id)!))
  return {
    kuroro: child('chrollo-lucilfer'),
    uvo: child('uvogin'),
    franklin: child('franklin-bordeau'),
    nobunaga: child('nobunaga-hazama'),
    paku: child('pakunoda'),
    salassa: named('sarasa'),
    sheera: named('sheila'),
    machi: child('machi-komacine'),
    phinks: child('phinks-magcub'),
    feitan: child('feitan-portor'),
    sharl: child('shalnark'),
  }
}

const stageMarks: Array<{ who: TroupeActor; x: number; z: number; yaw: number; voice?: number }> = [
  { who: 'sheera', x: -6.03, z: -10.38, yaw: 0.44 },
  { who: 'salassa', x: -5.15, z: -9.83, yaw: 0.24 },
  { who: 'franklin', x: -4.23, z: -10.54, yaw: 0.42 },
  { who: 'paku', x: -3.27, z: -9.8, yaw: 0.25 },
  { who: 'kuroro', x: -2.29, z: -10.12, yaw: 0.05, voice: 2 },
  { who: 'sharl', x: -1.43, z: -10.59, yaw: -0.12 },
  { who: 'uvo', x: -0.34, z: -9.93, yaw: -0.13, voice: 3 },
  { who: 'nobunaga', x: 0.79, z: -10.26, yaw: -0.16, voice: 15 },
  { who: 'phinks', x: 1.65, z: -10.76, yaw: -0.25 },
  { who: 'feitan', x: 2.67, z: -10.05, yaw: -0.31 },
  { who: 'machi', x: 3.75, z: -10.62, yaw: -0.5 },
]

const cues = {
  nobunaga: [0.59, 0.93, 2.13, 2.53],
  uvo: [2.67, 3.08, 4.67, 5.13],
  kuroro: [5.0, 5.51, 6.56, 6.9],
} as const

function playAuditorium(
  hall: ReturnType<typeof prepareHall>,
  troupe: Troupe,
  mix: { t: number; voice: Voice; mics: Map<TroupeActor, ReturnType<typeof handheld>> },
) {
  const { t, voice, mics } = mix
  playHall(hall, 27 + t, [])
  hall.seats.forEach(({ cast, lead, phase }) => {
    if (lead) {
      cast.model.root.visible = false
      return
    }
    const cheer = accent(t + 0.18 * Math.sin(phase * 2.5), [5.98, 6.43, 7.61, 8.2])
    const side = phase % 1.1 > 0.55 ? 0 : 1
    cast.rig.figure.rotation.x += 0.13 * cheer * Math.sin(t * 15 + phase)
    cast.rig.arms[side].rotation.x -= (1.3 + 0.35 * Math.sin(t * 12 + phase)) * cheer
    cast.rig.head.rotation.y += 0.3 * cheer * Math.cos(phase)
  })
  hall.image.visible = true
  hall.image.scale.y = 1
  hall.beam.visible = true
  hall.beam.material.uniforms.level.value = 0.57
  hall.wash.intensity = 18.4
  const bow = accent(t, [6.82, 7.21, 7.59, 8.04])
  stageMarks.forEach(({ who, x, z, yaw, voice: channel }, index) => {
    const actor = troupe[who]
    const { cast } = actor
    const { model, rig } = cast
    const keys = cues[who as keyof typeof cues]
    const punch = keys ? accent(t, keys) : 0.15 * bow
    const listens = who === 'uvo' ? 0 : accent(t, [2.83, 3.42, 4.53, 5.15])
    model.root.position.set(x, 1.06, z)
    model.root.rotation.y = yaw
    model.animate(470 + t + 0.12 * index, 'idle', {
      motion() {
        rig.figure.rotation.x += 0.12 * punch + 0.19 * bow
        rig.head.rotation.y += 0.23 * listens * Math.sign(-0.34 - x)
        rig.head.rotation.x += -0.13 * punch + 0.17 * bow
        rig.arms[0].rotation.x -= 1.02 * punch
        rig.arms[0].rotation.z -= 0.35 * punch
        model.joints.elbows[0].rotation.x -= 0.73 * punch
      },
    })
    settleOn(model.root, model.joints.feet, 1.06)
    const mic = mics.get(who)
    if (mic) {
      const grip = rig.head.localToWorld(new THREE.Vector3(0.13, -0.2, 0.16))
      reach(cast, {
        side: 1,
        point: grip.clone().add(new THREE.Vector3(0.024, -0.014, 0.01)),
        weight: 0.97,
      })
      mic.mesh.position.copy(grip)
      mic.mesh.rotation.set(0.16, 0, -0.18)
      mic.hand.pose('fist', 0.85)
    }
    express(actor, 195 + t + 0.22 * index, {
      jaw: channel === undefined ? 0 : (voice[channel] ?? 0),
      smile: 0.22 + 0.37 * punch + 0.47 * bow,
      eye: 0.9 + 0.19 * punch,
      brow: 0.39 * punch,
      cheekRaise: 0.45 * punch,
      mouthWidth: 0.38 * punch,
    })
  })
}

export function prepareTroupeBeginnings() {
  const hall = prepareHall()
  const workshop = prepareTroupeWorkshop()
  const performers = makeTroupe(hall.room)
  const rehearsing = makeTroupe(workshop.scene)
  const mics = new Map<TroupeActor, ReturnType<typeof handheld>>(
    (['kuroro', 'uvo', 'nobunaga', 'paku', 'sheera', 'salassa'] as const).map((who) => [
      who,
      handheld(performers[who], hall.room),
    ]),
  )
  const warm = new THREE.PointLight(0xffddb4, 23, 14, 1.55)
  warm.position.set(-2.87, 4.12, -6.75)
  hall.room.add(warm)
  return {
    camera: (camera: THREE.PerspectiveCamera, time: number) =>
      beginningsCamera(camera, performers, time - 470),
    scene: (time: number) => (time - 470 < workshopCut ? hall.room : workshop.scene),
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 470
      if (t < workshopCut)
        updateRangerArgument(hall.broadcast, renderer, { seconds: t, reelTime: t })
    },
    play(time: number, voice: Voice) {
      const t = time - 470
      if (t < workshopCut) playAuditorium(hall, performers, { t, voice, mics })
      else playWorkshop(workshop, rehearsing, { t, voice })
    },
  }
}
