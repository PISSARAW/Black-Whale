import * as T from 'three'
import { chamber, corridor, counter, district, elevator, locker, stage, type Build } from './tourArchitecture'
import { booth, footsteps, gallery, galleryTicket, structure, visitor } from './tourGallery'
import { tourDetail } from './tourDetails'
import { arenaWitnesses, hallBroadcast, hallwayWitnesses, homeBroadcast, makeBroadcast, ringGallery, streetBroadcast, type BroadcastFrame } from './tourBroadcast'
import { arenaCameos, arenaEvacuation, hallCameos, islandCameos, zushiGyo } from './tourCameos'
import { dogmanStreet, troupeMonitor, wangArchive } from './tourRemoteCast'
import { remoteWitness, spectatorRooms } from './tourWitnessRooms'
import { makeGyoPlate } from './tourGyo'
import { performanceCaption, setPerformance } from './tourPerformance'
import type { Point } from './types'

type View = [string, Point, Point, number, Point?]
const ambienceViews: Record<number, View> = {
  4: ['ticket', [.36,1.12,-.90], [.00,.43,-.17], 32, [-.11,-.07,.08]],
  25: ['arenaWitnesses', [1.32,5.25,-9.60], [.46,4.90,-12.59], 41, [-.34,.04,-.10]],
  44: ['hallwayWitnesses', [-.51,1.52,.43], [-1.17,1.27,-4.06], 43, [-.16,.025,-.18]],
  75: ['arenaStairs', [7.03,4.13,7.44], [11.02,5.16,10.33], 48, [.24,.10,.26]],
  98: ['home', [1.90,1.59,2.77], [-.23,1.12,-2.36], 45, [-.23,-.025,-.18]],
  111: ['arenaCornice', [-9.33,4.05,-5.58], [-13.48,7.81,-8.51], 43, [.13,.12,-.12]],
  121: ['ringGallery', [5.65,5.25,-9.85], [.05,5.22,-13.19], 41, [-.85,.08,.20]],
  122: ['streetLive', [-.69,1.53,5.47], [.32,1.95,-2.29], 43, [.29,.04,-.12]],
  123: ['home', [-1.90,1.69,2.77], [.23,1.08,-2.45], 45, [.27,-.015,-.17]],
  124: ['hallLive', [.24,1.79,1.21], [.48,1.65,-2.34], 46, [.16,.04,-.14]],
  125: ['arenaCameos', [.39,5.08,-10.26], [-.045,5.06,-12.66], 38, [-.16,.025,-.08]],
  126: ['islandCameos', [2.95,1.50,-1.39], [.10,1.47,-1.80], 43, [-.09,.022,-.045]],
  127: ['arenaEvacuation', [.25,5.17,-10.03], [.68,4.95,-12.64], 43, [1.76,.03,.20]],
  128: ['hallCameos', [2.81,1.54,-1.45], [.22,1.45,-1.96], 44, [-.13,.027,-.03]],
  129: ['hallHypothesis', [2.72,1.49,-1.48], [.27,1.41,-2.04], 42, [-.12,.025,-.04]],
  130: ['hallEvidence', [2.97,1.59,-1.37], [.26,1.42,-2.09], 43, [-.14,.015,-.07]],
  131: ['zushiGyo', [-.025,1.30,-.46], [.115,1.28,-1.81], 25, [.04,.00,-.33]],
  133: ['dogmanStreet', [3.81,1.90,1.71], [1.05,1.74,-.45], 51, [-.12,.03,-.05]],
  134: ['troupeMonitor', [3.05,1.62,-1.25], [.22,1.45,-1.93], 49, [-.14,.02,-.05]],
  135: ['wangArchive', [2.34,1.39,-.09], [.14,1.22,-1.34], 45, [-.15,.025,-.04]],
  ...Object.fromEntries(Object.entries(spectatorRooms).map(([id,room])=>[id,['remoteWitness',...room.camera] as View])),
}
const views: Record<number, View> = {
  1: ['locker', [-1.01,.22,.35], [-.63,.18,-3.3], 40],
  2: ['screen', [-1.78,1.24,1.35], [.60,5.96,-12.8], 54, [.65,.06,.25]],
  3: ['payout', [2.46,.77,-.37], [1.73,.94,-1.77], 33, [-.14,.13,-.15]],
  4: ['gallery', [.36,1.27,.97], [.06,.76,.39], 38, [-.08,.02,-.11]],
  5: ['cabin', [-.52,1.10,-1.31], [-.06,1.23,-3.13], 45, [.10,.12,-.01]],
  7: ['gallery', [1.9,1.57,.36], [.47,1.18,-.23], 35, [-.19,-.05,.02]],
  9: ['booth', [.78,1.48,.82], [.22,1.51,-.51], 42, [-.25,.02,-.07]],
  10: ['gallery', [2.42,1.15,-.54], [-.31,1.15,-.23], 40, [-.25,.04,.35]],
  19: ['detail', [1.38,.11,2.38], [-.25,.12,.28], 39, [-.21,.018,-.08]],
  20: ['gallery', [1.23,1.32,.72], [-.22,1.19,-1.32], 30, [-.27,.05,-.02]],
  22: ['parapet', [-1.48,1.5,1.37], [4.7,7.25,-15.2], 45, [1.12,.08,-.15]],
  23: ['shutter', [.37,1.69,.25], [.05,1.83,-4.0], 49, [-.19,-.02,-.02]],
  24: ['detail', [.24,.78,.43], [-.11,.65,-.81], 41, [.17,-.02,-.15]],
  25: ['gallery', [.83,1.61,.96], [.09,1.21,.07], 33, [-.14,-.12,-.04]],
  26: ['counter', [-2.65,1.12,-.69], [-1.60,1.08,-4.16], 32, [.23,-.07,-.38]],
  34: ['detail', [.70,1.13,.54], [.02,1.10,.13], 35, [-.09,.06,.04]],
  37: ['chamber', [-1.76,1.54,-2.53], [-.01,1.73,-5.33], 34, [.12,.02,-.04]],
  38: ['detail', [.64,.33,-.53], [.05,.20,-.75], 33, [-.12,.03,-.14]],
  39: ['booth', [-.74,1.67,.61], [.04,1.50,-.73], 42, [.24,.08,-.07]],
  41: ['gallery', [-2.31,1.28,.66], [-.17,1.15,-1.22], 37, [.17,.08,.06]],
  42: ['structure', [-1.32,.35,.88], [.92,1.01,-2.28], 40, [-.09,.06,-.23]],
  44: ['corridor', [-.78,1.36,.56], [-.75,1.12,-4.11], 37, [-.15,.04,-.34]],
  45: ['gallery', [.54,.65,.65], [-.05,.45,-.19], 37, [.17,.09,-.18]],
  46: ['detail', [-1.23,1.34,.71], [.10,1.10,-.49], 39, [.21,.02,.08]],
  48: ['gallery', [.53,1.25,.94], [.11,.85,.34], 33, [-.1,.02,-.11]],
  49: ['gallery', [-.48,.13,.84], [.20,.23,-.72], 34, [.15,-.01,-.19]],
  53: ['gallery', [-1.18,.69,.55], [-.10,1.13,-.64], 42, [.12,.10,-.23]],
  55: ['structure', [-1.58,1.01,.33], [.37,2.42,-1.32], 49, [.48,.04,.03]],
  56: ['structure', [.11,1.31,-.64], [-1.23,2.35,-2.03], 49, [.05,.12,-.17]],
  60: ['gallery', [1.28,.31,.79], [.72,.39,-.44], 38, [-.21,.03,-.14]],
  63: ['gallery', [-.31,.16,.70], [-.39,.35,-.81], 35, [-.20,.04,-.23]],
  65: ['gallery', [-.77,.23,-.39], [-.54,.19,-.65], 43, [.04,-.04,-.06]],
  66: ['gallery', [1.63,1.21,.54], [.17,1.08,-1.11], 36, [-.23,.02,.07]],
  69: ['corridor', [1.38,.97,-.36], [2.18,1.3,-3.69], 39, [-.18,.19,-.35]],
  73: ['detail', [1.77,2.59,2.34], [.41,.74,.28], 41, [-.25,.07,.05]],
  75: ['structure', [-1.51,.48,.69], [-.81,.72,-1.44], 44, [.12,.10,-.23]],
  76: ['gallery', [-.67,1.19,.85], [.08,1.04,.19], 37, [-.08,.03,-.22]],
  79: ['gallery', [1.74,.47,.70], [.76,.49,-.06], 38, [.05,.01,-.19]],
  80: ['detail', [.79,.29,-.21], [.19,.22,-.78], 29, [-.10,.03,-.09]],
  81: ['detail', [.78,.24,.36], [.21,.134,-.24], 36, [-.13,.027,-.07]],
  83: ['schedule', [.81,1.32,-.21], [1.48,1.36,-3.68], 28, [.19,-.11,-.38]],
  85: ['gallery', [.70,1.29,.94], [.10,.84,.38], 30, [-.11,.10,-.16]],
  86: ['booth', [-.72,.62,1.61], [-.39,.65,.91], 36, [.06,.10,-.12]],
  87: ['booth', [.82,1.63,1.03], [.15,1.57,.00], 32, [-.14,.06,-.20]],
  88: ['booth', [-.67,1.56,2.07], [.03,1.51,.04], 36, [.17,.03,-.21]],
  89: ['booth', [1.05,1.60,.42], [.13,1.56,.06], 29, [-.045,.02,-.11]],
  90: ['corridor', [-.76,1.56,.42], [-.45,1.47,-4.18], 45, [-.12,.06,-.33]],
  92: ['gallery', [.14,.95,.84], [-.37,.79,-.93], 40, [.07,.04,-.25]],
  93: ['gallery', [-1.61,.21,.59], [.77,.33,-1.34], 43, [.08,.03,-.05]],
  95: ['panneau', [-.81,1.47,-.33], [-1.01,1.44,-3.72], 35, [.22,.05,-.45]],
  98: ['home', [1.50,1.56,2.38], [.23,1.12,-2.36], 42, [-.23,-.025,-.18]],
  99: ['structure', [-2.7,.38,.66], [.88,.32,-.77], 36, [.38,.07,-.29]],
  102: ['gallery', [-.12,1.24,.88], [.06,.51,-.33], 44, [.12,-.12,-.18]],
  106: ['elevator', [1.66,1.48,-1.19], [1.47,1.30,-3.07], 28, [-.13,-.04,-.33]],
  108: ['structure', [2.05,.44,.97], [2.45,1.47,-3.25], 43],
  111: ['structure', [-1.27,1.61,.74], [.74,1.35,-2.46], 42, [.15,.08,-.35]],
  114: ['structure', [1.64,1.62,-.46], [.93,2.33,-1.38], 39, [-.10,.04,-.12]],
  119: ['flash', [2.62,1.47,-.21], [1.42,1.77,-3.66], 39, [-.23,.06,-.42]],
  120: ['bay', [1.20,1.82,-7.10], [.02,1.73,-10.62], 34, [-.24,.02,-.18]],
}

