import { prepareReworkFight } from './graffino-rework-fight'
import { prepareReworkPark } from './graffino-rework-park'
import { prepareReworkRidge } from './graffino-rework-ridge'
import * as T from 'three'
import { createExpressionFace, drawExpressionFace } from '$lib/tour/expressions/faceRig'
import { EXPRESSION_REST } from '$lib/tour/expressions/types'
import { humanHandRig, type HumanHandPose } from '$lib/tour/humanHandRig'
import { reachHumanLimb } from '$lib/tour/humanLimbReach'
import { contactPatch, settleOn } from '../../../succession-opening/onirique/contact'
import { buildCastModel } from '../../meteor-city/cast/castModel'
import { dressMangaCivil, mangaCivilProfile } from '../models/civilian-manga'
import { cleaners, faceFeatures } from '../models/cleaner-profiles'
import { makeWitness } from '../models/heroes'
import { makePark } from './tokyoland-set'
import { prepareCleanersAssembly } from './cleaners-assemble'
import { prepareCleanersPayoff } from './cleaners-payoff'
import { prepareScreeningHall, courtyardCut } from './cleaners-screening-hall'
import { prepareScreeningCourtyard } from './cleaners-screening-courtyard'
import { canyonCut, prepareCleanersCliff } from './cleaners-cliff'
import { prepareCleanersReveal } from './cleaners-reveal'
import { prepareCleanersReturn } from './cleaners-return'
import { prepareTokyolandChase } from './tokyoland-chase'
import { prepareTokyolandTrap } from './tokyoland-trap'
import { prepareGraffinoAction } from './graffino-v2-action'
import { prepareGraffinoCoverage } from './graffino-v2-coverage'
import { prepareV5Staging } from './graffino-v5-staging'
import { prepareGraffinoPlot } from './graffino-v4-plot'

const FPS = 24
const options = new URLSearchParams(location.search)
const revision = options.get('v2')
const finish = options.has('finish')
const width = revision && !finish ? 960 : 1280
const height = revision && !finish ? 540 : 720
const { smoothstep, lerp } = T.MathUtils
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(36, width / height, 0.06, 135)
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.outputColorSpace = T.SRGBColorSpace
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.03
renderer.domElement.style.cssText = 'display:block;width:100vw;height:100vh;object-fit:contain'
document.body.append(renderer.domElement)

const animatePark = makePark(scene)
type Cleaner = 'red' | 'orange' | 'pink' | 'purple' | 'yellow' | 'green' | 'blue'
export type Mouths = Partial<Record<Cleaner | 'graffino' | 'kuroro' | 'rizole' | 'child' | 'second_child', number[]>>

function makeActor(id: Cleaner) {
  const cleaner = cleaners.find((item) => item.id === id)!
  const cast = buildCastModel({
    identity: `clean-${id}-civil`,
    design: {
      profile: {
        ...cleaner.profile,
        likeness: `clean-${id}`,
        faceFeatures: faceFeatures[id],
        ...mangaCivilProfile(id),
      },
    },
  })
  dressMangaCivil(cast, id)
  scene.add(cast.model.root)
  const { head } = cast.rig
  return {
    id,
    cast,
    shadow: contactPatch(scene, { width: .66, depth: .55, alpha: .36 }),
    face: createExpressionFace({
      THREE: T, head, skin: cast.profile.skin,
      mouth: head.getObjectByName('face-mouth') as T.Mesh | undefined,
    }),
  }
}
export type Actor = ReturnType<typeof makeActor>
const red = makeActor('red')
const orange = makeActor('orange')
const pink = makeActor('pink')
const purple = makeActor('purple')
const yellow = makeActor('yellow')

