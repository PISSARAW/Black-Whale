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
const openCut = .88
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
  { id: 'yellow', x: -3.06, z: .85, angle: -1.80 },
  { id: 'purple', x: -1.83, z: .58, angle: -2.70 },
  { id: 'green', x: -.75, z: .24, angle: -.90 },
  { id: 'red', x: .53, z: -.13, angle: .00 },
  { id: 'orange', x: 1.83, z: .41, angle: .90 },
  { id: 'blue', x: 3.09, z: .83, angle: 1.80 },
  { id: 'pink', x: 2.55, z: .91, angle: 2.70 },
]

function placeCamera(camera: T.PerspectiveCamera, view: { at: T.Vector3Tuple; aim: T.Vector3Tuple; fov: number }) {
  camera.position.set(canyonX + view.at[0], view.at[1], view.at[2])
  camera.lookAt(canyonX + view.aim[0], view.aim[1], view.aim[2])
  camera.fov = view.fov
  camera.updateProjectionMatrix()
}

function giveOrder(camera: T.PerspectiveCamera, cliff: Cliff, cue: { time: number; jaw: number }) {
  const { time, jaw } = cue
  const send = smoothstep(time, 1.32, 2.63)
  const { graffino } = cliff
  graffino.body.rotation.set(.16 * send, -.12 + .25 * send, .032 * send)
  graffino.head.rotation.set(.15 + .05 * send - .11 * jaw, -.08 + .11 * send, -.06 * send)
  graffino.arms[0].shoulder.rotation.set(-1.28 * send, -.32 * send, -.44 - .31 * send)
  graffino.arms[1].shoulder.rotation.set(-.42 - .27 * send, .17, .51)
  graffino.arms[0].elbow.rotation.x = -.87 + .52 * send
  graffino.arms[1].elbow.rotation.x = -.64
  placeCamera(camera, {
    at: [.16 + .42 * send, 4.12 + .73 * send, 3.21 - 1.56 * send],
    aim: [.06, summitY + .77, summitZ + .18], fov: 47,
  })
}

function pinkFlank(stage: Staging, time: number) {
  const p = smoothstep(time, chargeCut + .14, 5.91)
  const down = smoothstep(time, chargeCut + .02, 5.57)
  const landing = smoothstep(time, 5.31, 5.65) * (1 - smoothstep(time, 5.86, 6.19))
  const { pink } = stage.crew
  stage.show(pink, time >= chargeCut + .13)
  stage.block(pink, { time: 120 + time, at: [canyonX + lerp(4.62, 2.55, p), lerp(-4.18, .91, p)],
    turn: -.40 - 1.61 * p, gesture: .53 * (1 - down), jaw: 0, stride: .87 * (1 - landing), mood: 'friendly' })
  pink.cast.model.root.position.y += (1 - down) * 3.23 + Math.sin(down * Math.PI) * .52
  pink.cast.rig.figure.rotation.x += .27 * (1 - down)
  pink.cast.rig.knees[0].rotation.x += .52 * landing
  pink.cast.rig.knees[1].rotation.x += .67 * landing
  pink.shadow.visible = down > .91
}

function chargeCamera(camera: T.PerspectiveCamera, time: number) {
  if (time < landCut) {
    const p = smoothstep(time, chargeCut, landCut)
    placeCamera(camera, {
      at: [6.20 - .85 * p, 2.20 - .71 * p, 4.69 - .47 * p],
      aim: [1.01, 2.64 - 1.65 * p, -3.61 + 1.30 * p], fov: 49,
    })
  } else {
    const p = smoothstep(time, landCut, portraitsCut)
    placeCamera(camera, {
      at: [1.03 - .30 * p, 2.04 + .14 * p, 6.08 - .49 * p],
      aim: [.18, 1.00, -.38 + .29 * p], fov: 48,
    })
  }
}

function gather(stage: Staging, time: number, voices: Mouths, frame: number) {
  const drawIn = smoothstep(time, 6.04, 13.42)
  for (const { id, x, z, angle } of marks) {
    const actor = stage.crew[id]
    const begin = id === 'pink' ? 5.98 : id === 'red' ? 4.68 : 5.27
    const arrive = id === 'red' ? 6.62 : 9.31
    const slot = smoothstep(time, begin, arrive)
    const inward = Math.sin(angle)
    const forward = Math.cos(angle)
    const size = 1.92 - .18 * drawIn
    const radius = inward * size
    const jaw = voices[id]?.[frame] ?? 0
    const greeting = smoothstep(time, 8.00, 8.52) * (1 - smoothstep(time, 10.53, 11.32))
    stage.show(actor, true)
    stage.block(actor, { time: 120 + time,
      at: [canyonX + lerp(x, radius, slot), lerp(z, formationZ + forward * size, slot)],
      turn: Math.PI + lerp(x * .038, angle, slot),
      gesture: Math.min(.95, .18 + .63 * jaw + (id === 'pink' ? .26 * greeting : 0)),
      jaw, stride: .69 * Math.sin(Math.PI * slot), mood: id === 'red' || id === 'blue' || id === 'green' ? 'challenge' : 'friendly',
    })
    actor.cast.rig.head.rotation.y *= .57
    actor.cast.rig.head.rotation.x += .03 * drawIn - .16 * jaw
  }
}

function voicePanel(camera: T.PerspectiveCamera, stage: Staging, shot: typeof portraits[number], time: number) {
  const actor = stage.crew[shot.id]
  const at = actor.cast.rig.head.getWorldPosition(new T.Vector3())
  const turn = actor.cast.model.root.rotation.y
  const forward = new T.Vector3(Math.sin(turn), 0, Math.cos(turn))
  const tangent = new T.Vector3(-forward.z, 0, forward.x)
  const move = smoothstep(time, shot.from, shot.to)
  const side = shot.id === 'red' || shot.id === 'purple' || shot.id === 'orange' ? 1 : -1
  const cameraAt = at.clone().addScaledVector(forward, lerp(1.71, 1.53, move))
    .addScaledVector(tangent, side * lerp(.28, .13, move))
  cameraAt.y += .07 - .034 * move
  camera.position.copy(cameraAt)
  camera.lookAt(at.x + forward.x * .025, at.y - .175, at.z + forward.z * .025)
  camera.fov = 39
  camera.updateProjectionMatrix()
}

export function prepareCleanersAssembly(camera: T.PerspectiveCamera, stage: Staging, scene: {
  cliff: Cliff; reveal: Reveal; returning: ReturnPink
}) {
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
      if (time >= landCut) gather(stage, time, voices, frame)
      pinkFlank(stage, time)
      chargeCamera(camera, time)
    } else if (time < handsCut) {
      gather(stage, time, voices, frame)
      const shot = portraits.find(({ to }) => time < to)!
      voicePanel(camera, stage, shot, time)
    } else {
      for (const actor of Object.values(stage.crew)) stage.show(actor, false)
    }
    indexInsert(camera, { time, from: handsCut })
  }
  return { update, minions, indexInsert }
}
