import * as THREE from 'three'
import { addHumanHandRig } from '../../../src/lib/tour/humanHandRig'
import { settleOn } from '../../succession-opening/onirique/contact'
import { addInvitationActor } from './openingInvitationStreet'
import { accent } from './openingInvitationMotion'
import { prepareMissionResumption } from './openingMissionResumption'
import { playStageMicrophone } from './openingLiveMicrophone'
import { updateRangerArgument } from './openingRangerBroadcast'
import { express, reach } from './openingScreeningDay'
import { prepareBackstage } from './openingScreeningBackstage'
import { prepareVillainMouth } from './openingVillainMouth'

const { smoothstep } = THREE.MathUtils
const pictureStarts = 4.208333
const actStarts = 8.541667
const cliffStarts = 12.541667
const monsterStarts = 15.541667
const actorCut = 16.32
const crowdCut = 19.25
type Voice = readonly (number | undefined)[]
type Actor = ReturnType<typeof addInvitationActor>

function missionLiveCamera(camera: THREE.PerspectiveCamera, t: number, kuroro: Actor) {
  if (t < 1.24) {
    camera.position.set(-2.44 + .34 * t, 2.49, -12.56)
    camera.lookAt(.13, 2.98, 3.36)
    return 24
  }
  if (t < 2.24) {
    camera.position.set(1.7, 1.64, -7.76)
    camera.lookAt(1.87, 1.26, -5.05)
    return 41
  }
  if (t < 3.24) {
    camera.position.set(2.84, 1.49, -7.0)
    camera.lookAt(2.35, 1.28, -5.04)
    return 35
  }
  if (t < pictureStarts) {
    camera.position.set(4.85, 1.91, -6.03)
    camera.lookAt(.21, 1.6, -4.43)
    return 46
  }
  if (t < actStarts) {
    const creep = smoothstep(t, pictureStarts, actStarts)
    camera.position.set(-.83 - .57 * creep, 2.69 + .14 * creep, 1.96 - 1.62 * creep)
    camera.lookAt(-2.31, 3.17, -12.3)
    return 40
  }
  if (t < cliffStarts) {
    const drift = smoothstep(t, actStarts, cliffStarts)
    camera.position.set(-6.19 + .51 * drift, 2.41, -7.84 - .15 * drift)
    camera.lookAt(-6.09, 2.23, -10.21)
    return 42
  }
  if (t < actorCut) {
    const tighten = smoothstep(t, monsterStarts, actorCut)
    const monster = t >= monsterStarts
    camera.position.set(0, 4.2 + .13 * tighten, monster ? -8.67 - .48 * tighten : -6.17)
    camera.lookAt(.02, monster ? 4.33 + .14 * tighten : 4.21, -13.6)
    return monster ? 38 : 31
  }
  if (t < crowdCut) {
    const push = smoothstep(t, actorCut, crowdCut)
    const face = kuroro.cast.rig.head.localToWorld(new THREE.Vector3(-.043, -.054, .10))
    camera.position.copy(face).add(new THREE.Vector3(.26 - .06 * push, -.062, 1.25 - .15 * push))
    camera.lookAt(face)
    return 58 + 2.2 * push
  }
  camera.position.set(2.87, 1.55, -7.71)
  camera.lookAt(1.79, 1.18, -5.05)
  return 43
}

function countHand(actor: Actor) {
  const { model, profile } = actor.cast
  return addHumanHandRig({ THREE, root: model.root, profile, side: 'left' })
}

function raiseCount(actor: Actor, hand: ReturnType<typeof countHand>, { t, phase }: { t: number; phase: number }) {
  const { cast } = actor
  const peak = accent(t + phase, [1.01, 1.53, 3.91, 4.49])
  const fingers = t < 2.27 ? 3 : t < 3.25 ? 2 : 1
  const local = cast.model.root.localToWorld(new THREE.Vector3(-.25, 1.54, .16))
  const wrist = cast.model.joints.hands[0]
  reach(cast, { side: 0, point: local, weight: peak })
  const palm = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.15, .12, Math.PI - .14))
  wrist.quaternion.slerp(wrist.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(palm), peak)
  hand.pose('fist')
  hand.fingers.forEach((finger, index) => {
    const extended = index < fingers ? 1 : 0
    finger.proximal.rotation.x *= 1 - extended
    finger.middle.rotation.x *= 1 - extended
    finger.distal.rotation.x *= 1 - extended
    finger.proximal.rotation.z = extended * (index - .67) * .28
  })
  hand.thumb.proximal.rotation.z = 1.03
}

