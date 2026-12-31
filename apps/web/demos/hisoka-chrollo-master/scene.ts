import * as T from 'three'
import { clearLens } from './performance'
import { makeSet, placeArena } from '../../src/lib/scenery/arena/set'
import { makePerformer, placePerformer, type Performer } from './actors'
import { makeProp, placeProp, type StageProp } from './props'
import { contactShadow, gradeFrame, lightingAt, makeFilmGrade, placeShadow } from './lighting'
import { fitArena } from './arenaBlocking'
import { buildCombat, markAt } from './hundredAction'
import { buildCrowd } from './hundredCrowd'
import { smooth } from './motion'
import type { Shot } from '../../src/lib/scenery/arena/types'

const width = Number(new URLSearchParams(location.search).get('w')) || 1920
const height = Math.round((width * 9) / 16)
const bars = Math.round(height * 0.0444)
const sceneHeight = height - 2 * bars
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.setClearColor(0x020203)
renderer.outputColorSpace = T.SRGBColorSpace
document.body.append(renderer.domElement)
const scene = new T.Scene()
scene.background = new T.Color(0x222330)
const fog = new T.FogExp2(0x252633, 0.006)
scene.fog = fog
const camera = new T.PerspectiveCamera(40, width / sceneHeight, 0.028, 125)
const filmImage = new T.WebGLRenderTarget(width, sceneHeight, { samples: 4 })
const grade = makeFilmGrade(filmImage.texture)

let set: ReturnType<typeof makeSet> | undefined
let chapter = 0
let actors: Performer[] = []
let props: StageProp[] = []
let active: Shot
let look: ReturnType<typeof lightingAt>
let previous = new T.Group()
const cast = new Map<string, Performer>()
const shadows: ReturnType<typeof contactShadow>[] = []
let hundred: ReturnType<typeof buildCombat> | undefined
let crowd: ReturnType<typeof buildCrowd> | undefined
scene.add(previous)
const keyLight = new T.DirectionalLight(0xfff0df, 1.65)
keyLight.position.set(-4, 7, 3)
const rim = new T.DirectionalLight(0xbcdcff, 0.84)
rim.position.set(3, 3, -5)
scene.add(keyLight, rim, new T.HemisphereLight(0xf5f8ff, 0xb9a7ba, 2.52))

function encircle(index: number) {
  const angle = 1.28 + index * 0.244
  const offset = 0.25 * Math.sin(index * 3.71)
  const spot = (radius: number): [number, number, number] => [
    Math.sin(angle) * radius,
    0,
    Math.cos(angle) * radius - 1,
  ]
  return makePerformer(
    {
      role: 'puppet',
      at: spot(5.1 + offset),
      end: spot(4.05 + offset),
      action: 'step',
      endAction: 'reach',
      switchAt: 0.53 + 0.15 * Math.sin(index * 1.7),
      face: [0, 1, -1],
    },
    index + 11,
  )
}
const press = Array.from({ length: 16 }, (_, i) => encircle(i))
const surrounded = new Set(['353.07', '353-C07', '354.03', '355-C04', '355.05', '356.04'])
function load(authoredShot: Shot) {
  const shot = fitArena(authoredShot)
  if (chapter !== shot.chapter || !set) {
    if (set) scene.remove(set.root)
    set = makeSet(shot.chapter)
    scene.add(set.root)
    chapter = shot.chapter
  }
  active = shot
  look = lightingAt(shot)
  if (shot.hundredStart !== undefined) look = { ...look, warmth: 0, gain: 0.99, edge: 0.17 }
  fog.density = look.haze
  placeArena(set, shot, [look.mat, look.warmth])
  scene.remove(previous)
  previous = new T.Group()
  actors = shot.actors.map((authored, index) => {
    const refereeCopy =
      shot.chapter === 352 &&
      shot.sourceFrame < 5730 &&
      (authored.role === 'puppet' || authored.role === 'civil')
    const borrowed = (shot.chapter === 353 || shot.id === '354-C02') && authored.role === 'chrollo'
    const cue = {
      ...authored,
      role: refereeCopy ? ('referee' as const) : authored.role,
      costume: borrowed ? ('borrowed' as const) : authored.costume,
      swapFace: shot.id === '352.04',
    }
    const key = `${index}:${cue.role}:${cue.costume ?? ''}:${cue.endRole ?? ''}:${cue.swapFace}`
    const actor = cast.get(key) ?? makePerformer(cue, index)
    actor.cue = cue
    cast.set(key, actor)
    return actor
  })
  if (surrounded.has(shot.id)) previous.add(...press.map((actor) => actor.root))
  props = (shot.props ?? []).map(makeProp)
  previous.add(
    ...actors.map((actor, i) => {
      shadows[i] ??= contactShadow()
      previous.add(shadows[i])
      return actor.root
    }),
    ...props.map((prop) => prop.object),
  )
  if (shot.hundredStart !== undefined) {
    hundred ??= buildCombat()
    crowd ??= buildCrowd(83)
    previous.add(hundred.root, crowd.group)
  }
  scene.add(previous)
}