const crowd = Array.from({ length: 8 }, (_, index) => {
  const jacket = [0x588e8b, 0xcc9559, 0x7d7f9f, 0xbc6c62][index % 4]
  const witness = makeWitness(`tokyoland-visitor-${index}`, jacket, index % 2 ? 0xb47c63 : 0xe7b28a)
  const x = (index < 4 ? -2.72 : 3.32) + 0.11 * Math.sin(index * 2)
  const z = -0.10 - (index % 4) * .63
  witness.root.position.set(x, 0, z)
  witness.root.rotation.y = Math.PI + 0.35 * Math.sin(index)
  witness.root.scale.setScalar(.91 + .08 * (index % 3))
  scene.add(witness.root)
  const shadow = contactPatch(scene, { width: .58, depth: .48 })
  shadow.position.set(x, .008, z)
  return { witness, z }
})

export function show(actor: Actor, visible: boolean) {
  actor.cast.model.root.visible = visible
  actor.shadow.visible = visible
}

export function gestureHand(actor: Actor, arm: number, cue: { target: [number, number, number]; weight: number; fingers: HumanHandPose }) {
  const { cast } = actor
  const root = cast.rig.arms[arm]
  const hinge = cast.model.joints.elbows[arm]
  const end = cast.model.joints.hands[arm]
  const reach = new T.Vector3(...cue.target)
  const pole = new T.Vector3(reach.x + (arm ? .27 : -.27), reach.y - .23, reach.z + .16)
  reachHumanLimb({ root, hinge, end }, reach, { weight: cue.weight, pole, reference: root.quaternion.clone() })
  humanHandRig(end)?.pose(cue.fingers, cue.weight)
}

interface Blocking {
  time: number
  at: [number, number]
  turn: number
  gesture: number
  jaw: number
  mood: 'friendly' | 'challenge' | 'flustered'
  stride?: number
}

export function block(actor: Actor, { time, at, turn, gesture, jaw, mood, stride = 0 }: Blocking) {
  const { model } = actor.cast
  const side = actor.id === 'pink' || actor.id === 'red' ? -1 : 1
  const flustered = mood === 'flustered'
  const challenge = mood === 'challenge'
  const energy = gesture * (challenge ? 1.14 : .68)
  const arm = side === 1 ? 0 : 1
  const other = 1 - arm
  model.root.position.set(at[0], 0, at[1])
  model.root.rotation.y = turn
  model.animate(time, 'idle', {
    motion(rig) {
      const step = Math.sin(time * 10.1 + side * .34) * stride
      rig.legs[0].rotation.x += .30 * step
      rig.legs[1].rotation.x -= .30 * step
      rig.knees[0].rotation.x += .26 * Math.max(0, -step)
      rig.knees[1].rotation.x += .26 * Math.max(0, step)
      rig.arms[0].rotation.x -= .26 * step
      rig.arms[1].rotation.x += .26 * step
      rig.figure.rotation.x += (challenge ? .16 : .055) * energy - (flustered ? .14 * gesture : 0)
      rig.torso.rotation.y += side * energy * .18
      rig.head.rotation.y += side * (.14 + .14 * energy)
      rig.head.rotation.z += side * .06 * energy
      rig.head.rotation.x += (challenge ? .065 : -.095) * energy + jaw * .06 * Math.sin(time * 10)
      rig.arms[arm].rotation.x -= .16 + .87 * energy + (flustered ? .78 * gesture : 0)
      rig.arms[arm].rotation.z += -side * (.13 + .29 * energy)
      model.joints.elbows[arm].rotation.x -= energy * (challenge ? .38 : .78) + (flustered ? 1.02 * gesture : 0)
      rig.arms[other].rotation.x -= .14 + (flustered ? .83 * gesture : .23 * energy)
      rig.arms[other].rotation.z += side * (.105 + (flustered ? .15 * gesture : 0))
      model.joints.elbows[other].rotation.x -= flustered ? .91 * gesture : .22 * energy
    },
  })
  settleOn(model.root, model.joints.feet)
  actor.shadow.position.set(at[0], .008, at[1])
  const phase = ((time + actor.id.length * .32) % 3.95) - 1.85
  const blink = Math.exp(-((phase / .066) ** 2))
  drawExpressionFace(actor.face, {
    ...EXPRESSION_REST,
    eye: (1 - .95 * blink) * (flustered ? 1.18 : 1.02 - .2 * energy * Number(challenge)),
    brow: challenge ? -.30 * energy : .13 + .44 * gesture * Number(flustered),
    frown: .43 * energy * Number(challenge),
    smile: mood === 'friendly' ? .22 + .18 * energy : 0,
    gaze: flustered ? .59 * Math.sin(time * 4.65) : side * .34,
    jaw: Math.max(jaw, flustered ? .14 * gesture : 0),
    mouthPress: flustered ? .33 * gesture : .04,
    teeth: Math.min(.38, jaw * .48),
    blush: flustered ? .61 * gesture : 0,
  })
}

