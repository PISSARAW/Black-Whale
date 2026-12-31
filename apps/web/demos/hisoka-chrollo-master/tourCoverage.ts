import * as T from 'three'
import {
  chamber,
  corridor,
  counter,
  district,
  elevator,
  locker,
  stage,
  type Build,
} from './tourArchitecture'
import { booth, footsteps, gallery, galleryTicket, structure, visitor } from './tourGallery'
import { tourDetail } from './tourDetails'
import {
  arenaWitnesses,
  hallBroadcast,
  hallwayWitnesses,
  homeBroadcast,
  makeBroadcast,
  ringGallery,
  streetBroadcast,
  type BroadcastFrame,
} from './tourBroadcast'
import { arenaCameos, arenaEvacuation, hallCameos, islandCameos, zushiGyo } from './tourCameos'
import { dogmanStreet, troupeMonitor, wangArchive } from './tourRemoteCast'
import { remoteWitness, spectatorRooms } from './tourWitnessRooms'
import { makeGyoPlate } from './tourGyo'
import { performanceCaption, setPerformance } from './tourPerformance'
import type { Point } from '../../src/lib/scenery/arena/types'

type View = [string, Point, Point, number, Point?]
const ambienceViews: Record<number, View> = {
  4: ['ticket', [0.36, 1.12, -0.9], [0.0, 0.43, -0.17], 32, [-0.11, -0.07, 0.08]],
  25: ['arenaWitnesses', [1.32, 5.25, -9.6], [0.46, 4.9, -12.59], 41, [-0.34, 0.04, -0.1]],
  44: ['hallwayWitnesses', [-0.51, 1.52, 0.43], [-1.17, 1.27, -4.06], 43, [-0.16, 0.025, -0.18]],
  75: ['arenaStairs', [7.03, 4.13, 7.44], [11.02, 5.16, 10.33], 48, [0.24, 0.1, 0.26]],
  98: ['home', [1.9, 1.59, 2.77], [-0.23, 1.12, -2.36], 45, [-0.23, -0.025, -0.18]],
  111: ['arenaCornice', [-9.33, 4.05, -5.58], [-13.48, 7.81, -8.51], 43, [0.13, 0.12, -0.12]],
  121: ['ringGallery', [5.65, 5.25, -9.85], [0.05, 5.22, -13.19], 41, [-0.85, 0.08, 0.2]],
  122: ['streetLive', [-0.69, 1.53, 5.47], [0.32, 1.95, -2.29], 43, [0.29, 0.04, -0.12]],
  123: ['home', [-1.9, 1.69, 2.77], [0.23, 1.08, -2.45], 45, [0.27, -0.015, -0.17]],
  124: ['hallLive', [0.24, 1.79, 1.21], [0.48, 1.65, -2.34], 46, [0.16, 0.04, -0.14]],
  125: ['arenaCameos', [0.39, 5.08, -10.26], [-0.045, 5.06, -12.66], 38, [-0.16, 0.025, -0.08]],
  126: ['islandCameos', [2.95, 1.5, -1.39], [0.1, 1.47, -1.8], 43, [-0.09, 0.022, -0.045]],
  127: ['arenaEvacuation', [0.25, 5.17, -10.03], [0.68, 4.95, -12.64], 43, [1.76, 0.03, 0.2]],
  128: ['hallCameos', [2.81, 1.54, -1.45], [0.22, 1.45, -1.96], 44, [-0.13, 0.027, -0.03]],
  129: ['hallHypothesis', [2.72, 1.49, -1.48], [0.27, 1.41, -2.04], 42, [-0.12, 0.025, -0.04]],
  130: ['hallEvidence', [2.97, 1.59, -1.37], [0.26, 1.42, -2.09], 43, [-0.14, 0.015, -0.07]],
  131: ['zushiGyo', [-0.025, 1.3, -0.46], [0.115, 1.28, -1.81], 25, [0.04, 0.0, -0.33]],
  133: ['dogmanStreet', [3.81, 1.9, 1.71], [1.05, 1.74, -0.45], 51, [-0.12, 0.03, -0.05]],
  134: ['troupeMonitor', [3.05, 1.62, -1.25], [0.22, 1.45, -1.93], 49, [-0.14, 0.02, -0.05]],
  135: ['wangArchive', [2.34, 1.39, -0.09], [0.14, 1.22, -1.34], 45, [-0.15, 0.025, -0.04]],
  ...Object.fromEntries(
    Object.entries(spectatorRooms).map(([id, room]) => [
      id,
      ['remoteWitness', ...room.camera] as View,
    ]),
  ),
}
const views: Record<number, View> = {
  1: ['locker', [-1.01, 0.22, 0.35], [-0.63, 0.18, -3.3], 40],
  2: ['screen', [-1.78, 1.24, 1.35], [0.6, 5.96, -12.8], 54, [0.65, 0.06, 0.25]],
  3: ['payout', [2.46, 0.77, -0.37], [1.73, 0.94, -1.77], 33, [-0.14, 0.13, -0.15]],
  4: ['gallery', [0.36, 1.27, 0.97], [0.06, 0.76, 0.39], 38, [-0.08, 0.02, -0.11]],
  5: ['cabin', [-0.52, 1.1, -1.31], [-0.06, 1.23, -3.13], 45, [0.1, 0.12, -0.01]],
  7: ['gallery', [1.9, 1.57, 0.36], [0.47, 1.18, -0.23], 35, [-0.19, -0.05, 0.02]],
  9: ['booth', [0.78, 1.48, 0.82], [0.22, 1.51, -0.51], 42, [-0.25, 0.02, -0.07]],
  10: ['gallery', [2.42, 1.15, -0.54], [-0.31, 1.15, -0.23], 40, [-0.25, 0.04, 0.35]],
  19: ['detail', [1.38, 0.11, 2.38], [-0.25, 0.12, 0.28], 39, [-0.21, 0.018, -0.08]],
  20: ['gallery', [1.23, 1.32, 0.72], [-0.22, 1.19, -1.32], 30, [-0.27, 0.05, -0.02]],
  22: ['parapet', [-1.48, 1.5, 1.37], [4.7, 7.25, -15.2], 45, [1.12, 0.08, -0.15]],
  23: ['shutter', [0.37, 1.69, 0.25], [0.05, 1.83, -4.0], 49, [-0.19, -0.02, -0.02]],
  24: ['detail', [0.24, 0.78, 0.43], [-0.11, 0.65, -0.81], 41, [0.17, -0.02, -0.15]],
  25: ['gallery', [0.83, 1.61, 0.96], [0.09, 1.21, 0.07], 33, [-0.14, -0.12, -0.04]],
  26: ['counter', [-2.65, 1.12, -0.69], [-1.6, 1.08, -4.16], 32, [0.23, -0.07, -0.38]],
  34: ['detail', [0.7, 1.13, 0.54], [0.02, 1.1, 0.13], 35, [-0.09, 0.06, 0.04]],
  37: ['chamber', [-1.76, 1.54, -2.53], [-0.01, 1.73, -5.33], 34, [0.12, 0.02, -0.04]],
  38: ['detail', [0.64, 0.33, -0.53], [0.05, 0.2, -0.75], 33, [-0.12, 0.03, -0.14]],
  39: ['booth', [-0.74, 1.67, 0.61], [0.04, 1.5, -0.73], 42, [0.24, 0.08, -0.07]],
  41: ['gallery', [-2.31, 1.28, 0.66], [-0.17, 1.15, -1.22], 37, [0.17, 0.08, 0.06]],
  42: ['structure', [-1.32, 0.35, 0.88], [0.92, 1.01, -2.28], 40, [-0.09, 0.06, -0.23]],
  44: ['corridor', [-0.78, 1.36, 0.56], [-0.75, 1.12, -4.11], 37, [-0.15, 0.04, -0.34]],
  45: ['gallery', [0.54, 0.65, 0.65], [-0.05, 0.45, -0.19], 37, [0.17, 0.09, -0.18]],
  46: ['detail', [-1.23, 1.34, 0.71], [0.1, 1.1, -0.49], 39, [0.21, 0.02, 0.08]],
  48: ['gallery', [0.53, 1.25, 0.94], [0.11, 0.85, 0.34], 33, [-0.1, 0.02, -0.11]],
  49: ['gallery', [-0.48, 0.13, 0.84], [0.2, 0.23, -0.72], 34, [0.15, -0.01, -0.19]],
  53: ['gallery', [-1.18, 0.69, 0.55], [-0.1, 1.13, -0.64], 42, [0.12, 0.1, -0.23]],
  55: ['structure', [-1.58, 1.01, 0.33], [0.37, 2.42, -1.32], 49, [0.48, 0.04, 0.03]],
  56: ['structure', [0.11, 1.31, -0.64], [-1.23, 2.35, -2.03], 49, [0.05, 0.12, -0.17]],
  60: ['gallery', [1.28, 0.31, 0.79], [0.72, 0.39, -0.44], 38, [-0.21, 0.03, -0.14]],
  63: ['gallery', [-0.31, 0.16, 0.7], [-0.39, 0.35, -0.81], 35, [-0.2, 0.04, -0.23]],
  65: ['gallery', [-0.77, 0.23, -0.39], [-0.54, 0.19, -0.65], 43, [0.04, -0.04, -0.06]],
  66: ['gallery', [1.63, 1.21, 0.54], [0.17, 1.08, -1.11], 36, [-0.23, 0.02, 0.07]],
  69: ['corridor', [1.38, 0.97, -0.36], [2.18, 1.3, -3.69], 39, [-0.18, 0.19, -0.35]],
  73: ['detail', [1.77, 2.59, 2.34], [0.41, 0.74, 0.28], 41, [-0.25, 0.07, 0.05]],
  75: ['structure', [-1.51, 0.48, 0.69], [-0.81, 0.72, -1.44], 44, [0.12, 0.1, -0.23]],
  76: ['gallery', [-0.67, 1.19, 0.85], [0.08, 1.04, 0.19], 37, [-0.08, 0.03, -0.22]],
  79: ['gallery', [1.74, 0.47, 0.7], [0.76, 0.49, -0.06], 38, [0.05, 0.01, -0.19]],
  80: ['detail', [0.79, 0.29, -0.21], [0.19, 0.22, -0.78], 29, [-0.1, 0.03, -0.09]],
  81: ['detail', [0.78, 0.24, 0.36], [0.21, 0.134, -0.24], 36, [-0.13, 0.027, -0.07]],
  83: ['schedule', [0.81, 1.32, -0.21], [1.48, 1.36, -3.68], 28, [0.19, -0.11, -0.38]],
  85: ['gallery', [0.7, 1.29, 0.94], [0.1, 0.84, 0.38], 30, [-0.11, 0.1, -0.16]],
  86: ['booth', [-0.72, 0.62, 1.61], [-0.39, 0.65, 0.91], 36, [0.06, 0.1, -0.12]],
  87: ['booth', [0.82, 1.63, 1.03], [0.15, 1.57, 0.0], 32, [-0.14, 0.06, -0.2]],
  88: ['booth', [-0.67, 1.56, 2.07], [0.03, 1.51, 0.04], 36, [0.17, 0.03, -0.21]],
  89: ['booth', [1.05, 1.6, 0.42], [0.13, 1.56, 0.06], 29, [-0.045, 0.02, -0.11]],
  90: ['corridor', [-0.76, 1.56, 0.42], [-0.45, 1.47, -4.18], 45, [-0.12, 0.06, -0.33]],
  92: ['gallery', [0.14, 0.95, 0.84], [-0.37, 0.79, -0.93], 40, [0.07, 0.04, -0.25]],
  93: ['gallery', [-1.61, 0.21, 0.59], [0.77, 0.33, -1.34], 43, [0.08, 0.03, -0.05]],
  95: ['panneau', [-0.81, 1.47, -0.33], [-1.01, 1.44, -3.72], 35, [0.22, 0.05, -0.45]],
  98: ['home', [1.5, 1.56, 2.38], [0.23, 1.12, -2.36], 42, [-0.23, -0.025, -0.18]],
  99: ['structure', [-2.7, 0.38, 0.66], [0.88, 0.32, -0.77], 36, [0.38, 0.07, -0.29]],
  102: ['gallery', [-0.12, 1.24, 0.88], [0.06, 0.51, -0.33], 44, [0.12, -0.12, -0.18]],
  106: ['elevator', [1.66, 1.48, -1.19], [1.47, 1.3, -3.07], 28, [-0.13, -0.04, -0.33]],
  108: ['structure', [2.05, 0.44, 0.97], [2.45, 1.47, -3.25], 43],
  111: ['structure', [-1.27, 1.61, 0.74], [0.74, 1.35, -2.46], 42, [0.15, 0.08, -0.35]],
  114: ['structure', [1.64, 1.62, -0.46], [0.93, 2.33, -1.38], 39, [-0.1, 0.04, -0.12]],
  119: ['flash', [2.62, 1.47, -0.21], [1.42, 1.77, -3.66], 39, [-0.23, 0.06, -0.42]],
  120: ['bay', [1.2, 1.82, -7.1], [0.02, 1.73, -10.62], 34, [-0.24, 0.02, -0.18]],
}