const cameraFrom = new T.Vector3()
const cameraTo = new T.Vector3()
const cameraLook = new T.Vector3()
const lookEnd = new T.Vector3()
function render(frame: number) {
  const progress = frame / (active.frames - 1)
  const time = { progress, seconds: frame / 24 }
  actors.forEach((actor, i) => {
    placePerformer(actor, time, active)
    placeShadow(shadows[i], actor.root, active)
  })
  props.forEach((prop) => placeProp(prop, actors, progress))
  if (active.hundredStart !== undefined) {
    const beat = active.hundredStart + frame
    hundred?.pose(beat, active)
  }
  const mark = active.camera
  cameraFrom.set(...mark.from)
  cameraTo.set(...mark.to)
  cameraLook.set(...mark.look)
  lookEnd.set(...(mark.endLook ?? mark.look))
  const motion = 0.22 * progress + 0.78 * smooth(progress)
  camera.position.lerpVectors(cameraFrom, cameraTo, motion)
  cameraLook.lerp(lookEnd, motion)
  if (active.hundredStart !== undefined) {
    const beat = active.hundredStart + frame
    crowd?.update(beat, markAt(beat), { camera: camera.position, look: cameraLook })
  }
  clearLens(
    camera,
    actors.map((actor) => actor.root),
    active,
  )
  if (surrounded.has(active.id)) press.forEach((actor) => placePerformer(actor, time, active))
  if (active.id === '356.04') {
    cameraLook.copy(actors[0].root.position)
    cameraLook.y += 0.95
  }
  camera.lookAt(cameraLook)
  camera.fov = mark.fov ?? 39
  camera.updateProjectionMatrix()
  renderer.setRenderTarget(filmImage)
  renderer.setViewport(0, 0, width, sceneHeight)
  renderer.setScissorTest(false)
  renderer.render(scene, camera)
  gradeFrame(grade, { shot: active, look, progress, camera })
  renderer.setRenderTarget(null)
  renderer.setScissorTest(false)
  renderer.setViewport(0, 0, width, height)
  renderer.setClearColor(0x020203)
  renderer.clear()
  renderer.setScissorTest(true)
  renderer.setViewport(0, bars, width, sceneHeight)
  renderer.setScissor(0, bars, width, sceneHeight)
  renderer.render(grade.scene, grade.camera)
  renderer.setScissorTest(false)
}

const config: VideoEncoderConfig = {
  codec: 'avc1.420028',
  width,
  height,
  framerate: 24,
  bitrate: 5_500_000,
  latencyMode: 'realtime',
  avc: { format: 'annexb' },
}

async function clip() {
  const packets: Uint8Array[] = []
  let fault: Error | undefined
  const encoder = new VideoEncoder({
    output(chunk) {
      const packet = new Uint8Array(chunk.byteLength)
      chunk.copyTo(packet)
      packets.push(packet)
    },
    error(error) {
      fault = error
    },
  })
  encoder.configure(config)
  for (let f = 0; f < active.frames; f++) {
    if (fault) throw fault
    while (encoder.encodeQueueSize > 5 && !fault) {
      await new Promise((resolve) => setTimeout(resolve, 1))
    }
    if (fault) throw fault
    render(f)
    const frame = new VideoFrame(renderer.domElement, { timestamp: Math.round((f * 1e6) / 24) })
    encoder.encode(frame, { keyFrame: f === 0 })
    frame.close()
  }
  await encoder.flush()
  encoder.close()
  const video = new Uint8Array(packets.reduce((size, packet) => size + packet.length, 0))
  let offset = 0
  packets.forEach((packet) => {
    video.set(packet, offset)
    offset += packet.length
  })
  let chars = ''
  for (let i = 0; i < video.length; i += 32_768)
    chars += String.fromCharCode(...video.subarray(i, i + 32_768))
  return btoa(chars)
}

Object.assign(window, {
  master: {
    load,
    render,
    clip,
    supported: async () =>
      typeof VideoEncoder !== 'undefined' &&
      (await VideoEncoder.isConfigSupported(config)).supported,
    jpeg: (frame: number) => {
      render(frame)
      return renderer.domElement.toDataURL('image/jpeg', 0.91).split(',')[1]
    },
  },
})
