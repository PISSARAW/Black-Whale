import * as T from 'three'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { aerosol, makePossessedPink, makeMaskedVillain } from '../models/manga-villains'
import { cable, group } from '../models/geometry'
import { canyonX, summitY, summitZ } from './cleaners-cliff-set'
import type { prepareCleanersCliff } from './cleaners-cliff'
import { part, preserveRig, reachJoint } from './tour-pose'
import type { Actor, block, Mouths } from './tokyoland'

type Cliff = ReturnType<typeof prepareCleanersCliff>
type Staging = { red: Actor; green: Actor; block: typeof block }
const { smoothstep, lerp } = T.MathUtils
const fps = 24
const closeCut = 1.58
const reactionCut = 8.29
const tableauCut = 10.77
const pinkCut = 16.91

function addRevealedCast(parent: T.Group) {
  const tableau = group('Graffino et les figures de la crête', parent)
  const mask = makeMaskedVillain()
  const pink = makePossessedPink()
  tableau.add(mask, pink)

  const head = part(pink, 'head')!
  const arm = reachJoint(pink, 'arm', 'right')
  const prop = aerosol(part(pink, 'hand-right')!, 'bombe de peinture de Pink')
  prop.scale.setScalar(0.43)
  prop.position.set(0.007, -0.04, 0.025)
  prop.rotation.z = 0.24
  for (const side of [-1, 1]) {
    cable(head, 'virgule de maquillage', {
      points: [
        [side * 0.111, 0.018, 0.155],
        [side * 0.137, -0.006, 0.139],
        [side * 0.129, -0.052, 0.151],
        [side * 0.095, -0.076, 0.165],
      ],
      radius: 0.008,
      color: 0x785085,
    })
  }
  const light = new T.PointLight(0xe9a4f5, 0, 3.8, 2)
  light.position.set(1.75, summitY + 1.69, summitZ + 0.9)
  tableau.add(light)
  tableau.visible = false
  return { tableau, mask, pink, head, arm, resetPink: preserveRig(pink), light }
}

function puppet(cast: ReturnType<typeof addRevealedCast>, time: number) {
  const { pink, head, mask, arm, resetPink, light } = cast
  const enter = smoothstep(time, 11.16, 13.62)
  const shown = smoothstep(time, 14.35, 18.59)
  const held = Math.sin(time * 1.48)
  resetPink()
  mask.position.set(-1.91 + 0.18 * enter, summitY + 0.23, summitZ - 0.53 + 0.59 * enter)
  mask.rotation.set(0.043, -0.2 + 0.19 * enter, -0.085 - 0.045 * held)
  pink.position.set(1.98 - 0.17 * enter, summitY + 0.22, summitZ - 0.57 + 0.61 * enter)
  pink.rotation.set(0.07, -0.15 + 0.16 * shown, -0.04 + 0.013 * held, 'YXZ')
  head.rotation.set(0.22 - 0.28 * shown, -0.19 + 0.47 * shown, 0.07 - 0.04 * held)
  arm.aim(
    new T.Vector3(canyonX + 2.28 - 0.07 * shown, summitY + 1.46 + 0.42 * shown, summitZ + 0.21),
    new T.Vector3(canyonX + 2.39, summitY + 1.42, summitZ + 0.04),
  )
  light.intensity = 2.08 * enter + shown * (0.64 + 0.14 * held)
}

type Graffino = Cliff['graffino']

function mouthRig(graffino: Graffino) {
  const opening = part(graffino.head, 'intérieur-bouche')!
  const teeth = part(graffino.head, 'dentition-grafino')!
    .children.filter((child) => child.name === 'dent-basse')
    .map((child) => ({ child, height: child.position.y }))
  return (jaw?: number) => {
    if (jaw === undefined) {
      opening.scale.y = 0.365
      opening.position.y = -0.259
      for (const { child, height } of teeth) child.position.y = height
      return
    }
    opening.scale.y = 0.365 * (0.86 + 0.32 * jaw)
    opening.position.y = -0.235 - 0.041 * jaw
    for (const { child, height } of teeth) child.position.y = height + 0.075 - 0.132 * jaw
  }
}

