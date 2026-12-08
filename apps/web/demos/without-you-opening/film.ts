import { royalThrone } from './royalThrone'
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
import { face, performer, rising, ease, fitShoulders, type Mouth, type Performer } from './cast'
import { greet, linkedHands, type Wave } from './greeting'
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
import { dayTenCaption, finaleCaptions, justiceCaptions, withoutYouCaptions } from './withoutYouCaptions'

type Point = [number, number, number]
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
  ['two-kachos', twoKachosDuration], ['empty-door', emptyDoorDuration], ['steel-sound', steelSoundDuration],
  ['two-horizons', twoHorizonsDuration], ['future-reflection', futureReflectionDuration], ['rolling-stairs', rollingStairsDuration],
  ['keeney-two-times', keeneyTwoTimesDuration], ['1072-1340', finaleDuration], ['920-1072', endingDuration],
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
const signalTrack = segment === '600-620' ? codeRevealScore.signals :
  plansBanquet ? banquetPlanScore.signals : sendsMorse ? studyScore.signals : []
const testsExit = segment === '220-240'
const talksAboutNen = segment === '140-160' || testsDoor
const hearsPulse = segment === '120-140' || talksAboutNen
const afterFarewell = segment === '40-60' || inQuarters
const continueAtBanquet = segment === '20-40' || afterFarewell
const w = Number(params.get('width') ?? 1920)
const h = Math.round((w * 9) / 32) * 2
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  stencil: atWorm || crossingWorm || segment === '620-640' || segment === '640-660' || segment === '660-680' || endsEscape || opensJustice || endsFilm,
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