type Broadcast = ReturnType<typeof makeBroadcast>
let broadcast: Broadcast | undefined
const gyo = makeGyoPlate()

function screenFor(
  draw: (set: Build, texture: T.Texture) => void,
  set: Build,
  archived = false,
  members = false,
) {
  broadcast = makeBroadcast(archived, members)
  draw(set, broadcast.texture)
}

const builds: Record<string, (set: Build, id: number) => void> = {
  gallery, booth, structure, chamber, detail: tourDetail,
  ticket: galleryTicket, arenaWitnesses, hallwayWitnesses, arenaCameos, arenaEvacuation,
  ringGallery(set) { ringGallery(set, 353) },
  arenaStairs(set) { ringGallery(set, 354) },
  arenaCornice(set) { ringGallery(set, 356) },
  streetLive(set) { screenFor(streetBroadcast, set) },
  hallLive(set) { screenFor(hallBroadcast, set) },
  islandCameos(set) { screenFor(islandCameos, set, false, true) },
  hallCameos(set) { screenFor(hallCameos, set) },
  hallHypothesis(set) { screenFor((room,texture)=>hallCameos(room,texture,'hypothesis'), set) },
  hallEvidence(set) { screenFor((room,texture)=>hallCameos(room,texture,'evidence'), set) },
  zushiGyo,
  dogmanStreet(set) { screenFor(dogmanStreet, set) },
  troupeMonitor(set) { screenFor(troupeMonitor, set) },
  wangArchive(set) { screenFor(wangArchive, set, true) },
  remoteWitness(set,id) { screenFor((room,texture)=>remoteWitness(room,texture,id),set,false,true) },
  home(set, id) { screenFor((room, texture) => homeBroadcast(room, texture, id === 123 ? 1 : 2), set, false, true) },
  locker(set) { locker(set); footsteps(set, { x: -.32, z: -.5 }) },
  screen(set) { district(set, 'screen'); footsteps(set, { x: 1.32, z: -.52 }) },
  parapet(set) { district(set, 'parapet') },
  bay(set) { district(set, 'bay') },
  cabin(set) { elevator(set, true); visitor(set, { at: [-.67, 0, -2.17], turn: 1.44, woman: true }) },
  elevator(set) { elevator(set, false) },
  payout(set) { counter(set, 'payout'); visitor(set, { at: [1.64, 0, -1.08], turn: Math.PI, variant: 1 }) },
  shutter(set) { counter(set, 'shutter'); footsteps(set, { x: .53, z: -1.85 }) },
  counter(set) { counter(set, 'counter'); footsteps(set, { x: -1.30, z: -3.47, outward: true }) },
  corridor(set, id) {
    corridor(set, 'passage')
    if (id === 44 || id === 69) footsteps(set, { x: -.47, z: -2.23 })
    if (id === 44) footsteps(set, { x: -1.22, z: -3.00 })
  },
  flash(set) { corridor(set, 'flash') },
  schedule(set) { corridor(set, 'schedule') },
  panneau(set) { corridor(set, 'panneau'); footsteps(set, { x: .12, z: -2.25 }) },
}

