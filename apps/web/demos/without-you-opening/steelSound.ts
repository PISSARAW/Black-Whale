import * as THREE from 'three'
import { ease, face } from './cast'
import { poseIntro } from './concertIntro'
import { playFlute } from './concertOpening'
import { poseConcertStair } from './concertRun'
import { frame, v } from './escapeCamera'
import { arc, type MouthAt } from './passage'
import { steelSoundDeck } from './steelSoundDeck'
import { conductor, microphoneAt, speakerAt, steelSoundRig } from './steelSoundRig'
import { air, attack, grille, pitch, plug, speaker, wire } from './steelSoundScore.json'

const mute: MouthAt = () => undefined
const up = v(0, 1, 0)
const lerp = THREE.MathUtils.lerp

type Shot = { at: THREE.Vector3; look: THREE.Vector3; fov: number }

function meet(from: Shot, to: Shot, t: number): Shot {
  return {
    at: from.at.lerp(to.at, t),
    look: from.look.lerp(to.look, t),
    fov: lerp(from.fov, to.fov, t),
  }
}

function startRail(head: THREE.Vector3) {
  const camera = head.clone().add(v(-0.76, -0.044, -0.85))
  return new THREE.CatmullRomCurve3([
    camera,
    camera.clone().add(v(0.18, 0.004, -0.13)),
    v(0.11, 2.84, 25.14),
    v(0.91, 2.89, 25.63),
    microphoneAt.clone().add(v(-0.02, 0, 0)),
  ])
}

function inTheHall(t: number, rail: THREE.CatmullRomCurve3, lips: THREE.Vector3): Shot {
  const approaches = ease(0.64, grille + 0.02, t)
  const at = rail.getPointAt(approaches)
  const look = lips
    .clone()
    .add(v(0.017, 0.011, 0))
    .lerp(microphoneAt, ease(0.76, 2.65, t))
  look.lerp(v(2.43, 2.91, 25.64), ease(2.87, grille, t))
  return { at, look, fov: 39 + 18 * ease(1.13, grille, t) }
}

function inTheSteel(t: number, travel: number) {
  const centre = conductor.getPointAt(travel)
  const direction = conductor.getTangentAt(travel)
  const tracer = v().crossVectors(direction, up).normalize()
  const flight = ease(grille + 0.1, wire + 0.45, t) * (1 - ease(10.38, speaker - 0.18, t))
  const overlooks = arc(t, [6.14, 6.88, 7.64, 8.48])
  const rise = 0.036 * ease(grille + 0.015, grille + 0.29, t) * (1 - ease(4.48, 5.06, t))
  const at = centre.clone().addScaledVector(up, rise + 0.36 * flight + 0.58 * overlooks)
  at.addScaledVector(tracer, 0.42 * flight + 0.16 * overlooks)
  const look = centre.clone().addScaledVector(direction, 0.73 + 2.45 * flight)
  look.addScaledVector(tracer, -0.41 * overlooks).add(v(0, 0.14 * flight, 0))
  return { shot: { at, look, fov: 52 + 8 * flight + 5 * overlooks }, direction }
}

type Ear = { plug: THREE.Vector3; head: THREE.Vector3; side: THREE.Vector3; forward: THREE.Vector3 }

function inThePassage(t: number, ear: Ear): Shot {
  const slipsOut = ease(speaker - 0.12, air + 1.08, t)
  const carrier = ease(air - 0.12, 14.94, t)
  const detail = ease(14.02, plug + 0.76, t)
  const outlet: Shot = {
    at: speakerAt.clone().add(v(-0.14 * slipsOut, -0.6 * slipsOut, -1.42 * slipsOut)),
    look: speakerAt.clone().add(v(-0.27 - 0.4 * slipsOut, -0.46 - 0.29 * slipsOut, -3.05)),
    fov: 51 + 4 * slipsOut,
  }
  const follows = ear.plug.clone().addScaledVector(ear.side, lerp(1.52, 0.22, detail))
  follows
    .addScaledVector(ear.forward, lerp(0.47, 0.086, detail))
    .add(v(0, lerp(0.07, 0.019, detail), 0))
  const target = ear.head
    .clone()
    .add(v(0, -0.16, 0))
    .lerp(
      ear.plug.clone().addScaledVector(ear.forward, 0.044 - 0.023 * ease(plug, plug + 0.8, t)),
      detail,
    )
  return meet(outlet, { at: follows, look: target, fov: lerp(48, 39, detail) }, carrier)
}

