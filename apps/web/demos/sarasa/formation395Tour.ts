import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { camcorder, corridor, reviewRoom } from './formation395TourSet'

const fps = 24
const duration = 20
const width = Number(new URLSearchParams(location.search).get('width') ?? 1280)
const height = (width * 9) / 16
const { lerp, smoothstep } = T.MathUtils
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.22

const picture = document.createElement('canvas')
picture.width = width
picture.height = height
picture.style.cssText = 'display:block;width:100%;height:auto;max-height:100vh;object-fit:contain'
document.body.append(picture)
const screen = picture.getContext('2d')!
const tape = document.createElement('canvas')
tape.width = 768
tape.height = 432
const tapeImage = tape.getContext('2d')!

function tourHuman(id: string, scene: T.Scene) {
  const seen: HumanLook = {
    id,
    kind: 'avatar',
    spaceId: 'tier-3-residential-room-3101',
    tierId: 'tier-3-b',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xc3a684,
    stage: 0,
    hidden: false,
    human: { identity: id, role: 'witness', pose: 'idle', aura: 'none' },
  }
  const profile = humanProfile(seen)
  const model = buildHumanFigure({
    THREE: T,
    glow: (colour, opacity) =>
      new T.MeshBasicMaterial({ color: colour, opacity, transparent: opacity < 1 }),
    seen,
    profile,
  })
  const rig = humanAnimationRig(model.turns)!
  const mouth = rig.head.getObjectByName('face-mouth') as T.Mesh | undefined
  scene.add(model.root)
  return {
    ...model,
    rig,
    face: createExpressionFace({ THREE: T, head: rig.head, mouth, skin: profile.skin }),
  }
}

const room = reviewRoom()
const passage = corridor()
const hinrigh = tourHuman('hinrigh-biganduffno', room)
const walker = tourHuman('heilly-corridor-passerby', passage.scene)
const camera = new T.PerspectiveCamera(32, width / height, 0.015, 36)
const fixedFeed = new T.PerspectiveCamera(51, width / height, 0.03, 30)
fixedFeed.position.set(1.11, 2.2, 4.12)
fixedFeed.lookAt(0.39, 1.16, -3.48)
const device = camcorder(tape)
room.add(device.prop)
hinrigh.root.rotation.y = 0.31
let speech: number[] = []

function performer(seconds: number, jaw: number) {
  const study = smoothstep(seconds, 3.24, 5.2)
  const blink = Math.max(0, 1 - Math.abs(seconds - 3.53) / 0.15)
  hinrigh.animate(seconds, 'idle', {
    motion(rig) {
      rig.head.rotation.x += 0.13 * study
      rig.head.rotation.y += lerp(-0.15, 0.16, study)
      rig.head.rotation.z += 0.025 * Math.sin(seconds * 1.1)
    },
  })
  drawExpressionFace(
    hinrigh.face,
    {
      ...EXPRESSION_REST,
      eye: 0.91 - 0.83 * blink,
      brow: 0.21 + 0.07 * study,
      gaze: lerp(-0.21, 0.31, study),
      gazeY: -0.62 * study,
      jaw,
      mouthWidth: -0.08 + 0.16 * jaw,
    },
    seconds,
  )
}

function corridorAction(seconds: number) {
  const local = seconds - 8
  const returning = local >= 6
  const turn = smoothstep(local, 2.5, 3.44)
  const crossing = smoothstep(local, 3.05, 5.02)
  const approach = T.MathUtils.clamp((local - 6.42) / 5.4, 0, 1)
  walker.root.visible = returning || local < 5.23
  walker.root.position.set(
    returning ? -0.4 : lerp(0.28, 2.16, crossing),
    0,
    returning
      ? lerp(-8.8, 3.42, approach)
      : lerp(2.5, -1.61, T.MathUtils.clamp(local / 3.35, 0, 1)),
  )
  walker.root.rotation.y = returning ? 0.04 : lerp(Math.PI, Math.PI / 2, turn)
  walker.animate(seconds, 'walk', {
    strideClock: local * (returning ? 1.4 : 1.0),
    motion(rig) {
      rig.head.rotation.y += returning ? 0.12 * Math.sin(local * 1.35) : -0.18 * turn
    },
  })
  passage.swing.rotation.y =
    1.54 * smoothstep(local, 3.02, 3.78) * (1 - smoothstep(local, 5.04, 5.8))
}

