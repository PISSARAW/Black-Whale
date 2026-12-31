import { prepareReworkFight } from './graffino-rework-fight'
import { prepareReworkPark } from './graffino-rework-park'
import { prepareReworkRidge } from './graffino-rework-ridge'
import * as T from 'three'
import { createExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { contactPatch } from '../../../succession-opening/onirique/contact'
import { buildCastModel } from '../../../../src/lib/scenery/meteor-city/cast/castModel'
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
import { block, characters, gestureHand, show } from './tokyoland-blocking'

export { block, gestureHand, show } from './tokyoland-blocking'

export const FPS = 24

const options = new URLSearchParams(location.search)

const revision = options.get('v2')

const finish = options.has('finish')

const width = revision && !finish ? 960 : 1280

const height = revision && !finish ? 540 : 720

export const { smoothstep, lerp } = T.MathUtils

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

export type Mouths = Partial<
  Record<Cleaner | 'graffino' | 'kuroro' | 'rizole' | 'child' | 'second_child', number[]>
>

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
    shadow: contactPatch(scene, { width: 0.66, depth: 0.55, alpha: 0.36 }),
    face: createExpressionFace({
      THREE: T,
      head,
      skin: cast.profile.skin,
      mouth: head.getObjectByName('face-mouth') as T.Mesh | undefined,
    }),
  }
}

export type Actor = ReturnType<typeof makeActor>

export const red = makeActor('red')

export const orange = makeActor('orange')

export const pink = makeActor('pink')

export const purple = makeActor('purple')

export const yellow = makeActor('yellow')

export const crowd = Array.from({ length: 8 }, (_, index) => {
  const jacket = [0x588e8b, 0xcc9559, 0x7d7f9f, 0xbc6c62][index % 4]
  const witness = makeWitness(`tokyoland-visitor-${index}`, jacket, index % 2 ? 0xb47c63 : 0xe7b28a)
  const x = (index < 4 ? -2.72 : 3.32) + 0.11 * Math.sin(index * 2)
  const z = -0.1 - (index % 4) * 0.63
  witness.root.position.set(x, 0, z)
  witness.root.rotation.y = Math.PI + 0.35 * Math.sin(index)
  witness.root.scale.setScalar(0.91 + 0.08 * (index % 3))
  scene.add(witness.root)
  const shadow = contactPatch(scene, { width: 0.58, depth: 0.48 })
  shadow.position.set(x, 0.008, z)
  return { witness, z }
})

export interface Blocking {
  time: number
  at: [number, number]
  turn: number
  gesture: number
  jaw: number
  mood: 'friendly' | 'challenge' | 'flustered'
  stride?: number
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
  {
    from: 0,
    to: 2.42,
    at: [-2.7, 2.82, 8.3],
    target: [-0.48, 1.72, -1.65],
    drift: [0.54, -0.17, -0.5],
    fov: 47,
  },
  {
    from: 2.42,
    to: 6.27,
    at: [0.04, 1.43, 2.23],
    target: [-0.14, 1.33, 0.09],
    drift: [-0.11, 0.02, -0.12],
    fov: 37,
  },
  {
    from: 6.27,
    to: 10.96,
    at: [0.79, 1.47, 2.11],
    target: [-0.15, 1.32, -0.05],
    drift: [-0.15, 0.02, -0.13],
    fov: 39,
  },
  {
    from: 10.96,
    to: 14.54,
    at: [0.02, 1.45, 2.01],
    target: [0.03, 1.34, 0.05],
    drift: [0.045, 0.03, -0.14],
    fov: 44,
  },
  {
    from: 14.54,
    to: 19.44,
    at: [-0.18, 1.46, 1.98],
    target: [0.0, 1.36, 0.05],
    drift: [0.1, -0.01, -0.12],
    fov: 45,
  },
  {
    from: 19.44,
    to: 20,
    at: [0.02, 1.55, 1.55],
    target: [0.03, 1.48, -0.1],
    drift: [0, 0, -0.085],
    fov: 38,
  },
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

const rework =
  revision === 'rework-park'
    ? prepareReworkPark(camera, renderer)
    : revision === 'rework-ridge'
      ? prepareReworkRidge(camera, renderer)
      : revision === 'rework-fight'
        ? prepareReworkFight(camera, renderer)
        : null

const newPlot =
  revision === 'plot'
    ? prepareGraffinoPlot(camera, renderer, { finish, v5: revision5, polish: polishV5 })
    : null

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

const chase =
  green && !revealsPink
    ? prepareTokyolandChase(scene, camera, { red, green, purple, orange, block, show, gestureHand })
    : null

const cliff =
  green && blue
    ? prepareCleanersCliff(scene, camera, {
        red,
        green,
        blue,
        yellow,
        purple,
        orange,
        block,
        show,
        gestureHand,
      })
    : null

const reveal =
  green && cliff && revealsPink ? prepareCleanersReveal(camera, cliff, { red, green, block }) : null

const returning =
  returnsPink && reveal && cliff && blue
    ? prepareCleanersReturn(camera, cliff, { reveal, stage: { red, blue, block, gestureHand } })
    : null

const assembly =
  assembles && green && blue && cliff && reveal && returning
    ? prepareCleanersAssembly(
        camera,
        { crew: { red, pink, blue, purple, yellow, orange, green }, show, block, gestureHand },
        { cliff, reveal, returning },
      )
    : null

if (revision && cliff) cliff.set.userData.armoredFinale = true

if (finish && cliff) cliff.set.userData.finishedFinale = true

const payoff =
  fusesPowers && cliff && assembly ? prepareCleanersPayoff(camera, cliff.set, assembly) : null

const projection = applauds ? new T.WebGLRenderTarget(640, 360) : null

const screening = projection ? prepareScreeningHall(projection.texture, camera) : null

const courtyard = applauds ? prepareScreeningCourtyard(camera) : null

let projected = false

const trap =
  query.has('chase') || query.has('trap')
    ? prepareTokyolandTrap(scene, camera, { pink, purple, yellow, block, show, gestureHand })
    : null

function render(frame: number) {
  if (rework) {
    rework(
      revisionTime,
      (id) => revisionVoices[id as keyof Mouths]?.[Math.floor(revisionTime * FPS + 0.001)] ?? 0,
    )
    return
  }
  if (staging) {
    staging.update(
      revisionTime,
      (id) => revisionVoices[id as keyof Mouths]?.[Math.floor(revisionTime * FPS + 0.001)] ?? 0,
    )
    renderer.render(staging.scene, camera)
    return
  }
  if (newPlot) {
    newPlot(
      revision5 ? frame / FPS : revisionTime,
      (name) => revisionVoices[name as keyof Mouths]?.[Math.floor(revisionTime * FPS + 0.001)] ?? 0,
      revisionTime,
    )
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
  const coverageTime =
    revision4 && revision === 'cliff'
      ? revisionTime + 20
      : revision4 && revision === 'fusion'
        ? revisionTime - 22.5
        : revisionTime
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
    mouths = Object.fromEntries(
      Object.entries(revisionVoices).map(([id, track]) => [
        id,
        new Proxy([], { get: () => track[target] ?? 0 }),
      ]),
    )
    return window.tokyoland.jpeg(source)
  },
  jpeg(frame) {
    render(frame)
    return renderer.domElement.toDataURL('image/jpeg', 0.94).split(',')[1]
  },
}

if (!newAction && !newPlot && !staging && !rework) render(0)
