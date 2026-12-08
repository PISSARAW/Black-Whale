import * as T from 'three'
import { settleOn } from '../../../succession-opening/onirique/contact'
import { box, group } from '../models/geometry'
import { cleaners, makeCleaner } from '../models/heroes'
import { formationZ } from './cleaners-assemble-set'
import type { prepareCleanersAssembly } from './cleaners-assemble'
import { canyonX } from './cleaners-cliff-set'
import { makeBarrage } from './graffino-v4-barrage'
import { makeFusionEffect } from './cleaners-fusion-effect'
import { cleanerTool, collectivePoses } from './tour-manga-fusion'
import { part, poseMatch, preserveRig } from './tour-pose'
import type { Mouths } from './tokyoland'

type Assembly = ReturnType<typeof prepareCleanersAssembly>
type Card = (typeof collectivePoses)[number]
const { smoothstep, lerp } = T.MathUtils
const fps = 24
const toolsCut = 3.58
const strikeAt = 7.72
const reverseCut = 8.41
const flightCut = 11.02
const settleCut = 13.34

function scrubPads(figure: T.Object3D) {
  return ['left', 'right'].map((side) => {
    const hand = part(figure, `hand-${side}`)!
    const pad = group('tampon à récurer de Yellow', hand, [0, -0.027, 0.048])
    box(pad, 'socle strié', {
      size: [0.109, 0.11, 0.049],
      at: [0, 0, 0],
      color: 0x985e32,
      radius: 0.012,
    })
    for (let row = 0; row < 3; row++)
      box(pad, 'strie du tampon', {
        size: [0.104, 0.019, 0.025],
        at: [0, (row - 1) * 0.028, 0.028],
        color: 0xffcb73,
        radius: 0.004,
      })
    return pad
  })
}

function lineup(set: T.Group, armored: boolean) {
  const root = group('les sept Rangers et leurs outils de nettoyage', set)
  const squad = collectivePoses.map((card) => {
    const cleaner = cleaners.find(({ id }) => id === card.id)!
    const actor = makeCleaner(cleaner, armored).root
    actor.position.set(
      (card.head[0] - 0.5) * 7.0,
      0.13,
      formationZ + (card.id === 'blue' ? -0.32 : 0.28),
    )
    root.add(actor)
    const tools = card.id === 'yellow' ? scrubPads(actor) : [cleanerTool(actor, card.id)]
    return { actor, card, tools, restore: preserveRig(actor) }
  })
  root.visible = false
  return { root, squad }
}

function referenceCamera() {
  const camera = new T.PerspectiveCamera(43, 16 / 9, 0.06, 135)
  camera.position.set(canyonX, 1.94, -4.54)
  camera.lookAt(canyonX + 0.02, 1.43, formationZ + 0.14)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
  return camera
}

function takingAim(
  card: Card,
  cue: { time: number; ready: number; stroke: number; landing: number },
) {
  const { time, ready, stroke, landing } = cue
  const rest = 1 - ready + 0.59 * landing
  const float =
    0.14 * (1 - ready) + 0.069 * landing + 0.008 * Math.sin(time * 4.7 + card.head[0] * 8)
  const sweep = card.id === 'purple' || card.id === 'orange' ? 0.054 * stroke : 0.014 * stroke
  const aim = (target: Card['rightHand']): Card['rightHand'] => [
    lerp(target[0], card.hips[0], 0.38 * rest) + sweep,
    lerp(target[1], card.hips[1] + 0.02, 0.67 * rest) + float,
    target[2],
  ]
  return {
    ...card,
    head: [card.head[0], card.head[1] + float, card.head[2]] as Card['head'],
    hips: [card.hips[0], card.hips[1] + float, card.hips[2]] as Card['hips'],
    rightHand: aim(card.rightHand),
    leftHand: aim(card.leftHand),
    leftFoot: [
      card.leftFoot[0],
      card.leftFoot[1] + 0.033 * landing,
      card.leftFoot[2],
    ] as Card['leftFoot'],
    rightFoot: [
      card.rightFoot[0],
      card.rightFoot[1] + 0.044 * landing,
      card.rightFoot[2],
    ] as Card['rightFoot'],
  }
}

function poseLineup(
  group: ReturnType<typeof lineup>,
  reference: T.PerspectiveCamera,
  cue: { time: number; voices: Mouths; finish: boolean },
) {
  const { time, voices, finish } = cue
  const charge = finish ? Math.sin(Math.PI * smoothstep(time, 4.7, 7.65)) : 0
  const ready = smoothstep(time, finish ? 5.5 : 3.65, finish ? 7.43 : 6.46)
  const stroke = smoothstep(time, strikeAt - 0.3, 8.23)
  const landing = smoothstep(time, 12.62, 16.81)
  for (const [index, { actor, card, tools, restore }] of group.squad.entries()) {
    restore()
    poseMatch(actor, reference, takingAim(card, { time, ready, stroke, landing }))
    const id = card.id as keyof Mouths
    const jaw = voices[id]?.[Math.floor(time * fps)] ?? 0
    const head = part(actor, 'head')!
    head.rotation.x -= 0.13 * jaw + 0.057 * Math.sin(time * 2.9 + index)
    actor.rotation.x += charge * 0.175 * (index % 2 ? 1 : 0.65)
    actor.position.y -= charge * 0.125
    for (const tool of tools) {
      const wind =
        card.id === 'blue'
          ? -1.32
          : card.id === 'purple'
            ? 0.39
            : card.id === 'orange'
              ? -0.45
              : 0.09
      tool.rotation.set(
        0.16 + 0.31 * stroke,
        0.14 * index,
        wind + 0.5 * stroke - 0.28 * landing - charge * 0.33,
      )
    }
  }
}