function playHouse(hall: ReturnType<typeof prepareMissionResumption>['stage']['hall'], t: number) {
  hall.seats.forEach(({ cast: { rig, model }, phase, x }) => {
    const delay = .094 * Math.sin(phase * 2.97)
    const cheer = accent(t + delay, [.01, .50, 1.07, 1.46])
      + .78 * accent(t + delay, [4.08, 4.67, 5.29, 6.03])
    const count = accent(t + delay, [1.07, 1.43, 3.85, 4.27])
    const laugh = accent(t + delay, [11.02, 11.63, 12.10, 12.71])
    const scare = smoothstep(t - delay, 18.96, 19.64)
    const direction = phase % 1.2 < .6 ? 1 : -1
    const arm = direction > 0 ? 1 : 0
    const energy = .45 + .55 * Math.abs(Math.sin(phase * 3.67))
    rig.head.rotation.x += -.18 * cheer - .09 * count + .22 * scare
    rig.head.rotation.y += direction * (.17 * laugh + .13 * scare)
    rig.figure.rotation.x += .093 * cheer + .12 * laugh * Math.sin(t * 15 + phase) - .16 * scare
    rig.arms[arm].rotation.x -= (2.1 * cheer + 1.92 * count) * energy
    rig.arms[arm].rotation.z += direction * (.15 * cheer + .14 * count)
    model.joints.elbows[arm].rotation.x -= .46 * (cheer + count * energy)
    if (t < 1.24 && Math.abs(x) > 3.9) rig.head.rotation.y += .10 * direction
  })
}

export function handheld(actor: Actor, room: THREE.Scene) {
  const mesh = new THREE.Group()
  mesh.add(new THREE.Mesh(new THREE.CylinderGeometry(.019, .019, .14, 12),
    new THREE.MeshStandardMaterial({ color: 0x343233 })))
  const head = new THREE.Mesh(new THREE.SphereGeometry(.039, 14, 11),
    new THREE.MeshStandardMaterial({ color: 0x899093, roughness: .8 }))
  head.position.y = .076
  mesh.add(head)
  room.add(mesh)
  const { model, profile } = actor.cast
  const hand = addHumanHandRig({ THREE, root: model.root, profile, side: 'right' })
  return { mesh, hand, actor }
}

function playPerformer(unit: ReturnType<typeof handheld>, cue: {
  x: number; t: number; jaw: number; energy: number; facing: number
}) {
  const { mesh, hand, actor } = unit
  const { model, rig } = actor.cast
  const { t, x, jaw, energy, facing } = cue
  mesh.visible = t >= pictureStarts
  model.root.visible = mesh.visible
  if (!mesh.visible) return
  model.root.position.set(x, 1.06, -10.16 + .10 * Math.sin(x))
  model.root.rotation.y = facing
  model.animate(380 + t, 'idle', {
    motion() {
      rig.head.rotation.y -= energy * .29
      rig.head.rotation.x -= energy * .11
      rig.torso.rotation.y += energy * .31
      rig.arms[0].rotation.x -= energy * .87
      rig.arms[0].rotation.z -= energy * .29
      model.joints.elbows[0].rotation.x -= energy * .54
    },
  })
  settleOn(model.root, model.joints.feet, 1.06)
  const grip = rig.head.localToWorld(new THREE.Vector3(.13, -.20, .16))
  reach(actor.cast, { side: 1, point: grip.clone().add(new THREE.Vector3(.025, -.01, 0)), weight: .99 })
  mesh.position.copy(grip)
  mesh.rotation.set(.16, 0, -.18)
  hand.pose('fist', .84)
  express(actor, 120 + t, { jaw, eye: .94 + .18 * energy, brow: .43 * energy, smile: .22 + .24 * energy })
}

function playVillain(actor: Actor, hand: ReturnType<typeof countHand>, { t, jaw }: { t: number; jaw: number }) {
  const { cast } = actor
  const { rig, model } = cast
  const reveal = smoothstep(t, actorCut - .16, actorCut + .26)
  const curl = smoothstep(t, actorCut - .08, 17.71)
  const relish = accent(t, [17.12, 17.47, 18.06, 18.43])
  const sting = accent(t, [18.37, 18.62, 18.97, 19.23])
  rig.figure.rotation.x += .093 * reveal + .05 * sting
  rig.torso.rotation.y += .14 * relish - .16 * sting
  rig.head.rotation.set(.16 * reveal - .073 * sting, .02 - .079 * relish, -.08 * relish + .04 * sting)
  const claw = rig.head.localToWorld(new THREE.Vector3(-.101 - .031 * relish, -.267 + .042 * curl, .22))
  const wrist = model.joints.hands[0]
  reach(cast, { side: 0, point: claw, weight: .94 * reveal })
  const palm = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.31, .55, Math.PI - .28))
  wrist.quaternion.slerp(wrist.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(palm), reveal)
  hand.pose('guard', .30 + .55 * curl)
  hand.fingers.forEach((finger, index) => {
    finger.proximal.rotation.x -= curl * (.30 + .10 * index)
    finger.middle.rotation.x -= curl * (.18 + .04 * index)
    finger.proximal.rotation.z = curl * (index - 1.45) * .19
  })
  express(actor, 120 + t, {
    jaw: .44 + .50 * jaw, smile: .95, teeth: .92, mouthWidth: .96, mouthSkew: -.20 + .19 * sting,
    effort: .37 + .15 * sting, eye: .86 + .21 * sting, brow: .62 + .18 * reveal,
    browAsymmetry: .22, eyeAsymmetry: .10, gaze: .13, gazeY: .05,
    cheekRaise: .62, lift: -.009, noseWrinkle: .39,
  })
}

