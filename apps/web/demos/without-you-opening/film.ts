import { royalThrone } from './royalThrone'
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { performer, ease, fitShoulders, type Mouth, type Performer } from './cast'
import { banquet, celebration, diners } from './sets'
import score from './score.json'
import { arc, passage, passageCameraStart } from './passage'
import { aftermath } from './aftermath'
import { quarters } from './quarters'
import { worm } from './worm'
import { tunnelArrival } from './tunnelArrival'
import { kachoArrival } from './kachoArrival'
import { heartbeatScene } from './heartbeat'
import { doorTest } from './doorTest'
import { study } from './study'
import { exitTestTitle } from './exitTest'
import { stationTitle } from './station'
import { laterReel } from './laterReel'
import banquetPlanScore from './banquetPlanScore.json'
import codeRevealScore from './codeRevealScore.json'
import { duration as emptyDoorDuration } from './emptyDoorScore.json'
import { duration as steelSoundDuration } from './steelSoundScore.json'
import { duration as endingDuration } from './justiceEndingScore.json'
import { duration as finaleDuration } from './justiceFinaleScore.json'
import { duration as futureReflectionDuration } from './futureReflectionScore.json'
import { duration as keeneyTwoTimesDuration } from './keeneyTwoTimesScore.json'
import { duration as rollingStairsDuration } from './rollingStairsScore.json'
import studyScore from './studyScore.json'
import { duration as twoHorizonsDuration } from './twoHorizonsScore.json'
import { duration as twoKachosDuration } from './twoKachosScore.json'
import {
  dayTenCaption,
  finaleCaptions,
  justiceCaptions,
  withoutYouCaptions,
} from './withoutYouCaptions'
import { serve, toast } from './banquetBlocking'
import { procession } from './banquetProcession'

export type Point = [number, number, number]

type CameraMark = { at: number; from: Point; to: Point; fov: number; drift: Point; tilt?: Point }

type Speech = { speaker: string; firstFrame: number; mouth: Mouth[] }

const marks: CameraMark[] = [
  { at: 0, from: [0.36, 1.03, 1.12], to: [0, 0.93, 0.25], fov: 25, drift: [-0.047, 0.014, -0.064] },
  {
    at: 4,
    from: [0.1, 1.2, 2.96],
    to: [0, 1.4, 0.12],
    fov: 34,
    drift: [-0.15, 0.21, -0.17],
    tilt: [0, 0.18, 0],
  },
  {
    at: 8,
    from: [-0.9, 1.83, 10.48],
    to: [-0.05, 0.88, 0.03],
    fov: 44,
    drift: [-0.52, 0.17, 0.18],
  },
  {
    at: 11,
    from: [8.09, 1.57, -13.01],
    to: [6.54, 1.18, -15.48],
    fov: 38,
    drift: [-0.17, 0.08, -0.13],
    tilt: [0.08, 0.11, 0],
  },
  {
    at: 16,
    from: [7.8, 1.73, -16.09],
    to: [6.32, 1.65, -15.52],
    fov: 30,
    drift: [-0.065, 0.001, 0.053],
  },
]

const params = new URLSearchParams(location.search)

const segment = params.get('segment')

const endsFilm = segment === '920-1072'

const durations = new Map([
  ['two-kachos', twoKachosDuration],
  ['empty-door', emptyDoorDuration],
  ['steel-sound', steelSoundDuration],
  ['two-horizons', twoHorizonsDuration],
  ['future-reflection', futureReflectionDuration],
  ['rolling-stairs', rollingStairsDuration],
  ['keeney-two-times', keeneyTwoTimesDuration],
  ['1072-1340', finaleDuration],
  ['920-1072', endingDuration],
])

const duration = durations.get(segment ?? '') ?? score.duration

const inQuarters = segment === '60-80'

const atWorm = segment === '80-100'

const endsEscape = segment === '680-700'

const opensJustice = segment === '700-720'

const crossingWorm = segment === '100-120'

const testsDoor = segment === '160-180'

const sendsMorse = segment === '180-200'

const plansBanquet = segment === '260-280'

const findsFugetsu = segment === '300-320'

const signalTrack =
  segment === '600-620'
    ? codeRevealScore.signals
    : plansBanquet
      ? banquetPlanScore.signals
      : sendsMorse
        ? studyScore.signals
        : []

const testsExit = segment === '220-240'