function standDown(group: ReturnType<typeof lineup>, time: number) {
  const land = smoothstep(time, settleCut, 14.29)
  for (const [index, { actor, card, tools, restore }] of group.squad.entries()) {
    restore()
    actor.position.set(
      (0.5 - card.head[0]) * 7.98,
      0,
      formationZ + 0.26 * (index % 2) + 0.21 * land,
    )
    actor.rotation.y = Math.PI + 0.08 * (index - 3)
    const kneeL = part(actor, 'knee-left')!
    const kneeR = part(actor, 'knee-right')!
    kneeL.rotation.x += 0.17 * (1 - land)
    kneeR.rotation.x += 0.19 * (1 - land)
    settleOn(actor, [part(actor, 'foot-left')!, part(actor, 'foot-right')!])
    actor.position.y += 0.14 * (1 - land)
    part(actor, 'head')!.rotation.y = 0.09 * Math.sin(time * 2 + index) - 0.11 * (1 - land)
    for (const tool of tools) {
      const broom = card.id !== 'pink' && card.id !== 'red' && card.id !== 'yellow'
      tool.rotation.set(0.13 * land, 0.28 * land, (index % 2 ? -0.99 : 0.99) * (broom ? 1 : 0.24))
    }
  }
}

type Shot = {
  at: T.Vector3Tuple
  target: T.Vector3Tuple
  travel: T.Vector3Tuple
  fov: number
  from: number
  until: number
}

const shots: Shot[] = [
  {
    from: toolsCut,
    until: reverseCut,
    at: [-0.14, 2.19, -4.8],
    target: [0.03, 1.51, 1.38],
    travel: [0.27, -0.08, 0.54],
    fov: 45,
  },
  {
    from: reverseCut,
    until: flightCut,
    at: [0.08, 2.23, 6.81],
    target: [0, 3.12, -3.08],
    travel: [0.42, 0.61, 0.26],
    fov: 56,
  },
  {
    from: flightCut,
    until: settleCut,
    at: [4.23, 2.82, 5.19],
    target: [0.13, 5.62, -5.34],
    travel: [1.01, 0.38, -0.59],
    fov: 50,
  },
  {
    from: settleCut,
    until: 20,
    at: [0.24, 1.9, -4.55],
    target: [0.03, 1.34, 1.43],
    travel: [-0.62, 0.91, 0.3],
    fov: 45,
  },
]

function cameraAt(camera: T.PerspectiveCamera, time: number) {
  const shot = shots.find(({ until }) => time < until)!
  const move = smoothstep(time, shot.from, shot.until)
  camera.up.set(0, 1, 0)
  camera.position.set(
    canyonX + shot.at[0] + shot.travel[0] * move,
    shot.at[1] + shot.travel[1] * move,
    shot.at[2] + shot.travel[2] * move,
  )
  camera.lookAt(canyonX + shot.target[0], shot.target[1], shot.target[2])
  camera.fov = shot.fov + (time >= settleCut ? 5 * move : 0)
  camera.updateProjectionMatrix()
}

function cameraFinal(camera: T.PerspectiveCamera, time: number) {
  camera.up.set(0, 1, 0)
  if (time < 5.45) {
    camera.position.set(canyonX - 2.3, 1.31, 5.47)
    camera.lookAt(canyonX + 0.32, 1.09, -0.12)
    camera.fov = 46
  } else if (time < 7.64) {
    camera.position.set(canyonX + 3.49, 1.18, 3.56)
    camera.lookAt(canyonX + 0.89, 0.8, -0.5)
    camera.fov = 47
  } else if (time < 9.23) {
    camera.position.set(canyonX + 4.6, 2.11, 1.24)
    camera.lookAt(canyonX + 0.91, 0.55, -1.88)
    camera.fov = 42
  } else {
    const move = smoothstep(time, 9.23, 12.51)
    camera.position.set(
      canyonX + lerp(4.19, 4.61, move),
      lerp(2.01, 2.76, move),
      lerp(4.04, 3.0, move),
    )
    camera.lookAt(canyonX + 0.88, lerp(0.62, 0.83, move), lerp(-1.07, -2.02, move))
    camera.fov = 50
  }
  camera.updateProjectionMatrix()
}

export function prepareCleanersPayoff(
  camera: T.PerspectiveCamera,
  set: T.Group,
  assembly: Assembly,
) {
  const heroes = lineup(set, set.userData.armoredFinale === true)
  const effect = makeFusionEffect(set)
  const finish = set.userData.finishedFinale === true
  const barrage = finish ? makeBarrage(set) : null
  const reference = referenceCamera()
  const last = 20 * fps - 1
  const previousHands = { time: last / fps, from: 18.77 }
  return (frame: number, voices: Mouths) => {
    const time = frame / fps
    assembly.update(last, {})
    effect(time, strikeAt)
    if (barrage) {
      barrage.root.visible = time >= toolsCut
      barrage.update({ time, strike: strikeAt, cable: time < strikeAt + 0.9 })
    }
    heroes.root.visible = time >= toolsCut
    if (time < toolsCut) {
      assembly.indexInsert(camera, {
        ...previousHands,
        closure: smoothstep(time, finish ? 0.19 : 0.38, finish ? 0.99 : 1.53),
      })
    } else {
      assembly.indexInsert(camera, { time: 0, from: previousHands.from })
      if (time < settleCut) poseLineup(heroes, reference, { time, voices, finish })
      else standDown(heroes, time)
      if (finish) cameraFinal(camera, time)
      else cameraAt(camera, time)
    }
    const attack = Math.max(0, time - strikeAt)
    assembly.minions(previousHands.time, attack)
  }
}
