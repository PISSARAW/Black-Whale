import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import {
  avEncounterCamera,
  encounterEnd,
  playAvEncounter,
  prepareAvEncounter,
} from './openingAvEncounter'
import { buildKeptTape } from './openingSecondTape'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { box } from './openingSet'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'

export const councilReturn = 153.48
const intro = 140.57
const bouquetDown = 143.37
const tapeIn = 147.13
const { lerp, smoothstep } = THREE.MathUtils
const slot = new THREE.Vector3(2.208, 0.602, -0.595)
const sill = new THREE.Vector3(-0.49, 0.66, 0.59)
const travel = [
  { time: 140.13, x: -2.02, z: 2.46, paceX: 0.0, paceZ: -0.55 },
  { time: 141.52, x: -1.32, z: 1.68, paceX: 0.71, paceZ: -0.5 },
  { time: 142.63, x: -0.59, z: 1.21, paceX: 0.48, paceZ: -0.19 },
  { time: 143.3, x: -0.26, z: 1.04, paceX: 0.66, paceZ: -0.43 },
  { time: 144.44, x: 0.74, z: 0.47, paceX: 1.03, paceZ: -0.24 },
  { time: 145.03, x: 1.4, z: 0.34, paceX: 1.03, paceZ: -0.63 },
  { time: 145.38, x: 1.62, z: 0.015, paceX: 0.23, paceZ: -1.16 },
  { time: 145.77, x: 1.59, z: -0.43, paceX: 0, paceZ: 0 },
]
const steps = [
  140.22, 140.57, 140.97, 141.36, 141.77, 142.17, 142.6, 143.04, 143.43, 143.8, 144.19, 144.57,
  144.94, 145.31, 145.63,
]

function makeStand(scene: THREE.Scene) {
  scene.add(box([0.6, 0.055, 0.49], [sill.x + 0.06, 0.626, sill.z], 0x7d6048))
  for (const x of [-0.2, 0.31]) {
    for (const z of [-0.19, 0.18])
      scene.add(box([0.045, 0.59, 0.048], [sill.x + x, 0.297, sill.z + z], 0x604735))
  }
}