export function prepareMissionLive() {
  const previous = prepareMissionResumption()
  const { stage } = previous
  const { hall, cast } = stage
  const newcomers = prepareBackstage(hall.room, false)
  const performers = [newcomers.sheera, newcomers.salassa, newcomers.paku].map((actor) => handheld(actor, hall.room))
  const closeAudience = hall.seats.filter(({ x, level }) => level < .26 && [1.6, 2.3, 3.5].includes(x))
    .map(({ cast: extra }) => addInvitationActor(hall.room, extra))
  const hands = closeAudience.map(countHand)
  const villainHand = countHand(cast.stageKuroro)
  const villainMouth = prepareVillainMouth(cast.stageKuroro.face)
  const villainKey = new THREE.PointLight(0xffc7aa, 0, 3.2, 1.45)
  villainKey.position.set(-5.27, 1.94, -8.87)
  hall.room.add(villainKey)
  return {
    stage,
    cast,
    closeAudience,
    performers,
    camera: (camera: THREE.PerspectiveCamera, time: number) => missionLiveCamera(camera, time - 380, cast.stageKuroro),
    scene: () => hall.room,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 380
      if (t >= pictureStarts) {
        const rel = Math.min(t - pictureStarts, 13.875)
        updateRangerArgument(hall.broadcast, renderer, { seconds: rel, reelTime: rel })
      }
    },
    play(time: number, voice: Voice) {
      const t = time - 380
      previous.play(380 - 1 / 24, [])
      playHouse(hall, t)
      closeAudience.forEach((child, index) => {
        raiseCount(child, hands[index], { t, phase: index * .035 })
        const fear = smoothstep(t, 19.12, 19.52)
        const joy = accent(t, [.1, .57, 3.97, 5.08])
        express(child, 125 + t, { jaw: Math.max(fear * .61, voice[10 + index % 2] ?? 0),
          eye: .89 + .42 * fear + .24 * joy, brow: .43 * fear + .35 * joy, smile: .11 + .56 * joy - .11 * fear })
      })
      const running = accent(t, [4.28, 4.62, 8.25, 8.64])
      const fright = accent(t, [16.12, 17.04, 19.03, 19.45])
      const kuroro = cast.stageKuroro
      const { rig, model } = kuroro.cast
      model.root.position.x -= 1.47 * smoothstep(t, 1.24, 4.10)
      if (t >= 1.24) {
        const lower = smoothstep(t, 1.24, 3.97)
        rig.arms[0].rotation.set(-.29 - .78 * running - .57 * fright, 0, -.17 - .26 * fright)
        model.joints.elbows[0].rotation.x = -.35 - .73 * running - .83 * fright
        if (lower > .88) rig.head.rotation.x -= .19 * running - .08 * fright
      }
      rig.figure.rotation.x += .20 * running + .15 * fright
      rig.head.rotation.y += .08 * running - .23 * fright
      express(kuroro, 120 + t, { jaw: Math.max(voice[2] ?? 0, voice[14] ?? 0, voice[15] ?? 0),
        smile: .30 + .59 * fright, cheekRaise: .54 * fright, eye: .93 + .25 * fright, brow: .33 + .48 * fright })
      const close = t >= actorCut && t < crowdCut
      const villainVoice = voice[15] ?? 0
      if (close) playVillain(kuroro, villainHand, { t, jaw: villainVoice })
      villainMouth(close, .25 + .75 * villainVoice)
      villainKey.intensity = 2.1 * accent(t, [16.38, 16.65, 19.10, 19.33])
      playStageMicrophone(stage.stageMic, kuroro.cast, 20)
      performers.forEach((unit, index) => {
        const energy = index === 0 ? accent(t, [8.52, 9.0, 10.02, 10.54])
          : index === 1 ? accent(t, [9.97, 10.57, 11.83, 12.65]) : 0
        playPerformer(unit, { x: [-6.49, -5.78, close ? -3.84 : -4.05][index],
          facing: [.44, -.41, .07][index], jaw: voice[[8, 9, 6][index]] ?? 0, t, energy })
      })
      const lamp = smoothstep(t, pictureStarts, pictureStarts + .22)
      hall.image.visible = t >= pictureStarts
      hall.image.scale.y = 1
      hall.beam.visible = lamp > 0
      hall.beam.material.uniforms.level.value = .63 * lamp
      hall.beam.material.uniforms.time.value = 380 + t
      hall.lens.visible = lamp > 0
      hall.wash.intensity += 12.8 * lamp
    },
  }
}
