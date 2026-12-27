import { seaCels } from './seaCels'
import * as T from 'three'
import {
  burials,
  casino,
  chrolloAboard,
  lifeboat,
  lowerDeck,
  podHands,
  refectoryWide,
} from './shipShots'
import { treasures } from './finale'
import { vec, type Stage } from './stage'
import { banquet, checkpoint, cinema, exterior, urn } from './openingShots'
import { closeChrollo, closeHisoka, closeKurapika, threadHeight } from './trioCloseups'
import { morphRims, transitionAt } from './openingTransitions'
import { chamberDoor, chamberTeam, emperorEye } from './suiteOpening'
import { scarletCollection } from './scarletCollection'
import { princes } from './courtMontage'
import {
  halkenburgCasket,
  morenaFaces,
  morenaSeconds,
  skullCards,
  skullSeconds,
} from './symbolicSuccession'
import { hisokaTable, puppetRings, texturePeel } from './symbolicHisoka'
import { adolescentChrollo, founding, kurtaMemory, meteorPerformance } from './childhoodMontage'

const width = 1280
const height = 480
const renderScale = 1.5
const at = (seconds: number) => Math.round(seconds * 24)
const skullCut = at(46)
const morenaCut = skullCut + at(skullSeconds)
const courtCut = morenaCut + at(morenaSeconds)
const halkenburgCut = at(54)
const firstKurapika = at(57.125)
const firstHisoka = at(60)
const firstChrollo = at(62.5)
const memoryCut = at(65.125)
const adultKurapika = at(71.25)
const hisokaPuppetsCut = at(75.5)
const hisokaPeelCut = at(79.25)
const hisokaTableCut = at(81.625)
const adultChrollo = at(84.375)
const burialCut = at(87.5)
const titleCut = at(89 + 16 / 24)
const endCut = at(91.5)
const frames = [
  0,
  120,
  240,
  336,
  432,
  528,
  624,
  689,
  720,
  798,
  816,
  851,
  888,
  912,
  984,
  1056,
  skullCut,
  morenaCut,
  courtCut,
  halkenburgCut,
  firstKurapika,
  firstHisoka,
  firstChrollo,
  memoryCut,
  adultKurapika,
  hisokaPuppetsCut,
  hisokaPeelCut,
  hisokaTableCut,
  adultChrollo,
  burialCut,
  titleCut,
  endCut,
]
const shots = [
  exterior,
  urn,
  banquet,
  checkpoint,
  cinema,
  lowerDeck,
  chrolloAboard,
  refectoryWide,
  lifeboat,
  podHands,
  chamberDoor,
  chamberTeam,
  emperorEye,
  scarletCollection,
  casino,
  treasures,
  skullCards,
  morenaFaces,
  princes,
  halkenburgCasket,
  closeKurapika,
  closeHisoka,
  closeChrollo,
  null,
  () => closeKurapika(true),
  puppetRings,
  texturePeel,
  hisokaTable,
  () => closeChrollo(true),
  burials,
]

const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width * renderScale, height * renderScale)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
renderer.localClippingEnabled = true
const camera = new T.PerspectiveCamera(36, width / height, 0.024, 470)
const output = document.createElement('canvas')
output.width = width * renderScale
output.height = height * renderScale
output.style.cssText = 'width:100%;height:auto;max-height:100vh;object-fit:contain'
document.body.append(output)
const ctx = output.getContext('2d', { alpha: false })!
const plates = [
  new OffscreenCanvas(output.width, output.height),
  new OffscreenCanvas(output.width, output.height),
] as const
const plateContexts = plates.map((plate) => plate.getContext('2d', { alpha: false })!)
for (const context of [ctx, ...plateContexts]) context.scale(renderScale, renderScale)

const vignette = ctx.createRadialGradient(
  width * 0.51,
  height * 0.45,
  height * 0.17,
  width * 0.51,
  height * 0.48,
  width * 0.56,
)
vignette.addColorStop(0, 'rgba(4,4,10,0)')
vignette.addColorStop(1, 'rgba(4,4,10,.65)')