type Broadcast = ReturnType<typeof makeBroadcast>
let broadcast: Broadcast | undefined
const gyo = makeGyoPlate()

function screenFor(
  draw: (set: Build, texture: T.Texture) => void,
  set: Build,
  { archived = false, members = false }: { archived?: boolean; members?: boolean },
) {
  broadcast = makeBroadcast(archived, members)
  draw(set, broadcast.texture)
}

const builds: Record<string, (set: Build, id: number) => void> = {
  gallery,
  booth,
  structure,
  chamber,
  detail: tourDetail,
  ticket: galleryTicket,
  arenaWitnesses,
  hallwayWitnesses,
  arenaCameos,
  arenaEvacuation,
  ringGallery(set) {
    ringGallery(set, 353)
  },
  arenaStairs(set) {
    ringGallery(set, 354)
  },
  arenaCornice(set) {
    ringGallery(set, 356)
  },
  streetLive(set) {
    screenFor(streetBroadcast, set, {})
  },
  hallLive(set) {
    screenFor(hallBroadcast, set, {})
  },
  islandCameos(set) {
    screenFor(islandCameos, set, { archived: false, members: true })
  },
  hallCameos(set) {
    screenFor(hallCameos, set, {})
  },
  hallHypothesis(set) {
    screenFor((room, texture) => hallCameos(room, texture, 'hypothesis'), set, {})
  },
  hallEvidence(set) {
    screenFor((room, texture) => hallCameos(room, texture, 'evidence'), set, {})
  },
  zushiGyo,
  dogmanStreet(set) {
    screenFor(dogmanStreet, set, {})
  },
  troupeMonitor(set) {
    screenFor(troupeMonitor, set, {})
  },
  wangArchive(set) {
    screenFor(wangArchive, set, { archived: true })
  },
  remoteWitness(set, id) {
    screenFor((room, texture) => remoteWitness(room, texture, id), set, {
      archived: false,
      members: true,
    })
  },
  home(set, id) {
    screenFor((room, texture) => homeBroadcast(room, texture, id === 123 ? 1 : 2), set, {
      archived: false,
      members: true,
    })
  },
  locker(set) {
    locker(set)
    footsteps(set, { x: -0.32, z: -0.5 })
  },
  screen(set) {
    district(set, 'screen')
    footsteps(set, { x: 1.32, z: -0.52 })
  },
  parapet(set) {
    district(set, 'parapet')
  },
  bay(set) {
    district(set, 'bay')
  },
  cabin(set) {
    elevator(set, true)
    visitor(set, { at: [-0.67, 0, -2.17], turn: 1.44, woman: true })
  },
  elevator(set) {
    elevator(set, false)
  },
  payout(set) {
    counter(set, 'payout')
    visitor(set, { at: [1.64, 0, -1.08], turn: Math.PI, variant: 1 })
  },
  shutter(set) {
    counter(set, 'shutter')
    footsteps(set, { x: 0.53, z: -1.85 })
  },
  counter(set) {
    counter(set, 'counter')
    footsteps(set, { x: -1.3, z: -3.47, outward: true })
  },
  corridor(set, id) {
    corridor(set, 'passage')
    if (id === 44 || id === 69) footsteps(set, { x: -0.47, z: -2.23 })
    if (id === 44) footsteps(set, { x: -1.22, z: -3.0 })
  },
  flash(set) {
    corridor(set, 'flash')
  },
  schedule(set) {
    corridor(set, 'schedule')
  },
  panneau(set) {
    corridor(set, 'panneau')
    footsteps(set, { x: 0.12, z: -2.25 })
  },
}