function crtOverlay(screen: THREE.Mesh) {
  const overlay = new THREE.Mesh(
    screen.geometry,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { seconds: { value: 0 }, gain: { value: 0 } },
      vertexShader: `
      varying vec2 cell;
      void main() {
        cell = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
      fragmentShader: `
      varying vec2 cell;
      uniform float seconds;
      uniform float gain;
      void main() {
        vec2 dotCell = floor(vec2(cell.x * 214., cell.y * 155. + seconds * 250.));
        float n = fract(sin(dot(dotCell, vec2(12.9898,78.233))) * 43758.5453);
        float scan = .7 + .25 * sin(cell.y * 521. + seconds * 81.);
        float sweep = .11 * sin(cell.y * 9. - seconds * 11.) + .13 * sin(cell.y * 17.4 + seconds * 4.);
        float white = .13 + n * .51 + sweep;
        gl_FragColor = vec4(vec3(.69, .81, .80) * white * scan, gain);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  )
  overlay.position.copy(screen.position).add(new THREE.Vector3(0, 0, 0.003))
  screen.parent!.add(overlay)
  return overlay
}

export function prepareVideoRoom() {
  const av = prepareAvEncounter()
  makeStand(av.scene)
  const { scene, room } = av
  const screen = room.getObjectByName('av-crt-screen') as THREE.Mesh
  const overlay = crtOverlay(screen)
  const tape = buildKeptTape()
  tape.visible = false
  const glow = new THREE.PointLight(0x9bc7ce, 0, 4.7, 1.6)
  glow.position.set(1.84, 1.18, -0.46)
  const recording = box([0.007, 0.015, 0.019], [2.209, 0.604, -0.372], 0x71927b)
  const led = recording.material
  scene.add(tape, glow, recording)
  return { av, tape, glow, overlay, led }
}
type VideoRoom = ReturnType<typeof prepareVideoRoom>
type Voice = readonly (number | undefined)[]

function smoothPosition(t: number) {
  const index = travel.findIndex((key) => key.time > t)
  const last = travel.at(-1)!
  if (index < 0) return new THREE.Vector3(last.x, 0, last.z)
  if (index === 0) return new THREE.Vector3(travel[0].x, 0, travel[0].z)
  const a = travel[index - 1]
  const b = travel[index]
  const span = b.time - a.time
  const u = (t - a.time) / span
  const ease = u * u * (3 - 2 * u)
  const x = lerp(a.x, b.x, ease) + span * u * (1 - u) * (a.paceX * (1 - u) - b.paceX * u)
  const z = lerp(a.z, b.z, ease) + span * u * (1 - u) * (a.paceZ * (1 - u) - b.paceZ * u)
  return new THREE.Vector3(x, 0, z)
}

function face(
  actor: VideoRoom['av']['kuroro'],
  t: number,
  expression: Partial<typeof EXPRESSION_REST>,
) {
  const blink = Math.max(0, 1 - Math.abs((t % 3.13) - 1.14) / 0.12)
  drawExpressionFace(
    actor.face,
    { ...EXPRESSION_REST, ...expression, eye: (expression.eye ?? 0.95) * (1 - 0.88 * blink) },
    t,
  )
}

function aim(t: number) {
  const turn = smoothstep(t, 140.7, 141.92)
  return (
    lerp(Math.PI - 0.23, 1.68, turn) +
    1.17 * smoothstep(t, 144.57, 145.45) -
    1.19 * smoothstep(t, 145.48, 146.06)
  )
}

function anchor(t: number, side: number) {
  const yaw = aim(t)
  const point = smoothPosition(t + 0.17)
  point.add(
    new THREE.Vector3(side ? 0.087 : -0.087, 0.046, 0.04).applyAxisAngle(
      THREE.Object3D.DEFAULT_UP,
      yaw,
    ),
  )
  return { point, yaw }
}

function footTrack(t: number, side: number) {
  const track = steps.filter((_, index) => index % 2 === side)
  const index = Math.max(
    0,
    track.findLastIndex((stamp) => stamp <= t),
  )
  const time = track[index]
  const next = track[index + 1]
  const at = anchor(time, side)
  if (!next || t < time + 0.415) return { ...at, pitch: 0 }
  const u = smoothstep(t, time + 0.415, next)
  const landing = anchor(next, side)
  at.point.lerp(landing.point, u)
  at.point.y += 0.058 * Math.sin(Math.PI * u)
  return { point: at.point, yaw: lerp(at.yaw, landing.yaw, u), pitch: lerp(0.13, -0.083, u) }
}

function grip(cast: CastModel, target: THREE.Vector3, blend: number) {
  const { model, rig } = cast
  const arm = { root: rig.arms[1], hinge: model.joints.elbows[1], end: model.joints.hands[1] }
  reachHumanLimb(arm, target, { weight: blend, reference: arm.root.quaternion.clone() })
  humanHandRig(arm.end)?.pose('fist', 0.54 * blend)
}

function bouquetPose(stage: VideoRoom, t: number, blend: number) {
  const {
    av: { bouquet, kuroro },
  } = stage
  const { model } = kuroro.cast
  const palm = model.joints.hands[1]
  if (t <= bouquetDown) {
    if (bouquet.parent !== palm) palm.add(bouquet)
    bouquet.position.set(0.022, -0.049, 0.048)
    const upright = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(-0.3 - 1.19 * blend, 0.39 * blend, -0.17 + 0.06 * blend, 'YXZ'),
    )
    grip(kuroro.cast, sill.clone().add(new THREE.Vector3(-0.068, 0.039, -0.06)), blend)
    bouquet.quaternion.copy(
      palm.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(upright),
    )
  } else {
    if (bouquet.parent !== stage.av.scene) stage.av.scene.add(bouquet)
    bouquet.position.copy(sill)
    bouquet.rotation.set(-1.49, 0.39, -0.11, 'YXZ')
  }
}

function loadTape(stage: VideoRoom, t: number) {
  const {
    tape,
    av: { kuroro },
  } = stage
  const { model } = kuroro.cast
  const fetch = smoothstep(t, 144.63, 145.53)
  const align = smoothstep(t, 145.6, 146.48)
  const insert = smoothstep(t, 146.57, tapeIn)
  const release = smoothstep(t, tapeIn, 147.64)
  const front = slot.clone().add(new THREE.Vector3(-0.22, 0, 0))
  const inShirt = model.root.localToWorld(new THREE.Vector3(0.09, 0.84, 0.149))
  tape.position.copy(inShirt.lerp(front, align)).lerp(slot, insert)
  tape.rotation.set(-0.48 - 1.09 * align, -0.91 - 0.66 * align, 0.19 * (1 - align), 'YXZ')
  const hold = new THREE.Vector3(0.055, -0.035, -0.014)
  const wrist = tape.localToWorld(hold)
  grip(kuroro.cast, wrist, fetch * (1 - release))
  if (t <= 146.57)
    tape.position
      .copy(model.joints.hands[1].getWorldPosition(new THREE.Vector3()))
      .sub(hold.applyQuaternion(tape.quaternion))
  tape.visible = t >= 145.38 && t < tapeIn - 0.03
}

