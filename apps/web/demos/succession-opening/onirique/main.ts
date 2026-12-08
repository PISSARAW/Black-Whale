import * as T from 'three'
import { type Stage, vec } from '../stage'
import { oitoBranch, oitoVigil } from './ritual'
import { chalkLesson } from './majority'
import { coffinCircle, momoze } from './momoze'
import { camillaMirror } from './visions'
import { arrowFluteSeam, halkenburgArrow, melodyWave } from './arrowConcert'
import { benjaminLockdown } from './closing'
import { casinoPremonition } from './duel'
import { twoHorizons } from './twoHorizons'
import { restoredCuts } from './restored'
import { climaxCut, crownCut, endingCuts } from './ending'
import { drawChain, drawGum, drawSilkHandoff, type MusicFrame } from './trioLines'
import { accentRingClose, drawTitle, earlyRingClose, endFrame } from './titleCard'
import { drawPlate, platesReady } from './archivalPlates'
import { morenaCardsReady } from './morenaCards'
import { followContinuity } from './continuity'
import { pictureWidth as width, pictureHeight as height } from './pictureSize'

const renderWidth = 1920
const renderHeight = 720
const opening = 336
const options = new URLSearchParams(location.search)
const ringClose = options.has('late-ring') ? accentRingClose : earlyRingClose
const timeline = [
  [opening, momoze],
  [431, coffinCircle],
  [528, chalkLesson],
  [624, oitoBranch],
  [720, camillaMirror],
  [828, halkenburgArrow],
  [936, melodyWave],
  ...restoredCuts,
  [1645, twoHorizons],
  [1710, benjaminLockdown],
  [1836, casinoPremonition],
  ...endingCuts,
] as const
const frames = [...timeline.map(([frame]) => frame - opening), endFrame - opening]
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setSize(renderWidth, renderHeight)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.03
renderer.localClippingEnabled = true
const camera = new T.PerspectiveCamera(36, width / height, 0.024, 470)
const output = document.createElement('canvas')
output.width = renderWidth
output.height = renderHeight
output.style.cssText = 'width:100%;height:auto;max-height:100vh;object-fit:contain'
document.body.append(output)
const frameOutput = output.getContext('2d', { alpha: false })!
const graphics = new OffscreenCanvas(renderWidth, renderHeight)
const context = graphics.getContext('2d')! as unknown as CanvasRenderingContext2D
context.scale(renderWidth / width, renderHeight / height)
const stages = new Map<number, Stage>()
let vigil: Stage | undefined
let musicMotion: MusicFrame[] = []
const shade = context.createRadialGradient(
  width * 0.51,
  height * 0.45,
  height * 0.2,
  width * 0.51,
  height * 0.44,
  width * 0.58,
)
shade.addColorStop(0, 'rgba(9,8,16,0)')
shade.addColorStop(1, 'rgba(7,12,24,.42)')

function stageAt(index: number) {
  let scene = stages.get(index)
  if (!scene) {
    const build = timeline[index][1]
    if (!build) throw new Error('Expected a 3D shot')
    scene = build()
    stages.set(index, scene)
  }
  return scene
}