function add(scene: THREE.Scene, id: string, at: Point, heading = 0) {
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

const kacho = sister(festival, 'kacho', [0.344, 0, 0.07])
const fugetsu = sister(festival, 'fugetsu', [-0.339, 0, 0.06])
// Chapter 358 stages Beyond with the fourteen heirs. Nasubi's address is on the main stage.
const procession: { id: string; at: Point; turn?: number; wave?: Wave }[] = [
  { id: 'prince-tserriednich', at: [-5.78, 0, -0.19], turn: 0.18 },
  {
    id: 'prince-benjamin',
    at: [-4.65, 0, 0.34],
    wave: { hand: 0, phase: 1.49, size: 0.38, lift: 0.2, hold: true },
  },
  {
    id: 'prince-tubeppa',
    at: [-3.69, 0, -0.52],
    wave: { hand: 0, phase: 0.74, size: 0.41, hold: true },
  },
  { id: 'prince-halkenburg', at: [-2.74, 0, -0.61], wave: { hand: 1, phase: -0.32, size: 0.7 } },
  {
    id: 'prince-momoze',
    at: [-3.3, 0, 0.02],
    wave: { hand: 0, phase: 2.8, size: 0.65, lift: -0.12 },
  },
  {
    id: 'prince-marayam',
    at: [-2.53, 0, 0.43],
    turn: 0.13,
    wave: { hand: 0, phase: 0.97, size: 0.7, lift: -0.14 },
  },
  { id: 'prince-zhanglei', at: [-1.62, 0, 0.13], turn: 0.06 },
  {
    id: 'beyond-netero',
    at: [1.64, 0, 0.29],
    wave: { hand: 1, phase: 0.59, size: 0.57, lift: 0.23, hold: true },
  },
  { id: 'prince-camilla', at: [3.06, 0, 0.13], turn: -0.15 },
  {
    id: 'prince-salesale',
    at: [4.13, 0, -0.47],
    turn: -0.05,
    wave: { hand: 1, phase: 0.2, size: 0.76 },
  },
  {
    id: 'prince-tyson',
    at: [4.27, 0, 0.39],
    wave: { hand: 1, phase: 1.18, size: 1.05, lift: -0.1 },
  },
  { id: 'prince-luzurus', at: [5.43, 0, -0.02], turn: -0.18 },
]
const royal = procession.map(({ id, at, turn, wave }) => ({
  actor: add(festival, id, at, turn),
  wave,
}))
const oito = performer({
  id: 'queen-oito',
  position: [2.22, 0, -0.69],
  heading: -0.08,
  gesture: 'cradle',
})
const woble = performer({
  id: 'prince-woble',
  position: [2.3, 1.23, -0.4],
  heading: -0.08,
  pose: 'held',
})
festival.add(oito.root, woble.root)

const spectators: Performer[] = []
for (let row = 0; row < 3; row++) {
  for (let i = 0; i < 12; i++) {
    const n = row * 12 + i
    const person = add(
      festival,
      'citizen-at-departure-' + n,
      [
        (i - 5.5) * 0.84 + 0.21 * (row % 2) + 0.14 * Math.sin(n * 5),
        -1.42,
        3.8 + row * 1.22 + 0.19 * Math.cos(n * 3),
      ],
      Math.PI + 0.13 * Math.sin(i),
    )
    setColour(person, { 0x59636d: [0x59616d, 0x504542, 0x625565, 0x697171, 0x4f586c][n % 5] })
    spectators.push(person)
  }
}

const host = add(dinner, 'royal-army-guard', [7.61, 0, -15.55], -1.55)
const dinnerKacho = add(dinner, 'prince-kacho', [6.65, 0, -15.4], 0.04)
const dinnerFugetsu = add(dinner, 'prince-fugetsu', [5.36, 0, -15.36], 0.18)
if (!continueAtBanquet) {
  fitShoulders(host, .048)
  fitShoulders(dinnerKacho, .058)
  fitShoulders(dinnerFugetsu, .046)
}
const nasubi = royalThrone(dinner)
const guests = diners()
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

function toast(t: number) {
  const glance = ease(4.25, 5.11, t) * (1 - ease(6.12, 6.92, t))
  const answer = ease(4.71, 5.51, t) * (1 - ease(6.07, 6.72, t))
  kacho.update(t)
  fugetsu.update(t + 0.53)
  kacho.root.rotation.y = -0.07 - 0.055 * answer
  fugetsu.root.rotation.y = 0.055 + 0.075 * glance
  kacho.rig.figure.rotation.z += 0.025 * answer - 0.018 * Math.sin(t * 1.86)
  fugetsu.rig.figure.rotation.z -= 0.03 * glance + 0.014 * Math.sin(t * 1.49)
  kacho.head.rotation.y -= answer * 0.28
  fugetsu.head.rotation.y += glance * 0.32
  kacho.head.rotation.x += answer * 0.072
  fugetsu.head.rotation.z -= glance * 0.061
  face(kacho, { t, smile: 0.41 + answer * 0.28, look: -0.65 * answer })
  face(fugetsu, { t: t + 0.72, smile: 0.26 + glance * 0.33, look: 0.68 * glance })
  linkedHands(t, { kacho, fugetsu })
  greet(kacho, t, { hand: 1, phase: 0.62, size: 0.91, lift: 0.035 })
  greet(fugetsu, t, { hand: 0, phase: -0.26, size: 0.55, lift: -0.08, glance: true })
  oito.update(t)
  woble.update(t)
  royal.forEach(({ actor, wave }, i) => {
    actor.update(t + i * 0.32)
    if (wave) greet(actor, t, wave)
  })
  spectators.forEach((actor, i) => {
    actor.update(t + i * 0.71)
    const arm = actor.rig.arms[i % 2]
    arm.rotation.x -= 0.32 + 0.19 * Math.sin(t * 2.4 + i)
  })
}

function serve(t: number, speechAt: (speaker: string) => Mouth | undefined) {
  for (const person of [host, dinnerKacho, dinnerFugetsu]) person.update(t)
  host.root.position.set(7.61 + 0.57 * (1 - ease(11.1, 12.71, t)), 0, -15.55)
  if (continueAtBanquet) {
    const yieldPath = ease(20.83, 22.32, t)
    host.root.position.z -= 1.26 * yieldPath
    host.rig.figure.rotation.z += 0.08 * Math.sin(Math.PI * yieldPath)
  }
  dinnerKacho.root.rotation.y = THREE.MathUtils.lerp(0.15, 1.19, ease(12.39, 15.92, t))
  dinnerFugetsu.root.rotation.y = THREE.MathUtils.lerp(0.15, 1.02, ease(13.06, 17.11, t))
  rising(dinnerKacho, t, [11.75, 13.03])
  rising(dinnerFugetsu, t, [12.31, 13.71])
  dinnerKacho.root.position.set(6.65, 0, -15.4)
  dinnerFugetsu.root.position.set(5.36 + 0.32 * ease(13.09, 15.36, t), 0, -15.36)
  dinnerFugetsu.head.rotation.y += 0.13 * ease(16.29, 18.79, t)
  const stop = ease(12.72, 13.41, t) * (1 - ease(14.69, 15.41, t))
  host.rig.arms[1].rotation.x -= 0.24 * stop
  host.rig.arms[1].rotation.z -= 0.13 * stop
  humanJointSlots(host.rig).elbows[1].rotation.x -= 0.68 * stop
  const permission = ease(16.32, 17.24, t) * (1 - ease(17.91, 18.56, t))
  dinnerKacho.head.rotation.x -= 0.052 * permission
  dinnerKacho.rig.figure.rotation.z += 0.016 * permission
  dinnerFugetsu.rig.figure.rotation.z -= 0.017 * ease(17.83, 19.31, t)
  face(host, { t, mouth: speechAt('attendant'), look: -0.32 })
  face(dinnerKacho, {
    t,
    smile: 0.34 + 0.23 * ease(16.12, 16.69, t),
    mouth: speechAt('kacho'),
    look: 0.32,
  })
  face(dinnerFugetsu, { t: t + 0.34, look: 0.15 + ease(18.6, 19.2, t) * 0.62, smile: 0.07 })
  nasubi.update(t)
  guests.forEach((guest, i) => {
    const clock = t + i * 0.53
    guest.update(clock)
    guest.rig.head.rotation.y += Math.sin(clock * 0.92) * 0.12
    guest.rig.arms[i % 2].rotation.x += 0.17 * Math.sin(clock * 1.64)
  })
}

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
    camera.position.copy(look).add(new THREE.Vector3(-.88 - .07 * hold, .055, -.55))
    camera.lookAt(look.add(new THREE.Vector3(0, -.19, 0)))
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