function playKuroro(stage: VideoRoom, t: number, jaw: number) {
  const {
    av: { kuroro },
  } = stage
  const { model } = kuroro.cast
  const eyesAtDoor = smoothstep(t, 140.64, 141.25) * (1 - smoothstep(t, 141.63, 142.49))
  const lower = smoothstep(t, 142.43, bouquetDown) * (1 - smoothstep(t, bouquetDown, 143.8))
  const crouch = smoothstep(t, 145.09, 145.96) * (1 - smoothstep(t, tapeIn + 0.33, 148.09))
  const answer = smoothstep(t, 148.45, 151.02) * (1 - 0.39 * smoothstep(t, 152.37, 153.15))
  const listen = smoothstep(t, tapeIn + 0.3, 148.72)
  const moving = 1 - smoothstep(t, 145.07, 145.65)
  const swing = 0.262 * moving * Math.sin((t - intro) * 8.3)
  model.root.position.copy(smoothPosition(t))
  model.root.rotation.y = aim(t) + 1.15 * answer
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.11 * lower + 0.28 * crouch
      rig.torso.rotation.y += 0.2 * answer - 0.13 * eyesAtDoor
      rig.knees[0].rotation.x += 0.36 * crouch
      rig.knees[1].rotation.x += 0.36 * crouch
      rig.arms[0].rotation.x -= swing + 0.46 * crouch
      rig.arms[1].rotation.set(-0.4 + 0.054 * swing + 0.31 * listen, -0.13, 0.14)
      model.joints.elbows[1].rotation.x = -1.04 + 0.73 * listen
      rig.head.rotation.y += -0.64 * eyesAtDoor + 0.56 * answer
      rig.head.rotation.x += 0.25 * lower + 0.31 * crouch - 0.11 * listen
    },
  })
  settleOn(model.root, model.joints.feet)
  model.root.position.x += 0.108 * crouch
  model.root.position.y -= 0.017 * moving + 0.135 * crouch
  for (const side of [0, 1]) placeKuroroFoot(kuroro.cast, footTrack(t, side), side)
  bouquetPose(stage, t, lower)
  if (t >= 144.63) loadTape(stage, t)
  face(kuroro, t, {
    jaw,
    eye: 0.95 + 0.11 * listen,
    brow: 0.24 * eyesAtDoor - 0.12 * answer,
    gazeY: -0.32 * crouch + 0.12 * listen,
    gaze: 0.46 * eyesAtDoor - 0.15 * answer,
    mouthPress: 0.17 * eyesAtDoor,
  })
}

function playPaku(stage: VideoRoom, t: number, jaw: number) {
  const {
    av: { paku },
  } = stage
  const { model } = paku.cast
  const pivot = smoothstep(t, 141.33, 143.45)
  const approach = smoothstep(t, 143.26, 145.45)
  const question = smoothstep(t, 143.71, 144.34) * (1 - smoothstep(t, 145.32, 146.15))
  const look = smoothstep(t, 147.35, 148.51)
  const surprise = smoothstep(t, 150.25, 151.63)
  const joinsKuroro = smoothstep(t, intro, 143.2)
  model.root.position.set(
    0.575 + 0.31 * approach + 0.045 * (1 - joinsKuroro),
    0,
    lerp(-1.09, 0.24, joinsKuroro) - 1.23 * approach,
  )
  model.root.rotation.y = lerp(-0.77, -1.17, pivot) + 2.58 * approach - 0.66 * surprise
  model.animate(t, 'idle', {
    motion(rig) {
      const firstStep = Math.sin(Math.PI * smoothstep(t, 143.26, 144.35))
      const secondStep = Math.sin(Math.PI * smoothstep(t, 144.34, 145.45))
      rig.legs[0].rotation.x -= 0.37 * firstStep - 0.15 * secondStep
      rig.legs[1].rotation.x -= 0.37 * secondStep - 0.13 * firstStep
      rig.knees[0].rotation.x += 0.54 * firstStep
      rig.knees[1].rotation.x += 0.56 * secondStep
      const step = Math.sin((t - intro) * 9.2) * Math.sin(Math.PI * joinsKuroro)
      rig.legs[0].rotation.x += 0.27 * step
      rig.legs[1].rotation.x -= 0.27 * step
      rig.knees[0].rotation.x += 0.36 * Math.max(0, -step)
      rig.knees[1].rotation.x += 0.36 * Math.max(0, step)
      rig.head.rotation.y += -0.35 * question + 0.21 * look + 0.33 * surprise
      rig.head.rotation.x += 0.12 * question - 0.16 * look - 0.1 * surprise
      rig.head.rotation.z += 0.108 * question + 0.089 * surprise
      rig.arms[0].rotation.x -= 0.57 * question + 0.13 * look
      model.joints.elbows[0].rotation.x -= 0.61 * question
      rig.arms[1].rotation.x -= 0.18 * surprise
      model.joints.elbows[1].rotation.x -= 0.51 * surprise
    },
  })
  settleOn(model.root, model.joints.feet)
  face(paku, t, {
    jaw,
    eye: 0.94 + 0.16 * surprise,
    brow: 0.23 * question - 0.31 * surprise,
    gaze: -0.18 * question + 0.32 * surprise,
    gazeY: 0.13 * look,
    smile: 0.13 + 0.25 * surprise,
  })
}

