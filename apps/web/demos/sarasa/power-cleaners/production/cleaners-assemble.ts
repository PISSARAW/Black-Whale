import * as T from 'three'
import { canyonX, summitY, summitZ } from './cleaners-cliff-set'
import type { prepareCleanersCliff } from './cleaners-cliff'
import type { prepareCleanersReveal } from './cleaners-reveal'
import type { prepareCleanersReturn } from './cleaners-return'
import { formationZ, makeChargingMinions, makeIndexInsert } from './cleaners-assemble-set'
import type { Actor, block, gestureHand, Mouths, show } from './tokyoland'

type Cliff = ReturnType<typeof prepareCleanersCliff>
type Reveal = ReturnType<typeof prepareCleanersReveal>
type ReturnPink = ReturnType<typeof prepareCleanersReturn>
type Crew = Record<'red' | 'pink' | 'blue' | 'purple' | 'yellow' | 'orange' | 'green', Actor>
type Staging = {
  crew: Crew
  show: typeof show
  block: typeof block
  gestureHand: typeof gestureHand
}

const fps = 24
const openCut = 0.88
const chargeCut = 3.69
const landCut = 5.18
const portraitsCut = 6.46
const handsCut = 18.77
const { smoothstep, lerp } = T.MathUtils

const portraits: { id: keyof Crew; from: number; to: number }[] = [
  { id: 'red', from: portraitsCut, to: 8.16 },
  { id: 'pink', from: 8.16, to: 10.36 },
  { id: 'blue', from: 10.36, to: 12.52 },
  { id: 'purple', from: 12.52, to: 14.19 },
  { id: 'yellow', from: 14.19, to: 15.98 },
  { id: 'orange', from: 15.98, to: 17.71 },
  { id: 'green', from: 17.71, to: handsCut },
]

const marks: { id: keyof Crew; x: number; z: number; angle: number }[] = [
  { id: 'yellow', x: -3.06, z: 0.85, angle: -1.8 },
  { id: 'purple', x: -1.83, z: 0.58, angle: -2.7 },
  { id: 'green', x: -0.75, z: 0.24, angle: -0.9 },
  { id: 'red', x: 0.53, z: -0.13, angle: 0.0 },
  { id: 'orange', x: 1.83, z: 0.41, angle: 0.9 },
  { id: 'blue', x: 3.09, z: 0.83, angle: 1.8 },
  { id: 'pink', x: 2.55, z: 0.91, angle: 2.7 },
]

function placeCamera(
  camera: T.PerspectiveCamera,
  view: { at: T.Vector3Tuple; aim: T.Vector3Tuple; fov: number },
) {
  camera.position.set(canyonX + view.at[0], view.at[1], view.at[2])
  camera.lookAt(canyonX + view.aim[0], view.aim[1], view.aim[2])
  camera.fov = view.fov
  camera.updateProjectionMatrix()
}

function giveOrder(camera: T.PerspectiveCamera, cliff: Cliff, cue: { time: number; jaw: number }) {
  const { time, jaw } = cue
  const send = smoothstep(time, 1.32, 2.63)
  const { graffino } = cliff
  graffino.body.rotation.set(0.16 * send, -0.12 + 0.25 * send, 0.032 * send)
  graffino.head.rotation.set(0.15 + 0.05 * send - 0.11 * jaw, -0.08 + 0.11 * send, -0.06 * send)
  graffino.arms[0].shoulder.rotation.set(-1.28 * send, -0.32 * send, -0.44 - 0.31 * send)
  graffino.arms[1].shoulder.rotation.set(-0.42 - 0.27 * send, 0.17, 0.51)
  graffino.arms[0].elbow.rotation.x = -0.87 + 0.52 * send
  graffino.arms[1].elbow.rotation.x = -0.64
  placeCamera(camera, {
    at: [0.16 + 0.42 * send, 4.12 + 0.73 * send, 3.21 - 1.56 * send],
    aim: [0.06, summitY + 0.77, summitZ + 0.18],
    fov: 47,
  })
}

function pinkFlank(stage: Staging, time: number) {
  const p = smoothstep(time, chargeCut + 0.14, 5.91)
  const down = smoothstep(time, chargeCut + 0.02, 5.57)
  const landing = smoothstep(time, 5.31, 5.65) * (1 - smoothstep(time, 5.86, 6.19))
  const { pink } = stage.crew
  stage.show(pink, time >= chargeCut + 0.13)
  stage.block(pink, {
    time: 120 + time,
    at: [canyonX + lerp(4.62, 2.55, p), lerp(-4.18, 0.91, p)],
    turn: -0.4 - 1.61 * p,
    gesture: 0.53 * (1 - down),
    jaw: 0,
    stride: 0.87 * (1 - landing),
    mood: 'friendly',
  })
  pink.cast.model.root.position.y += (1 - down) * 3.23 + Math.sin(down * Math.PI) * 0.52
  pink.cast.rig.figure.rotation.x += 0.27 * (1 - down)
  pink.cast.rig.knees[0].rotation.x += 0.52 * landing
  pink.cast.rig.knees[1].rotation.x += 0.67 * landing
  pink.shadow.visible = down > 0.91
}