function pulse(time: number, marks: [number, number, number, number]) {
  const [begin, up, down, end] = marks
  return smoothstep(time, begin, up) * (1 - smoothstep(time, down, end))
}

function characters(frame: number, mouths: Mouths) {
  const time = frame / FPS
  const argument = time >= 10.96
  show(red, !argument)
  show(orange, !argument)
  show(pink, argument)
  show(purple, argument)
  show(yellow, argument)
  if (argument) {
    const first = pulse(time, [11.20, 11.57, 14.05, 14.67])
    const retort = pulse(time, [14.37, 14.89, 18.9, 19.8])
    const alarm = .45 * first + .86 * retort
    block(pink, { time, at: [.64 - .06 * first, .24], turn: -.96 - .10 * first, gesture: first, jaw: mouths.pink?.[frame] ?? 0, mood: 'challenge' })
    block(purple, { time, at: [-.64 + .09 * retort, .22], turn: .84 + .15 * retort, gesture: retort, jaw: mouths.purple?.[frame] ?? 0, mood: 'challenge' })
    block(yellow, { time, at: [.02, -.21], turn: .02 + .12 * (retort - first), gesture: alarm, jaw: 0, mood: 'flustered' })
    gestureHand(pink, 1, { target: [.20, 1.36 + .05 * Math.sin(time * 6), .38], weight: first, fingers: 'point' })
    gestureHand(purple, 0, { target: [-.14, 1.34 + .07 * Math.sin(time * 6), .38], weight: retort, fingers: 'point' })
    gestureHand(yellow, 0, { target: [-.29, 1.53, .16], weight: alarm, fingers: 'relaxed' })
    gestureHand(yellow, 1, { target: [.33, 1.54, .12], weight: alarm, fingers: 'relaxed' })
  } else {
    const explain = pulse(time, [2.26, 2.85, 5.85, 6.22])
    const invite = pulse(time, [6.19, 6.78, 9.91, 10.8])
    const arrival = 1 - smoothstep(time, 0, 2.14)
    const stride = 1 - smoothstep(time, 1.53, 2.17)
    block(red, { time, at: [-.58 - .12 * arrival, .06 - .95 * arrival], turn: .40 - .13 * invite, gesture: invite, jaw: mouths.red?.[frame] ?? 0, mood: 'friendly', stride })
    block(orange, { time, at: [.36 - .10 * arrival, .21 - .96 * arrival], turn: -.32 - .15 * explain, gesture: explain, jaw: mouths.orange?.[frame] ?? 0, mood: 'friendly', stride })
    gestureHand(orange, 1, { target: [.63, 1.28, .36], weight: .77 * explain, fingers: 'guard' })
    gestureHand(red, 0, { target: [-1.12, 1.13, .40], weight: invite, fingers: 'guard' })
  }
  crowd.forEach(({ witness, z }, index) => {
    witness.root.position.z = z + .08 * Math.sin(time * 1.2 + index * .57)
    witness.root.rotation.y = Math.PI + .30 * Math.sin(time * .82 + index * .8)
  })
}

interface CameraShot {
  from: number
  to: number
  at: [number, number, number]
  target: [number, number, number]
  drift: [number, number, number]
  fov: number
}