function answer(graffino: Graffino, time: number, jaw: number) {
  const loom = smoothstep(time, closeCut, 3.0)
  const laugh = smoothstep(time, 2.91, 3.52) * (1 - smoothstep(time, 5.67, 6.2))
  const boast = smoothstep(time, 12.22, 14.33)
  const shrug = laugh * (0.26 + 0.09 * Math.sin(time * 12.7)) + 0.15 * boast
  graffino.body.rotation.set(
    0.035 * loom - shrug * 0.28,
    -0.05 * loom + 0.08 * boast,
    -0.026 * Math.sin(time * 2),
  )
  graffino.head.rotation.set(
    0.27 - 0.23 * loom - 0.08 * jaw - 0.21 * shrug,
    0.042 * Math.sin(time * 2.81) + 0.09 * boast,
    0.038 * jaw,
  )
  graffino.arms.forEach(({ shoulder, elbow }, index) => {
    const side = index ? 1 : -1
    shoulder.rotation.set(
      -0.19 - 0.36 * loom - 0.19 * laugh,
      -0.12 * side + side * 0.14 * boast,
      side * (0.33 + shrug),
    )
    elbow.rotation.x = -0.52 - 0.36 * laugh + 0.16 * boast
  })
}

function react(stage: Staging, time: number) {
  const flinch = smoothstep(time, 8.31, 8.7) * (1 - smoothstep(time, 9.4, 10.71))
  for (const [index, actor] of [stage.red, stage.green].entries()) {
    stage.block(actor, {
      time: 80 + time,
      at: [canyonX + (index ? -0.75 : 0.53), index ? 0.24 : -0.13],
      turn: Math.PI - 0.055 + 0.19 * index * flinch,
      gesture: 0.22 * flinch,
      jaw: 0,
      mood: 'challenge',
    })
    actor.cast.rig.head.rotation.x -= 0.46 - 0.1 * flinch
    drawExpressionFace(actor.face, {
      ...EXPRESSION_REST,
      eye: 1.01 + 0.16 * flinch,
      jaw: 0.05 + 0.12 * index * flinch,
      brow: -0.43 + 0.4 * index * flinch,
      mouthPress: 0.26 - 0.17 * index,
    })
  }
}

function monsterCamera(camera: T.PerspectiveCamera, time: number) {
  // The head and the two cans remain on screen together, as on p. 117.
  const approach = smoothstep(time, closeCut, reactionCut)
  camera.position.set(
    canyonX + 0.16 + 0.08 * approach,
    summitY + 1.73 + 0.24 * approach,
    summitZ + 3.4 - 0.34 * approach,
  )
  camera.lookAt(canyonX + 0.13, summitY + 1.87 + 0.11 * approach, summitZ + 0.13)
  camera.fov = 45
  camera.updateProjectionMatrix()
}

function reactionCamera(camera: T.PerspectiveCamera, time: number) {
  const move = smoothstep(time, reactionCut, tableauCut)
  camera.position.set(canyonX + 1.47 - 0.17 * move, 1.38 + 0.02 * move, -2.02 + 0.12 * move)
  camera.lookAt(canyonX + 0.07, 1.48, 0.04)
  camera.fov = 44
  camera.updateProjectionMatrix()
}

function revealCamera(camera: T.PerspectiveCamera, head: T.Object3D, time: number) {
  if (time < pinkCut) {
    // The mask sits to the left of the central Graffino, Pink stands on the right.
    const move = smoothstep(time, tableauCut, pinkCut)
    camera.position.set(canyonX + 0.29 - 0.13 * move, summitY + 1.87, summitZ + 4.65 - 0.57 * move)
    camera.lookAt(canyonX + 0.03 + 0.18 * move, summitY + 1.72, summitZ + 0.06)
    camera.fov = 43
  } else {
    const face = head.getWorldPosition(new T.Vector3())
    const move = smoothstep(time, pinkCut, 20)
    camera.position.set(
      face.x + lerp(0.58, 0.34, move),
      face.y - 0.008 + 0.022 * move,
      face.z + lerp(1.2, 0.79, move),
    )
    camera.lookAt(face.x, face.y - 0.077, face.z + 0.08)
    camera.fov = 34
  }
  camera.updateProjectionMatrix()
}

export function prepareCleanersReveal(camera: T.PerspectiveCamera, cliff: Cliff, stage: Staging) {
  const cast = addRevealedCast(cliff.set)
  const drawJaw = mouthRig(cliff.graffino)
  function update(frame: number, mouths: Mouths) {
    const time = frame / fps
    cliff.graffino.body.rotation.set(0, 0, 0)
    cliff.graffino.arms.forEach(({ shoulder }) => shoulder.rotation.set(0, 0, 0))
    cliff.update(20 * fps - 1, {})
    cast.tableau.visible = time >= tableauCut
    if (time < closeCut) return drawJaw()
    const jaw = mouths.graffino?.[frame] ?? 0
    answer(cliff.graffino, time, jaw)
    drawJaw(jaw)
    if (time < reactionCut) monsterCamera(camera, time)
    else if (time < tableauCut) {
      react(stage, time)
      reactionCamera(camera, time)
    } else {
      puppet(cast, time)
      revealCamera(camera, cast.head, time)
    }
  }
  return { update, cast, drawJaw }
}