const width = Number(new URLSearchParams(location.search).get('w')) || 1280
const height = Math.round((width * 9) / 16)
const bars = Math.round(height * 0.0444)
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.localClippingEnabled = true
renderer.setSize(width, height)
document.body.append(renderer.domElement)
const camera = new T.PerspectiveCamera(40, width / (height - bars * 2), 0.024, 100)
const canvas = document.createElement('canvas')
canvas.width = width
canvas.height = height
const paint = canvas.getContext('2d', { alpha: false })!
let scene = new T.Scene()
let stageMotion: Build['move'] = []
let selected: View

function release() {
  const maps = new Set<T.Texture>()
  if (scene.background instanceof T.Texture) maps.add(scene.background)
  scene.traverse((node) => {
    if (!(node instanceof T.Mesh)) return
    node.geometry.dispose()
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      if (material.map) maps.add(material.map)
      material.dispose()
    }
  })
  maps.forEach((map) => map.dispose())
}

function load(id: number, ambience = false) {
  selected = (ambience && ambienceViews[id]) || views[id] || ambienceViews[id]
  const [place] = selected
  release()
  broadcast = undefined
  gyo.clear()
  setPerformance()
  scene = new T.Scene()
  const liveStreet = ['streetLive', 'dogmanStreet'].includes(place)
  const outside = liveStreet || ['screen', 'parapet', 'bay'].includes(place)
  const air = liveStreet ? 0x23252a : place === 'bay' ? 0x303137 : outside ? 0x76787d : 0x26262b
  scene.background = new T.Color(air)
  scene.fog = new T.FogExp2(air, outside ? 0.023 : 0.021)
  const set = stage()
  builds[place](set, id)
  stageMotion = set.move
  scene.add(set.root)
}