const shots: CameraShot[] = [
  { from: 0, to: 2.42, at: [-2.7, 2.82, 8.3], target: [-.48, 1.72, -1.65], drift: [.54, -.17, -.50], fov: 47 },
  { from: 2.42, to: 6.27, at: [.04, 1.43, 2.23], target: [-.14, 1.33, .09], drift: [-.11, .02, -.12], fov: 37 },
  { from: 6.27, to: 10.96, at: [.79, 1.47, 2.11], target: [-.15, 1.32, -.05], drift: [-.15, .02, -.13], fov: 39 },
  { from: 10.96, to: 14.54, at: [.02, 1.45, 2.01], target: [.03, 1.34, .05], drift: [.045, .03, -.14], fov: 44 },
  { from: 14.54, to: 19.44, at: [-.18, 1.46, 1.98], target: [.00, 1.36, .05], drift: [.10, -.01, -.12], fov: 45 },
  { from: 19.44, to: 20, at: [.02, 1.55, 1.55], target: [.03, 1.48, -.10], drift: [0, 0, -.085], fov: 38 },
]

function cameraAt(time: number) {
  const shot = shots.find(({ to }) => time < to) ?? shots[shots.length - 1]
  const move = lerp(0, 1, (time - shot.from) / (shot.to - shot.from))
  camera.position.set(
    shot.at[0] + shot.drift[0] * move,
    shot.at[1] + shot.drift[1] * move,
    shot.at[2] + shot.drift[2] * move,
  )
  camera.lookAt(...shot.target)
  camera.fov = shot.fov
  camera.updateProjectionMatrix()
}

let mouths: Mouths = {}
const query = options
const revision4 = options.has('v4')
const revision5 = options.has('v5')
const polishV5 = options.has('polish-v5')
camera.userData.graffinoV5 = revision5
const rework = revision === 'rework-park' ? prepareReworkPark(camera, renderer)
  : revision === 'rework-ridge' ? prepareReworkRidge(camera, renderer)
  : revision === 'rework-fight' ? prepareReworkFight(camera, renderer) : null
const newPlot = revision === 'plot' ? prepareGraffinoPlot(camera, renderer, { finish, v5: revision5, polish: polishV5 }) : null
const staging = revision === 'staging' ? prepareV5Staging(camera) : null
const newAction = revision === 'action' ? prepareGraffinoAction(camera, revision4, finish) : null
const coverage = revision ? prepareGraffinoCoverage(camera, { pink, purple, yellow }) : null
let revisionTime = 0
let revisionVoices: Mouths = {}
const applauds = query.has('applause')
const fusesPowers = query.has('fusion') || applauds
const assembles = query.has('assemble') || fusesPowers
const returnsPink = query.has('return') || assembles
const revealsPink = query.has('reveal') || returnsPink
const green = query.has('chase') || query.has('cliff') || revealsPink ? makeActor('green') : null
const blue = query.has('cliff') || revealsPink ? makeActor('blue') : null
const chase = green && !revealsPink
  ? prepareTokyolandChase(scene, camera, { red, green, purple, orange, block, show, gestureHand })
  : null
const cliff = green && blue
  ? prepareCleanersCliff(scene, camera, { red, green, blue, yellow, purple, orange, block, show, gestureHand })
  : null
const reveal = green && cliff && revealsPink ? prepareCleanersReveal(camera, cliff, { red, green, block }) : null
const returning = returnsPink && reveal && cliff && blue
  ? prepareCleanersReturn(camera, cliff, reveal, { red, blue, block, gestureHand })
  : null
const assembly = assembles && green && blue && cliff && reveal && returning
  ? prepareCleanersAssembly(camera, { crew: { red, pink, blue, purple, yellow, orange, green }, show, block, gestureHand },
      { cliff, reveal, returning })
  : null