function chargeCamera(camera: T.PerspectiveCamera, time: number) {
  if (time < landCut) {
    const p = smoothstep(time, chargeCut, landCut)
    placeCamera(camera, {
      at: [6.2 - 0.85 * p, 2.2 - 0.71 * p, 4.69 - 0.47 * p],
      aim: [1.01, 2.64 - 1.65 * p, -3.61 + 1.3 * p],
      fov: 49,
    })
  } else {
    const p = smoothstep(time, landCut, portraitsCut)
    placeCamera(camera, {
      at: [1.03 - 0.3 * p, 2.04 + 0.14 * p, 6.08 - 0.49 * p],
      aim: [0.18, 1.0, -0.38 + 0.29 * p],
      fov: 48,
    })
  }
}

function gather(
  stage: Staging,
  time: number,
  { voices, frame }: { voices: Mouths; frame: number },
) {
  const drawIn = smoothstep(time, 6.04, 13.42)
  for (const { id, x, z, angle } of marks) {
    const actor = stage.crew[id]
    const begin = id === 'pink' ? 5.98 : id === 'red' ? 4.68 : 5.27
    const arrive = id === 'red' ? 6.62 : 9.31
    const slot = smoothstep(time, begin, arrive)
    const inward = Math.sin(angle)
    const forward = Math.cos(angle)
    const size = 1.92 - 0.18 * drawIn
    const radius = inward * size
    const jaw = voices[id]?.[frame] ?? 0
    const greeting = smoothstep(time, 8.0, 8.52) * (1 - smoothstep(time, 10.53, 11.32))
    stage.show(actor, true)
    stage.block(actor, {
      time: 120 + time,
      at: [canyonX + lerp(x, radius, slot), lerp(z, formationZ + forward * size, slot)],
      turn: Math.PI + lerp(x * 0.038, angle, slot),
      gesture: Math.min(0.95, 0.18 + 0.63 * jaw + (id === 'pink' ? 0.26 * greeting : 0)),
      jaw,
      stride: 0.69 * Math.sin(Math.PI * slot),
      mood: id === 'red' || id === 'blue' || id === 'green' ? 'challenge' : 'friendly',
    })
    actor.cast.rig.head.rotation.y *= 0.57
    actor.cast.rig.head.rotation.x += 0.03 * drawIn - 0.16 * jaw
  }
}

function voicePanel(
  camera: T.PerspectiveCamera,
  stage: Staging,
  { shot, time }: { shot: (typeof portraits)[number]; time: number },
) {
  const actor = stage.crew[shot.id]
  const at = actor.cast.rig.head.getWorldPosition(new T.Vector3())
  const turn = actor.cast.model.root.rotation.y
  const forward = new T.Vector3(Math.sin(turn), 0, Math.cos(turn))
  const tangent = new T.Vector3(-forward.z, 0, forward.x)
  const move = smoothstep(time, shot.from, shot.to)
  const side = shot.id === 'red' || shot.id === 'purple' || shot.id === 'orange' ? 1 : -1
  const cameraAt = at
    .clone()
    .addScaledVector(forward, lerp(1.71, 1.53, move))
    .addScaledVector(tangent, side * lerp(0.28, 0.13, move))
  cameraAt.y += 0.07 - 0.034 * move
  camera.position.copy(cameraAt)
  camera.lookAt(at.x + forward.x * 0.025, at.y - 0.175, at.z + forward.z * 0.025)
  camera.fov = 39
  camera.updateProjectionMatrix()
}

export function prepareCleanersAssembly(
  camera: T.PerspectiveCamera,
  stage: Staging,
  scene: {
    cliff: Cliff
    reveal: Reveal
    returning: ReturnPink
  },
) {
  const { cliff, reveal, returning } = scene
  const minions = makeChargingMinions(cliff.set)
  const indexInsert = makeIndexInsert(cliff.set)
  const world = cliff.set.parent as T.Scene
  const dustHaze = new T.Fog(0xe4b998, 13, 23)

  function update(frame: number, voices: Mouths) {
    const time = frame / fps
    camera.up.set(0, 1, 0)
    returning(20 * fps - 1, {})
    stage.show(stage.crew.pink, false)
    reveal.cast.pink.visible = time < 3.19
    minions(time)
    if (time < openCut) return indexInsert(camera, { time, from: handsCut })
    world.fog = dustHaze
    if (time < chargeCut) {
      const jaw = voices.graffino?.[frame] ?? 0
      giveOrder(camera, cliff, { time, jaw })
      reveal.drawJaw(jaw)
    } else if (time < portraitsCut) {
      if (time >= landCut) gather(stage, time, { voices, frame })
      pinkFlank(stage, time)
      chargeCamera(camera, time)
    } else if (time < handsCut) {
      gather(stage, time, { voices, frame })
      const shot = portraits.find(({ to }) => time < to)!
      voicePanel(camera, stage, { shot, time })
    } else {
      for (const actor of Object.values(stage.crew)) stage.show(actor, false)
    }
    indexInsert(camera, { time, from: handsCut })
  }
  return { update, minions, indexInsert }
}