const width = Number(new URLSearchParams(location.search).get('w')) || 1280
const height = Math.round(width * 9 / 16)
const bars = Math.round(height * .0444)
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.localClippingEnabled = true
renderer.setSize(width, height)
document.body.append(renderer.domElement)
const camera = new T.PerspectiveCamera(40, width / (height - bars * 2), .024, 100)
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
  scene.fog = new T.FogExp2(air, outside ? .023 : .021)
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
  paint.font = `500 ${33*scale}px Arial`
  paint.textAlign = 'center'
  paint.textBaseline = 'middle'
  paint.strokeStyle = '#090909'
  paint.lineWidth = 3.5*scale
  paint.fillStyle = '#fff'
  for (const [i, text] of lines.entries()) {
    const y = height - (29+(lines.length-1-i)*36)*scale
    paint.strokeText(text, width/2, y)
    paint.fillText(text, width/2, y)
  }
}

function render(t: number) {
  if (gyo.render(paint, t)) return
  const [, from, look, fov, delta = [0, 0, 0]] = selected
  const phase = gyo.introProgress(t)
  const travel = .32 * phase + .68 * T.MathUtils.smoothstep(phase, 0, 1)
  camera.position.set(...from).addScaledVector(new T.Vector3(...delta), travel)
  camera.lookAt(new T.Vector3(...look).addScaledVector(new T.Vector3(...delta), travel * .36))
  camera.fov = fov
  camera.updateProjectionMatrix()
  const caption = broadcast?.frame(t) ?? ''
  stageMotion.forEach(move => move(t))
  renderer.setViewport(0, bars, width, height - 2 * bars)
  renderer.setScissor(0, bars, width, height - 2 * bars)
  renderer.setScissorTest(true)
  renderer.render(scene, camera)
  paint.fillStyle = '#050506'
  paint.fillRect(0, 0, width, height)
  paint.drawImage(renderer.domElement, 0, bars, width, height - 2 * bars, 0, bars, width, height - 2 * bars)
  const vignette = paint.createRadialGradient(width * .49, height * .52, width * .18, width * .50, height * .49, width * .60)
  vignette.addColorStop(0, 'transparent')
  vignette.addColorStop(1, 'rgba(10,10,13,.33)')
  paint.fillStyle = vignette
  paint.fillRect(0, bars, width, height - 2 * bars)
  drawCaption(performanceCaption(t) || caption)
}