if (revision && cliff) cliff.set.userData.armoredFinale = true
if (finish && cliff) cliff.set.userData.finishedFinale = true
const payoff = fusesPowers && cliff && assembly ? prepareCleanersPayoff(camera, cliff.set, assembly) : null
const projection = applauds ? new T.WebGLRenderTarget(640, 360) : null
const screening = projection ? prepareScreeningHall(projection.texture, camera) : null
const courtyard = applauds ? prepareScreeningCourtyard(camera) : null
let projected = false
const trap = query.has('chase') || query.has('trap')
  ? prepareTokyolandTrap(scene, camera, { pink, purple, yellow, block, show, gestureHand })
  : null

function render(frame: number) {
  if (rework) {
    rework(revisionTime, (id) => revisionVoices[id as keyof Mouths]?.[Math.floor(revisionTime * FPS + .001)] ?? 0)
    return
  }
  if (staging) {
    staging.update(revisionTime, (id) => revisionVoices[id as keyof Mouths]?.[Math.floor(revisionTime * FPS + .001)] ?? 0)
    renderer.render(staging.scene, camera)
    return
  }
  if (newPlot) {
    newPlot(revision5 ? frame / FPS : revisionTime,
      (name) => revisionVoices[name as keyof Mouths]?.[Math.floor(revisionTime * FPS + .001)] ?? 0, revisionTime)
    return
  }
  if (newAction) {
    newAction.update(revision4 ? frame / FPS : revisionTime)
    renderer.render(newAction.scene, camera)
    return
  }
  const sceneFrame = trap || cliff ? frame + 20 * FPS : frame
  animatePark(sceneFrame / FPS)
  characters(sceneFrame, trap || cliff ? {} : mouths)
  if (payoff && projection && screening && courtyard) {
    const time = frame / FPS
    if (!projected) {
      payoff(20 * FPS - 1, {})
      renderer.setRenderTarget(projection)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      projected = true
    }
    if (time < 1.17) {
      payoff(20 * FPS - 1, {})
      renderer.render(scene, camera)
    } else if (time < courtyardCut) {
      screening.update(time, mouths)
      renderer.render(screening.room, camera)
    } else {
      courtyard.update(time, mouths)
      renderer.render(courtyard.scene, camera)
    }
    return
  } else if (payoff) {
    payoff(frame, mouths)
  } else if (assembly) {
    assembly.update(frame, mouths)
  } else if (returning) {
    show(pink, false)
    returning(frame, mouths)
  } else if (reveal) {
    show(pink, false)
    reveal.update(frame, mouths)
  } else if (cliff && chase) {
    show(pink, false)
    const streetFrame = frame / FPS < canyonCut ? 20 * FPS - 1 + frame : 0
    chase(streetFrame, mouths, frame)
    cliff.update(frame, mouths)
  } else if (chase && trap) {
    trap(20 * FPS - 1, {}, frame / FPS)
    chase(frame, mouths)
  } else if (!trap?.(frame, mouths)) {
    cameraAt(Math.min(sceneFrame, 20 * FPS - 1) / FPS)
  }
  const coverageTime = revision4 && revision === 'cliff' ? revisionTime + 20
    : revision4 && revision === 'fusion' ? revisionTime - 22.5 : revisionTime
  if (revision && !(finish && revision === 'fusion')) coverage?.(coverageTime, revision)
  renderer.render(scene, camera)
}

declare global {
  interface Window {
    tokyoland: {
      load: (track: Mouths) => void
      jpeg: (frame: number) => string
      dubbed: (source: number, target: number) => string
    }
  }
}

window.tokyoland = {
  load(track) {
    if (revision) revisionVoices = track
    else mouths = track
  },
  dubbed(source, target) {
    revisionTime = target / FPS
    mouths = Object.fromEntries(Object.entries(revisionVoices).map(([id, track]) => [
      id, new Proxy([], { get: () => track[target] ?? 0 }),
    ]))
    return window.tokyoland.jpeg(source)
  },
  jpeg(frame) {
    render(frame)
    return renderer.domElement.toDataURL('image/jpeg', .94).split(',')[1]
  },
}
if (!newAction && !newPlot && !staging && !rework) render(0)