function develop(frame: number) {
  // A single wavefront carries the flute's attack onto the refectory floor.
  if (frame >= 1025 && frame < 1061) {
    const p = (frame - 1025) / 36
    const light = 0.83 * Math.sin(Math.PI * p) ** 0.68
    const change = T.MathUtils.smoothstep(frame, 1029, 1035)
    const rgb = [238, 178, 109].map((c, i) =>
      Math.round(T.MathUtils.lerp(c, [175, 186, 168][i], change)),
    )
    context.save()
    context.strokeStyle = `rgba(${rgb.join(',')},${light})`
    context.shadowColor = context.strokeStyle
    context.shadowBlur = 7 * light
    context.lineWidth = 2.45
    context.beginPath()
    context.ellipse(
      width * (0.61 + 0.15 * p),
      height * (0.68 + 0.16 * p),
      219 + 138 * p,
      24 + 22 * p,
      0,
      0.04,
      Math.PI - 0.04,
    )
    context.stroke()
    context.restore()
  }
  if (frame >= crownCut - 6 && frame < crownCut + 14) {
    const enter = T.MathUtils.smoothstep(frame, crownCut - 6, crownCut + 2)
    const leave = T.MathUtils.smoothstep(frame, crownCut + 3, crownCut + 14)
    const glow = context.createLinearGradient(width * 0.39, 0, width * 0.66, 0)
    glow.addColorStop(0, 'transparent')
    glow.addColorStop(0.5, `rgba(165,207,232,${0.14 * enter * (1 - leave)})`)
    glow.addColorStop(1, 'transparent')
    context.fillStyle = glow
    context.fillRect(0, 0, width, height)
  }
  if (frame >= crownCut && frame < crownCut + 11) {
    const p = (frame - crownCut) / 11
    context.fillStyle = `rgba(49,87,120,${0.25 * Math.sin(p * Math.PI)})`
    context.fillRect(0, 0, width, height)
  }
  followContinuity(context, frame, crownCut)
  arrowFluteSeam(context, frame)
  drawTitle(context, frame, ringClose)
}

function picture(index: number, time: number, progress: number) {
  const [cut, build] = timeline[index]
  const localFrame = Math.round(time * 24)
  if (!build) {
    drawPlate(frameOutput, localFrame)
    return
  }
  context.clearRect(0, 0, width, height)
  const frame = cut + localFrame
  const recallsCradle = options.has('berceau') && frame >= crownCut && frame < crownCut + 18
  const stage = recallsCradle ? (vigil ??= oitoVigil()) : stageAt(index)
  stage.update(recallsCradle ? (frame - crownCut) / 24 : time, musicMotion[frame])
  camera.up.copy(vec(stage.up ?? [0, 1, 0]))
  const mark = stage.track?.(recallsCradle ? (frame - crownCut) / 17 : progress)
  if (mark) {
    camera.position.copy(mark.at)
    if (mark.up) camera.up.copy(mark.up)
    camera.lookAt(mark.aim)
  } else {
    camera.position.copy(vec(stage.camera))
    if (stage.move) camera.position.addScaledVector(vec(stage.move), progress)
    camera.lookAt(vec(stage.target))
  }
  camera.fov = stage.lens
  camera.updateProjectionMatrix()
  renderer.render(stage.scene, camera)
  frameOutput.drawImage(renderer.domElement, 0, 0)
  if (stage.overlay) {
    renderer.render(stage.overlay.scene, camera)
    frameOutput.save()
    frameOutput.globalAlpha = stage.overlay.opacity()
    frameOutput.drawImage(renderer.domElement, 0, 0)
    frameOutput.restore()
  }
  context.fillStyle = shade
  context.fillRect(0, 0, width, height)
  if (stage.hand && (cut === 1978 || cut === 2215)) {
    drawChain(context, stage.hand, { camera, progress })
  }
  if (cut === 2328 || cut === climaxCut)
    drawSilkHandoff(context, frame, { cut: climaxCut, hand: stage.hand, camera })
  if (cut === 2011) drawGum(context, time, { progress, music: musicMotion[frame] })
  develop(frame)
  frameOutput.drawImage(graphics, 0, 0)
}

await Promise.all([platesReady, morenaCardsReady])

Object.assign(window, {
  successionOpening: {
    frames,
    musicStartFrame: opening,
    setMusicMotion(samples: MusicFrame[]) {
      musicMotion = samples
    },
    png(index: number, time: number, progress: number) {
      picture(index, time, progress)
      return output.toDataURL('image/png').split(',')[1]
    },
    jpeg(index: number, time: number, progress: number) {
      picture(index, time, progress)
      return output.toDataURL('image/jpeg', 0.92).split(',')[1]
    },
  },
})