async function setCity(picture: string) {
  const texture = await new T.TextureLoader().loadAsync(picture)
  texture.colorSpace = T.SRGBColorSpace
  scene.background = texture
}

function drawCaption(line: string) {
  if (!line) return
  const lines = line.split('\n')
  const scale = width / 1920
  paint.font = `500 ${33 * scale}px Arial`
  paint.textAlign = 'center'
  paint.textBaseline = 'middle'
  paint.strokeStyle = '#090909'
  paint.lineWidth = 3.5 * scale
  paint.fillStyle = '#fff'
  for (const [i, text] of lines.entries()) {
    const y = height - (29 + (lines.length - 1 - i) * 36) * scale
    paint.strokeText(text, width / 2, y)
    paint.fillText(text, width / 2, y)
  }
}

function render(t: number) {
  if (gyo.render(paint, t)) return
  const [, from, look, fov, delta = [0, 0, 0]] = selected
  const phase = gyo.introProgress(t)
  const travel = 0.32 * phase + 0.68 * T.MathUtils.smoothstep(phase, 0, 1)
  camera.position.set(...from).addScaledVector(new T.Vector3(...delta), travel)
  camera.lookAt(new T.Vector3(...look).addScaledVector(new T.Vector3(...delta), travel * 0.36))
  camera.fov = fov
  camera.updateProjectionMatrix()
  const caption = broadcast?.frame(t) ?? ''
  stageMotion.forEach((move) => move(t))
  renderer.setViewport(0, bars, width, height - 2 * bars)
  renderer.setScissor(0, bars, width, height - 2 * bars)
  renderer.setScissorTest(true)
  renderer.render(scene, camera)
  paint.fillStyle = '#050506'
  paint.fillRect(0, 0, width, height)
  paint.drawImage(
    renderer.domElement,
    0,
    bars,
    width,
    height - 2 * bars,
    0,
    bars,
    width,
    height - 2 * bars,
  )
  const vignette = paint.createRadialGradient(
    width * 0.49,
    height * 0.52,
    width * 0.18,
    width * 0.5,
    height * 0.49,
    width * 0.6,
  )
  vignette.addColorStop(0, 'transparent')
  vignette.addColorStop(1, 'rgba(10,10,13,.33)')
  paint.fillStyle = vignette
  paint.fillRect(0, bars, width, height - 2 * bars)
  drawCaption(performanceCaption(t) || caption)
}