function tapeOverlay(seconds: number) {
  const w = tape.width
  const h = tape.height
  tapeImage.filter = 'saturate(.6) contrast(1.14) brightness(1.13)'
  tapeImage.drawImage(renderer.domElement, 0, 0, w, h)
  tapeImage.filter = 'none'
  tapeImage.fillStyle = 'rgba(177,223,221,.037)'
  tapeImage.fillRect(0, 0, w, h)
  tapeImage.fillStyle = 'rgba(7,18,24,.11)'
  for (let y = 0; y < h; y += 4) tapeImage.fillRect(0, y, w, 1)
  tapeImage.fillStyle = '#d1e8e4'
  tapeImage.shadowColor = '#101518'
  tapeImage.shadowBlur = 3
  tapeImage.font = '17px monospace'
  tapeImage.fillText('▶ PLAY', 29, 34)
  tapeImage.textAlign = 'right'
  const firstTake = seconds < 14
  const elapsed = Math.floor(Math.max(0, seconds - (firstTake ? 8 : 14)))
  tapeImage.fillText(
    `${firstTake ? '12:41' : '15:27'}:${String(elapsed).padStart(2, '0')}`,
    w - 29,
    34,
  )
  tapeImage.textAlign = 'left'
  tapeImage.shadowBlur = 0
  if (seconds >= 14 && seconds < 14.13) {
    tapeImage.drawImage(tape, 0, 114, w, 26, 13, 114, w, 26)
    tapeImage.drawImage(tape, 0, 304, w, 7, -18, 304, w, 7)
  }
}

function reviewCamera(seconds: number) {
  if (seconds < 5.15) {
    const move = smoothstep(seconds, 0, 5.15)
    camera.fov = 29
    camera.position.set(lerp(0.46, 0.35, move), lerp(1.62, 1.6, move), lerp(0.95, 0.84, move))
    camera.lookAt(0.017, lerp(1.613, 1.559, move), 0.028)
  } else {
    const move = smoothstep(seconds, 5.15, 8)
    camera.fov = lerp(39, 25, move)
    camera.position.set(lerp(0.72, 0.395, move), lerp(1.67, 1.325, move), lerp(-0.14, 0.22, move))
    camera.lookAt(0.379, 1.321, 0.59)
  }
  camera.updateProjectionMatrix()
}

function finishImage(seconds: number) {
  const vignette = screen.createRadialGradient(
    width * 0.5,
    height * 0.5,
    height * 0.32,
    width * 0.5,
    height * 0.5,
    width * 0.56,
  )
  vignette.addColorStop(0, 'transparent')
  vignette.addColorStop(1, seconds >= 8 ? 'rgba(0,10,14,.32)' : 'rgba(2,8,14,.55)')
  screen.fillStyle = vignette
  screen.fillRect(0, 0, width, height)
}

function render(frame: number) {
  const seconds = frame / fps
  if (seconds >= 5.15) {
    corridorAction(Math.max(seconds, 8))
    renderer.render(passage.scene, fixedFeed)
    tapeOverlay(seconds)
    device.map.needsUpdate = true
  }
  if (seconds < 8) {
    performer(seconds, speech[frame] ?? 0)
    reviewCamera(seconds)
    renderer.render(room, camera)
    screen.drawImage(renderer.domElement, 0, 0)
  } else {
    screen.drawImage(tape, 0, 0, width, height)
  }
  finishImage(seconds)
}

Object.assign(window, {
  tour395: {
    fps,
    duration,
    mouth(values: number[]) {
      speech = values
    },
    jpeg(frame: number) {
      render(frame)
      return picture.toDataURL('image/jpeg', 0.94).split(',')[1]
    },
  },
})

if (new URLSearchParams(location.search).has('capture')) {
  render(0)
} else {
  const start = performance.now()
  function play(now: number) {
    render(Math.floor(((now - start) * fps) / 1000) % (fps * duration))
    requestAnimationFrame(play)
  }
  requestAnimationFrame(play)
}