function track(
  t: number,
  camera: THREE.PerspectiveCamera,
  input: {
    rail: THREE.CatmullRomCurve3
    flute: THREE.Vector3
    ear: Ear
    travel: number
  },
) {
  const steel = inTheSteel(t, input.travel)
  const reachesWire = ease(grille - 0.15, grille + 0.43, t)
  const leavesWire = ease(speaker - 0.35, air + 0.28, t)
  const shot = meet(
    meet(inTheHall(t, input.rail, input.flute), steel.shot, reachesWire),
    inThePassage(t, input.ear),
    leavesWire,
  )
  frame(camera, shot)
  return steel.direction
}

function enter(t: number, { hall, passage }: ReturnType<typeof steelSoundDeck>) {
  const stageTime = Math.min(t, grille + 0.9)
  poseIntro(19.82 + stageTime, hall, mute)
  playFlute(stageTime, hall, [[attack, plug + 0.34, pitch, 0.94]])
  const running = 11.37 + 0.85 * (Math.max(11.4, t) - 11.4)
  poseConcertStair(running, passage)
  const { fugetsu } = passage.runners
  const strain = arc(t, [12.7, 14.75, 16.47, 17.3])
  fugetsu.head.rotation.y += 0.29 * strain
  fugetsu.head.rotation.x += 0.075 * strain
  face(fugetsu, {
    t: t + 40.25,
    look: 0.24 * strain,
    mouth: [0.19 + 0.07 * Math.sin(5.5 * t), 0.88],
    details: { brow: 0.35 + 0.09 * strain },
  })
}

function finishFoam(plug: THREE.Mesh) {
  plug.material = new THREE.MeshStandardMaterial({
    color: 0xd4a970,
    roughness: 0.92,
    emissive: 0x332415,
    emissiveIntensity: 0.37,
  })
  const seams = new THREE.MeshBasicMaterial({ color: 0xb18356 })
  for (const [i, radius] of [0.016, 0.0115].entries()) {
    const lip = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.0012, 5, 26), seams)
    lip.rotation.y = Math.PI / 2
    lip.position.x = -0.0203 - 0.0026 * i
    plug.add(lip)
  }
}

export function steelSound(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const deck = steelSoundDeck()
  const hardware = steelSoundRig(deck.scene)
  enter(0, deck)
  const rail = startRail(deck.hall.melody.head.getWorldPosition(v()))
  const embouchure = deck.hall.flute.getObjectByName('signature-flute-embouchure')!
  const { fugetsu } = deck.passage.runners
  const earplug = fugetsu.head.getObjectByName('concert-earplug-left') as THREE.Mesh
  finishFoam(earplug)
  camera.near = 0.008
  camera.far = 180

  return (t: number) => {
    enter(t, deck)
    const head = fugetsu.head
    const spin = head.getWorldQuaternion(new THREE.Quaternion())
    const ear = {
      plug: earplug.getWorldPosition(v()),
      head: head.getWorldPosition(v()),
      side: v(-1, 0, 0.03).applyQuaternion(spin).normalize(),
      forward: v(0, 0, 1).applyQuaternion(spin).normalize(),
    }
    const flute = embouchure.getWorldPosition(v())
    const travel = THREE.MathUtils.smootherstep(t, grille, speaker)
    const axis = track(t, camera, { rail, flute, ear, travel })
    const opened = ease(4.38, 5.28, t) * (1 - ease(11.03, speaker + 0.11, t))
    deck.section(camera.position, axis, 1.43 * opened)
    hardware(t, { flute, ear: ear.plug, travel })
    renderer.render(deck.scene, camera)
  }
}