const config: VideoEncoderConfig = {
  codec: 'avc1.420028', width, height, framerate: 24, bitrate: 2_600_000,
  latencyMode: 'realtime', avc: { format: 'annexb' },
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
    error(fault) { error = fault },
  })
  try {
    encoder.configure(config)
    for (let n = 0; n < frames; n++) {
      while (encoder.encodeQueueSize > 5 && !error) await new Promise(resolve => setTimeout(resolve, 1))
      if (error) throw error
      render(n / (frames - 1))
      const frame = new VideoFrame(canvas, { timestamp: Math.round(n * 1e6 / 24) })
      encoder.encode(frame, { keyFrame: n === 0 })
      frame.close()
    }
    await encoder.flush()
  } finally {
    encoder.close()
  }
  return btoa(packets.flatMap(chunk => {
    const parts: string[] = []
    for (let i = 0; i < chunk.length; i += 16000) parts.push(String.fromCharCode(...chunk.subarray(i, i + 16000)))
    return parts
  }).join(''))
}

Object.assign(window, {
  tour: { ids: Object.keys({ ...views, ...ambienceViews }).map(Number), load, clip, setCity, setPerformance,
    setGyoPlate: gyo.load,
    setBroadcast: (frames: BroadcastFrame[]) => {
      if (!broadcast) throw new Error('No screen in the current set')
      return broadcast.load(frames)
    },
    preview: () => { render(.45); return canvas.toDataURL('image/jpeg', .9).split(',')[1] } },
})