const talksAboutNen = segment === '140-160' || testsDoor

const hearsPulse = segment === '120-140' || talksAboutNen

const afterFarewell = segment === '40-60' || inQuarters

export const continueAtBanquet = segment === '20-40' || afterFarewell

const w = Number(params.get('width') ?? 1920)

const h = Math.round((w * 9) / 32) * 2

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  stencil:
    atWorm ||
    crossingWorm ||
    segment === '620-640' ||
    segment === '640-660' ||
    segment === '660-680' ||
    endsEscape ||
    opensJustice ||
    endsFilm,
})

renderer.setSize(w, h)

renderer.toneMapping = THREE.ACESFilmicToneMapping

renderer.toneMappingExposure = 1.06

const screen = document.createElement('canvas')

screen.width = w

screen.height = h

document.body.append(screen)

const image = screen.getContext('2d', { alpha: false })!

const camera = new THREE.PerspectiveCamera(38, w / h, 0.022, 230)

const festival = new THREE.Scene()

festival.background = daylight()

festival.fog = new THREE.Fog(0xa19fb1, 16, 45)

festival.add(celebration())

const dinner = new THREE.Scene()

dinner.background = new THREE.Color(0x160f16)

dinner.add(banquet(continueAtBanquet))

function daylight() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 576
  const pen = canvas.getContext('2d')!
  const sky = pen.createLinearGradient(0, 0, 0, canvas.height)
  sky.addColorStop(0, '#6e82a0')
  sky.addColorStop(0.62, '#a9bacb')
  sky.addColorStop(1, '#dcc0af')
  pen.fillStyle = sky
  pen.fillRect(0, 0, canvas.width, canvas.height)
  for (let i = 0; i < 16; i++) {
    const x = (i * 139 + 22) % 1136
    const y = 84 + (i % 4) * 36 + 14 * Math.sin(i * 3.7)
    pen.save()
    pen.translate(x, y)
    pen.scale(2.8 + 1.1 * Math.cos(i * 2.3), 0.79)
    const veil = pen.createRadialGradient(0, 0, 1, 0, 0, 71)
    veil.addColorStop(0, 'rgba(242,226,214,.16)')
    veil.addColorStop(1, 'rgba(242,226,214,0)')
    pen.fillStyle = veil
    pen.fillRect(-71, -71, 142, 142)
    pen.restore()
  }
  const image = new THREE.CanvasTexture(canvas)
  image.colorSpace = THREE.SRGBColorSpace
  return image
}

function add(scene: THREE.Scene, id: string, { at, heading = 0 }: { at: Point; heading?: number }) {
  const actor = performer({ id, position: at, heading })
  scene.add(actor.root)
  return actor
}

function setColour(who: Performer, palette: Record<number, number>) {
  const materials = new Map<THREE.Material, THREE.Material>()
  who.root.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshBasicMaterial)) return
    const value = palette[node.material.color.getHex()]
    if (value === undefined) return
    if (!materials.has(node.material)) {
      const material = node.material.clone()
      material.color.setHex(value)
      materials.set(node.material, material)
    }
    node.material = materials.get(node.material)!
  })
}

function sister(scene: THREE.Scene, name: string, position: Point) {
  const model = performer({ id: 'prince-' + name, position, royalCostume: 'twins-banquet' })
  const jacket = name === 'kacho' ? 0x453143 : 0x39374a
  setColour(model, { 0xe8dfd4: jacket, 0x655462: 0x9d7883 })
  scene.add(model.root)
  return model
}

export const kacho = sister(festival, 'kacho', [0.344, 0, 0.07])

export const fugetsu = sister(festival, 'fugetsu', [-0.339, 0, 0.06])

export const royal = procession.map(({ id, at, turn, wave }) => ({
  actor: add(festival, id, { at, heading: turn }),
  wave,
}))

export const oito = performer({
  id: 'queen-oito',
  position: [2.22, 0, -0.69],
  heading: -0.08,
  gesture: 'cradle',
})

export const woble = performer({
  id: 'prince-woble',
  position: [2.3, 1.23, -0.4],
  heading: -0.08,
  pose: 'held',
})

festival.add(oito.root, woble.root)

export const spectators: Performer[] = []

