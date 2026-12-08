import * as T from 'three'
import { drawExpressionFace } from '$lib/tour/expressions/faceRig'
import { EXPRESSION_REST } from '$lib/tour/expressions/types'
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
  prop.scale.setScalar(.43)
  prop.position.set(.007, -.04, .025)
  prop.rotation.z = .24
  for (const side of [-1, 1]) {
    cable(head, 'virgule de maquillage', [
      [side * .111, .018, .155], [side * .137, -.006, .139],
      [side * .129, -.052, .151], [side * .095, -.076, .165],
    ], .008, 0x785085)
  }
  const light = new T.PointLight(0xe9a4f5, 0, 3.8, 2)
  light.position.set(1.75, summitY + 1.69, summitZ + .9)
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
  mask.position.set(-1.91 + .18 * enter, summitY + .23, summitZ - .53 + .59 * enter)
  mask.rotation.set(.043, -.20 + .19 * enter, -.085 - .045 * held)
  pink.position.set(1.98 - .17 * enter, summitY + .22, summitZ - .57 + .61 * enter)
  pink.rotation.set(.07, -.15 + .16 * shown, -.04 + .013 * held, 'YXZ')
  head.rotation.set(.22 - .28 * shown, -.19 + .47 * shown, .07 - .04 * held)
  arm.aim(new T.Vector3(canyonX + 2.28 - .07 * shown, summitY + 1.46 + .42 * shown, summitZ + .21),
    new T.Vector3(canyonX + 2.39, summitY + 1.42, summitZ + .04))
  light.intensity = 2.08 * enter + shown * (.64 + .14 * held)
}

type Graffino = Cliff['graffino']

function mouthRig(graffino: Graffino) {
  const opening = part(graffino.head, 'intérieur-bouche')!
  const teeth = part(graffino.head, 'dentition-grafino')!.children
    .filter((child) => child.name === 'dent-basse')
    .map((child) => ({ child, height: child.position.y }))
  return (jaw?: number) => {
    if (jaw === undefined) {
      opening.scale.y = .365
      opening.position.y = -.259
      for (const { child, height } of teeth) child.position.y = height
      return
    }
    opening.scale.y = .365 * (.86 + .32 * jaw)
    opening.position.y = -.235 - .041 * jaw
    for (const { child, height } of teeth) child.position.y = height + .075 - .132 * jaw
  }
}

function answer(graffino: Graffino, time: number, jaw: number) {
  const loom = smoothstep(time, closeCut, 3.0)
  const laugh = smoothstep(time, 2.91, 3.52) * (1 - smoothstep(time, 5.67, 6.2))
  const boast = smoothstep(time, 12.22, 14.33)
  const shrug = laugh * (.26 + .09 * Math.sin(time * 12.7)) + .15 * boast
  graffino.body.rotation.set(.035 * loom - shrug * .28, -.05 * loom + .08 * boast, -.026 * Math.sin(time * 2))
  graffino.head.rotation.set(.27 - .23 * loom - .08 * jaw - .21 * shrug, .042 * Math.sin(time * 2.81) + .09 * boast, .038 * jaw)
  graffino.arms.forEach(({ shoulder, elbow }, index) => {
    const side = index ? 1 : -1
    shoulder.rotation.set(-.19 - .36 * loom - .19 * laugh, -.12 * side + side * .14 * boast, side * (.33 + shrug))
    elbow.rotation.x = -.52 - .36 * laugh + .16 * boast
  })
}

function react(stage: Staging, time: number) {
  const flinch = smoothstep(time, 8.31, 8.70) * (1 - smoothstep(time, 9.40, 10.71))
  for (const [index, actor] of [stage.red, stage.green].entries()) {
    stage.block(actor, { time: 80 + time, at: [canyonX + (index ? -.75 : .53), index ? .24 : -.13],
      turn: Math.PI - .055 + .19 * index * flinch, gesture: .22 * flinch, jaw: 0, mood: 'challenge' })
    actor.cast.rig.head.rotation.x -= .46 - .10 * flinch
    drawExpressionFace(actor.face, {
      ...EXPRESSION_REST, eye: 1.01 + .16 * flinch, jaw: .05 + .12 * index * flinch,
      brow: -.43 + .40 * index * flinch, mouthPress: .26 - .17 * index,
    })
  }
}

function monsterCamera(camera: T.PerspectiveCamera, time: number) {
  // The head and the two cans remain on screen together, as on p. 117.
  const approach = smoothstep(time, closeCut, reactionCut)
  camera.position.set(canyonX + .16 + .08 * approach, summitY + 1.73 + .24 * approach,
    summitZ + 3.40 - .34 * approach)
  camera.lookAt(canyonX + .13, summitY + 1.87 + .11 * approach, summitZ + .13)
  camera.fov = 45
  camera.updateProjectionMatrix()
}

function reactionCamera(camera: T.PerspectiveCamera, time: number) {
  const move = smoothstep(time, reactionCut, tableauCut)
  camera.position.set(canyonX + 1.47 - .17 * move, 1.38 + .02 * move, -2.02 + .12 * move)
  camera.lookAt(canyonX + .07, 1.48, .04)
  camera.fov = 44
  camera.updateProjectionMatrix()
}

function revealCamera(camera: T.PerspectiveCamera, head: T.Object3D, time: number) {
  if (time < pinkCut) {
    // The mask sits to the left of the central Graffino, Pink stands on the right.
    const move = smoothstep(time, tableauCut, pinkCut)
    camera.position.set(canyonX + .29 - .13 * move, summitY + 1.87, summitZ + 4.65 - .57 * move)
    camera.lookAt(canyonX + .03 + .18 * move, summitY + 1.72, summitZ + .06)
    camera.fov = 43
  } else {
    const face = head.getWorldPosition(new T.Vector3())
    const move = smoothstep(time, pinkCut, 20)
    camera.position.set(face.x + lerp(.58, .34, move), face.y - .008 + .022 * move, face.z + lerp(1.20, .79, move))
    camera.lookAt(face.x, face.y - .077, face.z + .08)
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
