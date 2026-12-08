import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { accent } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { playStageMicrophone } from './openingLiveMicrophone'
import { prepareMissionLive } from './openingMissionLive'
import { updateRangerArgument } from './openingRangerBroadcast'
import { express, reach } from './openingScreeningDay'

const { smoothstep } = THREE.MathUtils
const picture = 1.625
const charge = 8.04
const applause = 11.96
const praise = 16.23
type Voice = readonly (number | undefined)[]
type House = ReturnType<typeof prepareMissionLive>['stage']['hall']
type Actor = ReturnType<typeof addInvitationActor>

function finaleCamera(camera: THREE.PerspectiveCamera, t: number) {
  if (t < 1.59) {
    camera.position.set(2.88 - .14 * t, 1.55, -7.71)
    camera.lookAt(1.81, 1.18, -5.05)
    return 43
  }
  if (t < 4.23) {
    const creep = smoothstep(t, 1.59, 4.23)
    camera.position.set(-1.06 + .57 * creep, 3.17 + .32 * creep, -4.25 - .45 * creep)
    camera.lookAt(-.70 + .57 * creep, 3.73 + .33 * creep, -13.49)
    return 37
  }
  if (t < 6.39) {
    const drift = smoothstep(t, 4.23, 6.39)
    camera.position.set(-2.39 - .30 * drift, 2.19, -7.57 - .31 * drift)
    camera.lookAt(-4.21, 2.12, -10.14)
    return 42
  }
  if (t < charge) {
    camera.position.set(-1.24, 2.88, -1.4)
    camera.lookAt(-1.90, 3.42, -12.64)
    return 34
  }
  if (t < 10.36) {
    const push = smoothstep(t, charge, 10.36)
    camera.position.set(-.12 + .16 * push, 4.23, -8.0 - .41 * push)
    camera.lookAt(.06, 4.24, -13.61)
    return 32
  }
  if (t < applause) {
    camera.position.set(.56, 1.94, -4.16)
    camera.lookAt(.20, 3.55, -13.39)
    return 34
  }
  if (t < 13.2) {
    camera.position.set(-2.76, 2.72, -12.03)
    camera.lookAt(.14, 2.77, 3.74)
    return 26
  }
  if (t < praise) {
    const glide = smoothstep(t, 13.20, praise)
    camera.position.set(3.20 - .34 * glide, 1.79, -7.31 - .21 * glide)
    camera.lookAt(1.57, 1.28 + .07 * glide, -5.04)
    return 42
  }
  const creep = smoothstep(t, praise, 20)
  camera.position.set(-2.78 - .25 * creep, 2.56, -7.22 - .22 * creep)
  camera.lookAt(-4.65, 2.39, -10.03)
  return 36
}

function applauseInRows(hall: House, t: number) {
  hall.seats.forEach(({ cast, phase }) => {
    const { rig, model } = cast
    const delay = phase * .11
    const cheer = accent(t - delay, [11.63, 12.22, 14.56, 16.65])
    const clap = Math.cos(13.4 * (t - delay))
    const lean = accent(t - delay, [7.6, 8.43, 10.52, 11.69])
    rig.figure.rotation.x += .10 * lean + .06 * cheer * clap
    rig.head.rotation.x -= .12 * lean + .16 * cheer
    rig.head.rotation.y += .22 * cheer * Math.sin(phase * 2.1 + t * 1.35)
    if (cheer <= .01) return
    const sweep = phase % 1.05 < .41 ? .43 : 1
    for (const [side, signed] of [-1, 1].entries()) {
      rig.arms[side].rotation.set(-.28 - 1.03 * cheer * sweep, 0,
        signed * (.1 + cheer * (.20 + .19 * clap) * sweep))
      model.joints.elbows[side].rotation.x = -.74 - cheer * (.32 - .26 * clap)
    }
  })
}