function playbackTime(seconds: number) {
  return lerp(intro, councilReturn, (seconds - encounterEnd) / (councilReturn - encounterEnd))
}

export function playVideoRoom(stage: VideoRoom, seconds: number, voice: Voice) {
  if (seconds < encounterEnd) {
    playAvEncounter(stage.av, seconds, voice)
    stage.overlay.material.uniforms.gain.value = 0
    stage.glow.intensity = 0
    return
  }
  const t = playbackTime(seconds)
  stage.av.door.rotation.y = 1.38
  playKuroro(stage, t, voice[2] ?? 0)
  playPaku(stage, t, voice[6] ?? 0)
  const signal = smoothstep(t, tapeIn + 0.5, 147.91) * (1 - 0.52 * smoothstep(t, 149.25, 151.67))
  stage.overlay.material.uniforms.seconds.value = t - tapeIn
  stage.overlay.material.uniforms.gain.value = signal
  stage.glow.intensity = signal * (3.15 + 0.43 * Math.sin(t * 41))
  stage.led.emissive.setHex(0x5cae87)
  stage.led.emissiveIntensity = 3.05 * smoothstep(t, 146.79, 147.24)
}

export function videoRoomCamera(
  camera: THREE.PerspectiveCamera,
  stage: VideoRoom,
  seconds: number,
) {
  if (seconds < encounterEnd) return avEncounterCamera(camera, stage.av, seconds)
  const t = playbackTime(seconds)
  if (t < 143.74) {
    const follow = smoothstep(t, intro, 143.74)
    camera.position.set(-1.28 + 1.52 * follow, 1.38 - 0.2 * follow, 0.46 - 0.65 * follow)
    camera.lookAt(lerp(-1.96, -0.19, follow), 1.16 - 0.1 * follow, 2.42 - 1.36 * follow)
    return lerp(38, 32, follow)
  }
  if (t < 145.76) {
    const arc = smoothstep(t, 143.74, 145.76)
    camera.position.set(0.2 + 0.62 * arc, 1.42, 2.51 - 0.49 * arc)
    camera.lookAt(0.43 + 0.62 * arc, 1.04, 0.21 - 0.33 * arc)
    return 40
  }
  if (t < 147.72) {
    const slide = smoothstep(t, 145.76, 147.72)
    camera.position.set(1.34 + 0.032 * slide, 0.85 - 0.069 * slide, -1.29 + 0.32 * slide)
    camera.lookAt(1.97 + 0.14 * slide, 0.64 - 0.043 * slide, -0.563)
    return 53
  }
  if (t < 150.04) {
    const push = smoothstep(t, 147.72, 150.04)
    camera.position.set(-0.36 + 0.37 * push, 1.36 - 0.14 * push, 0.57 + 0.28 * push)
    camera.lookAt(1.49 + 0.21 * push, 1.1, -0.65)
    return 38
  }
  if (t < 152.92) {
    const shift = smoothstep(t, 150.04, 152.92)
    camera.position.set(2.55 - 0.21 * shift, 1.25 + 0.08 * shift, -1.89 - 0.13 * shift)
    camera.lookAt(1.27 - 0.29 * shift, 1.2 + 0.04 * shift, -0.78 - 0.13 * shift)
    return lerp(39, 49, shift)
  }
  const drift = smoothstep(t, 152.92, councilReturn)
  camera.position.set(1.76 + 0.08 * drift, 1.165, -0.49 + 0.025 * drift)
  camera.lookAt(2.19, 1.165, -0.486)
  return 25
}