const config: VideoEncoderConfig = {
  codec: 'avc1.420028',
  width,
  height,
  framerate: 24,
  bitrate: 2_600_000,
  latencyMode: 'realtime',
  avc: { format: 'annexb' },
}

async function clip(frames: number) {
  const packets: Uint8Array[] = []
  let error: DOMException | undefined
  const encoder = new VideoEncoder({
    output(sample) {
      const bytes = new Uint8Array(sample.byteLength)
      sample.copyTo(bytes)
      packets.push(bytes)
    },
    error(fault) {
      error = fault
    },
  })
  try {
    encoder.configure(config)
    for (let n = 0; n < frames; n++) {
      while (encoder.encodeQueueSize > 5 && !error)
        await new Promise((resolve) => setTimeout(resolve, 1))
      if (error) throw error
      render(n / (frames - 1))
      const frame = new VideoFrame(canvas, { timestamp: Math.round((n * 1e6) / 24) })
      encoder.encode(frame, { keyFrame: n === 0 })
      frame.close()
    }
    await encoder.flush()
  } finally {
    encoder.close()
  }
  return btoa(
    packets
      .flatMap((chunk) => {
        const parts: string[] = []
        for (let i = 0; i < chunk.length; i += 16000)
          parts.push(String.fromCharCode(...chunk.subarray(i, i + 16000)))
        return parts
      })
      .join(''),
  )
}

Object.assign(window, {
  tour: {
    ids: Object.keys({ ...views, ...ambienceViews }).map(Number),
    load,
    clip,
    setCity,
    setPerformance,
    setGyoPlate: gyo.load,
    setBroadcast: (frames: BroadcastFrame[]) => {
      if (!broadcast) throw new Error('No screen in the current set')
      return broadcast.load(frames)
    },
    preview: () => {
      render(0.45)
      return canvas.toDataURL('image/jpeg', 0.9).split(',')[1]
    },
  },
})