function spectators(group: readonly Actor[], t: number, voice: Voice) {
  group.forEach((child, index) => {
    const fear = 1 - smoothstep(t, .84, 2.08)
    const delight = accent(t - index * .07, [11.71, 12.81, 15.62, 16.51])
    const mimic = accent(t - index * .11, [13.10, 13.60, 14.90, 15.81])
    const { rig, model } = child.cast
    const side = index % 2
    rig.arms[side].rotation.x -= mimic * 1.44
    rig.arms[side].rotation.z += (side ? 1 : -1) * .29 * mimic
    model.joints.elbows[side].rotation.x -= .52 * mimic
    rig.torso.rotation.y += .29 * mimic * Math.sin(index * 2)
    express(child, 144 + t, { jaw: Math.max(fear * .35, voice[10 + side] ?? 0, delight * .36),
      eye: .86 + .28 * fear + .20 * delight, brow: .34 * fear + .25 * delight, smile: .14 + .66 * delight,
      cheekRaise: .15 + .72 * delight })
  })
}

function congratulate(hall: House, kuroro: Actor, { t, voice }: { t: number; voice: Voice }) {
  const { rizole } = hall
  const { model, rig } = rizole.cast
  const praiseBeat = accent(t, [16.23, 16.90, 18.06, 18.53])
  const answer = smoothstep(t, 18.24, 18.92)
  model.root.position.set(-3.63, 1.06, -10.09)
  model.root.rotation.y = -1.15
  model.animate(400 + t, 'idle', {
    motion() {
      rig.head.rotation.x += .31 + .15 * praiseBeat
      rig.torso.rotation.y -= .18 * praiseBeat
      rig.arms[0].rotation.x -= .68 * praiseBeat
      model.joints.elbows[0].rotation.x -= .50 * praiseBeat
    },
  })
  settleOn(model.root, model.joints.feet, 1.06)
  express(rizole, 145 + t, { jaw: voice[5] ?? 0, smile: .59, cheekRaise: .36, eye: .91, brow: .14 })
  kuroro.cast.model.root.rotation.y = .62 + .59 * answer
  kuroro.cast.rig.head.rotation.y += .25 * praiseBeat
  express(kuroro, 145 + t, { jaw: voice[2] ?? 0, gaze: .25, smile: .41 + .33 * answer,
    cheekRaise: .43, eye: .96 })
}

export function prepareMissionFinale() {
  const previous = prepareMissionLive()
  const { stage: { hall, stageMic }, cast: { stageKuroro }, closeAudience } = previous
  const pakuSeat = hall.seats.find(({ lead }) => lead?.cast.identity === 'pakunoda')!
  const paku = pakuSeat.lead!
  // The live performer is separate from the seated crowd model used by the earlier chapters.
  const performers = previous.performers
  return {
    camera: (camera: THREE.PerspectiveCamera, time: number) => finaleCamera(camera, time - 400),
    scene: () => hall.room,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 400
      const rel = Math.max(0, Math.min(t - picture, 12.875))
      updateRangerArgument(hall.broadcast, renderer, { seconds: rel, reelTime: rel })
    },
    play(time: number, voice: Voice) {
      const t = time - 400
      previous.play(400 - 1 / 24, voice)
      applauseInRows(hall, t)
      spectators(closeAudience, t, voice)
      const release = smoothstep(t, 11.9, 14.78)
      const lamp = 1 - .93 * smoothstep(t, 12.54, 15.84)
      hall.image.visible = t < 15.84
      hall.beam.visible = t < 15.84
      hall.beam.material.uniforms.level.value = .63 * lamp
      hall.wash.intensity = 4.2 + 19.8 * lamp
      hall.fill.intensity += .55 * release
      hall.house.intensity += 29.5 * release
      if (t >= praise) {
        congratulate(hall, stageKuroro, { t, voice })
        playStageMicrophone(stageMic, stageKuroro.cast, { t: 20, lowerBy: .16 * smoothstep(t, praise, 17.14) })
      }
      paku.cast.model.root.visible = false
      if (t >= 4.23 && t < 6.39) {
        const { actor } = performers[2]
        const energy = accent(t, [4.23, 4.70, 5.84, 6.39])
        actor.cast.rig.torso.rotation.y += .11 * energy
        actor.cast.rig.head.rotation.y -= .24 * energy
        reach(actor.cast, { side: 0, weight: energy * .83,
          point: actor.cast.rig.torso.localToWorld(new THREE.Vector3(-.25, .02, .30)) })
        express(actor, 144 + t, { jaw: voice[6] ?? 0, smile: .57, eye: 1.02, brow: .25 })
      }
    },
  }
}