for (let row = 0; row < 3; row++) {
  for (let i = 0; i < 12; i++) {
    const n = row * 12 + i
    const person = add(festival, 'citizen-at-departure-' + n, {
      at: [
        (i - 5.5) * 0.84 + 0.21 * (row % 2) + 0.14 * Math.sin(n * 5),
        -1.42,
        3.8 + row * 1.22 + 0.19 * Math.cos(n * 3),
      ],
      heading: Math.PI + 0.13 * Math.sin(i),
    })
    setColour(person, { 0x59636d: [0x59616d, 0x504542, 0x625565, 0x697171, 0x4f586c][n % 5] })
    spectators.push(person)
  }
}

export const host = add(dinner, 'royal-army-guard', { at: [7.61, 0, -15.55], heading: -1.55 })

export const dinnerKacho = add(dinner, 'prince-kacho', { at: [6.65, 0, -15.4], heading: 0.04 })

export const dinnerFugetsu = add(dinner, 'prince-fugetsu', { at: [5.36, 0, -15.36], heading: 0.18 })

if (!continueAtBanquet) {
  fitShoulders(host, 0.048)
  fitShoulders(dinnerKacho, 0.058)
  fitShoulders(dinnerFugetsu, 0.046)
}

export const nasubi = royalThrone(dinner)

export const guests = diners()

dinner.add(...guests.map(({ root }) => root))

const stagedPassage = continueAtBanquet
  ? passage(dinner, { kacho: dinnerKacho, fugetsu: dinnerFugetsu }, camera)
  : undefined

const playAftermath =
  afterFarewell && stagedPassage ? aftermath(dinner, stagedPassage.cast, camera) : undefined

const playQuarters = inQuarters ? quarters(renderer, camera) : undefined

const playWorm = atWorm || crossingWorm ? worm(renderer, camera) : undefined

const playCrossing = crossingWorm ? tunnelArrival(renderer, camera) : undefined

const playArrival = crossingWorm ? kachoArrival(renderer, camera) : undefined

const playHeartbeat = hearsPulse ? heartbeatScene(renderer, camera, talksAboutNen) : undefined

const playDoorTest = testsDoor || sendsMorse ? doorTest(renderer, camera) : undefined

const playStudy = sendsMorse ? study(renderer, camera) : undefined

const playLater = laterReel(segment, renderer, camera)

let cues: Speech[] = []

let lens: { composer: EffectComposer; blur: BokehPass } | undefined

function portrait(t: number) {
  if (!lens) {
    const composer = new EffectComposer(renderer)
    const blur = new BokehPass(dinner, camera, { focus: 1.5, aperture: 0.007, maxblur: 0.008 })
    composer.addPass(new RenderPass(dinner, camera))
    composer.addPass(blur)
    composer.addPass(new OutputPass())
    lens = { composer, blur }
  }
  const listening = ease(18.14, 19.16, t)
  camera.updateMatrixWorld()
  const depth = dinnerKacho.head
    .getWorldPosition(new THREE.Vector3())
    .lerp(dinnerFugetsu.head.getWorldPosition(new THREE.Vector3()), listening)
    .applyMatrix4(camera.matrixWorldInverse)
  const uniform = lens.blur.uniforms as { focus: { value: number } }
  uniform.focus.value = -depth.z
  lens.composer.render()
}

function speechAt(index: number) {
  const mouthAt = (name: string) => {
    for (const cue of cues) {
      const mouth = cue.speaker === name ? cue.mouth[index - cue.firstFrame] : undefined
      if (mouth) return mouth
    }
  }
  return mouthAt
}