const scenes = new Map<number, Stage>()
const inkRow = height * threadHeight

function chain(hand: T.Object3D | undefined, progress?: number) {
  ctx.save()
  ctx.lineWidth = 2.8
  const point = hand?.getWorldPosition(new T.Vector3()).project(camera)
  const chainStart = point ? ((point.x + 1) * width) / 2 : width * 0.58
  const handRow = point ? ((1 - point.y) * height) / 2 : inkRow
  const peak = progress === undefined ? -1000 : chainStart + (width - chainStart) * progress
  for (let x = chainStart; x <= width + 12; x += 18) {
    const gleam = Math.abs(x - peak) < 52
    ctx.strokeStyle = gleam ? '#d9cbd8' : Math.round(x / 18) % 2 ? '#9ea7b0' : '#6e7885'
    ctx.beginPath()
    const alignment = T.MathUtils.smoothstep(x, chainStart, Math.min(width, chainStart + 220))
    const row = T.MathUtils.lerp(handRow, inkRow, alignment)
    ctx.ellipse(x, row, 13, Math.round(x / 18) % 2 ? 5.3 : 2.7, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

interface MusicFrame {
  pressure: number
  ringing: number
}
let musicMotion: MusicFrame[] = []

function gum(time: number, options: { frame: number; progress?: number }) {
  const { frame, progress } = options
  const { pressure, ringing } = musicMotion[frame] ?? { pressure: 0, ringing: 0 }
  ctx.save()
  ctx.shadowBlur = 8 + 5 * ringing
  ctx.shadowColor = '#e44ca7'
  ctx.strokeStyle = '#e894c5'
  ctx.lineWidth = 1.75
  if (progress !== undefined) {
    const head = T.MathUtils.smoothstep(progress, 0, 0.92)
    const glow = ctx.createLinearGradient(0, inkRow, width, inkRow)
    glow.addColorStop(0, '#d783b5')
    glow.addColorStop(Math.max(0, head - 0.17), '#dc99c2')
    glow.addColorStop(head, '#ffd2ec')
    glow.addColorStop(Math.min(1, head + 0.16), '#cb84ae')
    glow.addColorStop(1, '#e28cbe')
    ctx.strokeStyle = glow
  }
  ctx.beginPath()
  ctx.moveTo(0, inkRow)
  const tension = progress === undefined ? 0 : 7 * Math.sin(progress * Math.PI) ** 2
  for (let x = 6; x <= width + 6; x += 6) {
    const span = Math.min(1, x / width)
    const wave = Math.sin(x * 0.025 - time * 11) * (1.4 + 4.7 * pressure)
    const ripple = Math.sin(x * 0.079 - time * 44.8) * (1.2 + 15.6 * ringing)
    const harmonics = Math.sin(x * 0.132 + time * 23.9) * (2.4 * ringing)
    ctx.lineTo(x, inkRow + (wave + ripple + harmonics + tension) * Math.sin(Math.PI * span))
  }
  ctx.stroke()
  ctx.restore()
}

function typography() {
  ctx.fillStyle = '#030305'
  ctx.fillRect(0, 0, width, height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '43px Georgia, serif'
  ctx.fillStyle = '#ecdfc8'
  ctx.fillText('B L A C K   W H A L E', width / 2, height / 2)
}

function sceneAt(index: number) {
  const cached = scenes.get(index)
  if (cached) return cached
  const build = shots[index]
  if (!build) throw new Error(`No 3D stage at cut ${frames[index]}`)
  const made = build()
  scenes.set(index, made)
  return made
}

function positionCamera(scene: Stage, progress: number) {
  camera.up.copy(vec(scene.up ?? [0, 1, 0]))
  const tracked = scene.track?.(progress)
  if (tracked) {
    camera.position.copy(tracked.at)
    if (tracked.up) camera.up.copy(tracked.up)
    camera.lookAt(tracked.aim)
  } else {
    camera.position.copy(vec(scene.camera))
    if (scene.move) camera.position.addScaledVector(vec(scene.move), progress)
    camera.lookAt(vec(scene.target))
  }
  camera.fov = scene.lens
  camera.updateProjectionMatrix()
}

function picture(
  scene: Stage,
  timing: { time: number; progress: number },
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
) {
  scene.update(timing.time)
  positionCamera(scene, timing.progress)
  renderer.render(scene.scene, camera)
  context.drawImage(renderer.domElement, 0, 0, width, height)
  context.fillStyle = vignette
  context.fillRect(0, 0, width, height)
}

function transitionFrame(frame: number) {
  const transition = transitionAt(frame)
  if (!transition) return false
  const contours = [transition.outgoing, transition.incoming].map((shot, plate) => {
    const duration = frames[shot + 1] - frames[shot]
    const local = T.MathUtils.clamp(frame - frames[shot], 0, duration - 1)
    const scene = sceneAt(shot)
    scene.rimVisible?.(false)
    try {
      picture(scene, { time: local / 24, progress: local / (duration - 1) }, plateContexts[plate])
    } finally {
      scene.rimVisible?.(true)
    }
    return scene.contour!().map((point) => {
      const projection = point.project(camera)
      return [(width * (projection.x + 1)) / 2, (height * (1 - projection.y)) / 2] as const
    })
  })
  morphRims(ctx, plates, { contours: [contours[0], contours[1]], frame, width, height })
  return true
}

const childhoodStages = [kurtaMemory, meteorPerformance, adolescentChrollo, founding]
const memories = new Map<number, Stage>()

function memoryStage(index: number) {
  let scene = memories.get(index)
  if (!scene) {
    scene = childhoodStages[index]()
    memories.set(index, scene)
  }
  return scene
}

function memoryPanel(index: number, timing: { time: number; progress: number }, side: 0 | 1) {
  picture(memoryStage(index), timing, plateContexts[side])
  ctx.drawImage(
    plates[side],
    output.width / 4,
    0,
    output.width / 2,
    output.height,
    (side * width) / 2,
    0,
    width / 2,
    height,
  )
}

function childhoodFrame(time: number, progress: number) {
  const formation = (adultKurapika - memoryCut - 24) / 24
  if (time >= formation) {
    const local = time - formation
    picture(memoryStage(3), { time: local, progress: (local * 24) / 23 }, ctx)
    return
  }
  const adolescent = formation - 1.125
  const older = time >= adolescent
  memoryPanel(0, { time, progress }, 0)
  memoryPanel(older ? 2 : 1, { time: older ? time - adolescent : time, progress }, 1)
  ctx.fillStyle = '#0a090c'
  ctx.fillRect(width / 2 - 1, 0, 2, height)
}

function render(index: number, time: number, progress: number) {
  if (index === shots.length) {
    typography()
    return
  }
  const frame = frames[index] + Math.round(time * 24)
  if (transitionFrame(frame)) return
  const cut = frames[index]
  if (cut === memoryCut) {
    childhoodFrame(time, progress)
    return
  }
  const scene = sceneAt(index)
  picture(scene, { time, progress }, ctx)
  if (index === 0 && new URLSearchParams(location.search).has('anime')) seaCels(ctx, frame)
  if (cut === firstKurapika || cut === adultKurapika) chain(scene.hand, progress)
  if (cut === firstHisoka) gum(time, { frame, progress })
  if (cut === hisokaPuppetsCut || cut === hisokaTableCut) {
    ctx.save()
    ctx.globalAlpha =
      cut === hisokaPuppetsCut
        ? 1 - T.MathUtils.smoothstep(progress, 0.02, 0.32)
        : T.MathUtils.smoothstep(progress, 0.6, 0.96)
    gum(time, { frame, progress })
    ctx.restore()
  }
}

Object.assign(window, {
  successionOpening: {
    frames,
    setMusicMotion(samples: MusicFrame[]) {
      musicMotion = samples
    },
    png(index: number, time: number, progress: number) {
      render(index, time, progress)
      return output.toDataURL('image/png').split(',')[1]
    },
    jpeg(index: number, time: number, progress: number) {
      render(index, time, progress)
      return output.toDataURL('image/jpeg', 0.91).split(',')[1]
    },
  },
})