function renderEstablishedScene(index: number, elapsed: number) {
  const aftermathTime = elapsed + (inQuarters ? 20 : 0)
  const passageTime = aftermathTime + (afterFarewell ? 20 : 0)
  const t = passageTime + (continueAtBanquet ? 20 : 0)
  const shot = marks.findLastIndex(({ at }) => at <= t)
  const { at, from, to, fov, drift, tilt } = marks[shot]
  const p = ease(at, marks[shot + 1]?.at ?? 20, t)
  camera.position.set(...from).addScaledVector(new THREE.Vector3(...drift), p)
  camera.lookAt(
    new THREE.Vector3(...to).addScaledVector(new THREE.Vector3(...(tilt ?? [0, 0, 0])), p),
  )
  camera.fov = fov
  camera.updateProjectionMatrix()
  const mouthAt = speechAt(index)
  if (t < 11) toast(t)
  else serve(t, continueAtBanquet ? () => undefined : mouthAt)
  if (!continueAtBanquet && t >= 311 / 24 && t < 362 / 24) {
    const look = host.head.getWorldPosition(new THREE.Vector3())
    const hold = ease(311 / 24, 362 / 24, t)
    camera.position.copy(look).add(new THREE.Vector3(-0.88 - 0.07 * hold, 0.055, -0.55))
    camera.lookAt(look.add(new THREE.Vector3(0, -0.19, 0)))
    camera.fov = 44
    camera.updateProjectionMatrix()
  }
  stagedPassage?.play(passageTime, afterFarewell ? () => undefined : mouthAt)
  playAftermath?.(aftermathTime, mouthAt)
  if (inQuarters) {
    const lowering = ease(0.76, 2.28, elapsed)
    const breath = arc(elapsed, [0.06, 0.6, 1.13, 1.81])
    dinnerFugetsu.head.rotation.x += 0.159 * lowering
    dinnerFugetsu.rig.figure.rotation.x += 0.027 * ease(1.21, 2.68, elapsed)
    dinnerFugetsu.rig.torso.position.y += 0.012 * breath
  }
  if (t >= 16 && (!continueAtBanquet || passageTime < passageCameraStart)) portrait(t)
  else renderer.render(t < 11 ? festival : dinner, camera)
}

function render(index: number) {
  const elapsed = index / score.fps
  if (playLater) playLater(elapsed, speechAt(index))
  else if (playStudy && elapsed >= 41 / 24) playStudy(elapsed, speechAt(index))
  else if (playDoorTest && (elapsed >= 2.5 || sendsMorse))
    playDoorTest(elapsed + (sendsMorse ? 20 : 0))
  else if (playHeartbeat) playHeartbeat(elapsed + (testsDoor ? 20 : 0), speechAt(index))
  else if (playArrival && elapsed >= 12.5) playArrival(elapsed)
  else if (playCrossing && elapsed >= 0.72) playCrossing(elapsed)
  else if (playWorm) playWorm(elapsed + (crossingWorm ? 20 : 0))
  else if (playQuarters && elapsed >= 3) playQuarters(elapsed)
  else renderEstablishedScene(index, elapsed)
  image.drawImage(renderer.domElement, 0, 0)
  const border = Math.round((h - w / 2.23) / 2)
  image.fillStyle = '#09090c'
  image.fillRect(0, 0, w, border)
  image.fillRect(0, h - border, w, border)
  if (testsExit) exitTestTitle(image, elapsed, border)
  if (findsFugetsu) stationTitle(image, elapsed, border)
  decodeSignal(elapsed, border)
  if (endsEscape) withoutYouCaptions(image, elapsed, border)
  if (opensJustice) justiceCaptions(image, elapsed, border)
  if (segment === '740-760') dayTenCaption(image, elapsed, border)
  if (segment === '1072-1340') finaleCaptions(image, elapsed, border)
}

function decodeSignal(elapsed: number, border: number) {
  const line = signalTrack.find(({ show }) => elapsed >= show[0] && elapsed < show[1])
  if (!line) return
  image.save()
  image.globalAlpha = Math.min(
    ease(line.show[0], line.show[0] + 0.18, elapsed),
    1 - ease(line.show[1] - 0.18, line.show[1], elapsed),
  )
  image.font = `italic ${Math.round(h * 0.026)}px Georgia, serif`
  image.textAlign = 'center'
  image.textBaseline = 'middle'
  image.fillStyle = '#eee4d3'
  const rows = line.caption.split('\n')
  const lineHeight = h * 0.032
  rows.forEach((row, i) => {
    image.fillText(row, w / 2, border * 0.57 + (i - (rows.length - 1) / 2) * lineHeight, w * 0.93)
  })
  image.restore()
}

Object.assign(window, {
  film: {
    fps: score.fps,
    duration,
    setSpeech(speech: Speech[]) {
      cues = speech
    },
    jpeg(frame: number) {
      render(frame)
      return screen.toDataURL('image/jpeg', 0.94).split(',')[1]
    },
  },
})

if (!params.has('capture')) {
  const start = performance.now()
  function play(now: number) {
    render(Math.floor(((now - start) * score.fps) / 1000) % (duration * score.fps))
    requestAnimationFrame(play)
  }
  requestAnimationFrame(play)
}
