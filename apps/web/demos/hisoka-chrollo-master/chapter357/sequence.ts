import * as T from 'three'
import { makeFilmGrade } from '../lighting'
import { act357, makeActor357, type Cast357 } from './cast'
import { lightSewingScene } from './machiStitches'
import { floorContact } from './floorContact'
import { makeEffects } from './effects'
import { measureHisoka } from './hisokaBlocking'
import { buildSets } from './sets'
import { makeTroupeFigure } from './troupeModels'
import { makeOrganCut } from './v6Anatomy'
import { stageV7 } from './v7Blocking'
import { presentNen } from './nenV7'
import { makeTowerPlume } from './towerPlume'
import { makeCoverage } from './coverageV8'
import type { Insert357, Shot357 } from './types'

const query = new URLSearchParams(location.search)
const width = Number(query.get('w')) || 1920
const height = Math.round((width * 9) / 16)
const bars = Math.round(height * 0.0463)
const aperture = height - 2 * bars
const renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.setClearColor(0x020203)
renderer.outputColorSpace = T.SRGBColorSpace
document.body.append(renderer.domElement)
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(38, width / aperture, 0.035, 70)
const image = new T.WebGLRenderTarget(width, aperture, { samples: 4 })
const grade = makeFilmGrade(image.texture)

const look = {
  morgue: { background: 0x35434d, haze: 0.028, gain: 0.94, edge: 0.225, warmth: -0.12 },
  office: { background: 0x22282e, haze: 0.025, gain: 0.9, edge: 0.31, warmth: -0.081 },
  park: { background: 0x1c2630, haze: 0.049, gain: 0.81, edge: 0.32, warmth: 0.09 },
  news: { background: 0x232538, haze: 0.012, gain: 0.91, edge: 0.25, warmth: -0.08 },
  triage: { background: 0x373745, haze: 0.032, gain: 0.92, edge: 0.28, warmth: 0.09 },
  arena: { background: 0x322c34, haze: 0.024, gain: 0.97, edge: 0.23, warmth: 0.025 },
  street: { background: 0x262538, haze: 0.026, gain: 0.88, edge: 0.29, warmth: 0.08 },
  preparation: { background: 0x283241, haze: 0.017, gain: 0.95, edge: 0.24, warmth: 0.11 },
  emblem: { background: 0x2e202f, haze: 0.016, gain: 0.95, edge: 0.3, warmth: 0.17 },
}
type Room = keyof typeof buildSets
type BuiltRoom = Awaited<ReturnType<(typeof buildSets)[Room]>>
const rooms = new Map<Room, BuiltRoom>()
const cast = new Map<string, Cast357>()
let room: BuiltRoom
let actors: Cast357[]
let shadows: ReturnType<typeof floorContact>[] = []
let effects: ReturnType<typeof makeEffects>
let active: Shot357
let performance: Shot357
let direction: (typeof look)[keyof typeof look]
let anatomy: ReturnType<typeof makeOrganCut> | undefined
let plans: Awaited<ReturnType<typeof import('./shipBriefing').makeShipBriefing>> | undefined
let towerBackdrop: T.Texture | undefined
const coverageArchives = new Map<string, T.Texture>()
let coverage: Awaited<ReturnType<typeof makeCoverage>>
let rail: T.CatmullRomCurve3 | undefined
const monitorTransfer = new T.Scene()
const monitorLens = new T.Camera()
const monitorMat = new T.MeshBasicMaterial({
  transparent: true,
  depthWrite: false,
  depthTest: false,
})
monitorTransfer.add(new T.Mesh(new T.PlaneGeometry(2, 2), monitorMat))

async function setTowerBackdrop(picture: string) {
  towerBackdrop = await new T.TextureLoader().loadAsync(picture)
  towerBackdrop.colorSpace = T.SRGBColorSpace
}

async function setCoverageArchive({ key, picture }: { key: string; picture: string }) {
  const media =
    key === '351'
      ? (
          await archiveStills({
            images: [picture.split(',')[1]],
            overlay: 'tower-plume',
            first: 130,
            span: 131,
          })
        )[0]
      : picture.split(',')[1]
  const texture = await new T.TextureLoader().loadAsync('data:image/jpeg;base64,' + media)
  texture.colorSpace = T.SRGBColorSpace
  coverageArchives.set(key, texture)
}

async function load(shot: Shot357) {
  active = shot
  const performanceFrames = shot.coverage?.sourceFrames ?? shot.trimmedFrom
  performance = performanceFrames ? { ...shot, frames: performanceFrames } : shot
  const place = shot.place as Room
  if (shot.beat === 'shipBriefing' && !plans) {
    const { makeShipBriefing } = await import('./shipBriefing')
    plans = await makeShipBriefing(width / aperture)
  }
  if (shot.preparation) {
    const { buildPreparation } = await import('./preparations')
    room = await buildPreparation(shot.preparation)
    direction = look.preparation
  } else {
    room = rooms.get(place) ?? (await buildSets[place]())
    rooms.set(place, room)
    direction = look[place]
  }
  scene.clear()
  if (shot.backdropChapter && !towerBackdrop)
    throw new Error('La prise de la Tour du 351 doit être chargée')
  scene.background = shot.backdropChapter ? towerBackdrop! : new T.Color(direction.background)
  scene.fog = new T.FogExp2(direction.background, direction.haze)
  actors = (shot.actors ?? []).map((cue, index) => {
    const key = `${cue.role}:${cue.pose}:${index}`
    const actor = cast.get(key) ?? makeActor357(cue)
    actor.cue = cue
    cast.set(key, actor)
    return actor
  })
  effects = makeEffects(performance)
  coverage = await makeCoverage(shot, coverageArchives)
  scene.add(room.root, effects.root, ...actors.map((actor) => actor.built.root))
  if (actors.some((actor) => actor.cue.pose === 'sew')) lightSewingScene(scene)
  shadows = place === 'morgue' ? actors.map(floorContact) : []
  for (const shadow of shadows) scene.add(shadow.root)
  if (coverage) scene.add(coverage.root)
  if (shot.address) {
    const { makeShipAccess } = await import('./shipBriefing')
    scene.add(await makeShipAccess(shot.address))
  }
  rail =
    shot.coverage?.via && shot.camera
      ? new T.CatmullRomCurve3(
          [shot.camera.from, ...shot.coverage.via, shot.camera.to].map((p) => new T.Vector3(...p)),
        )
      : undefined
  camera.fov = shot.camera?.fov ?? 38
  camera.updateProjectionMatrix()
}

const target = new T.Vector3()
const cameraTo = new T.Vector3()
const targetTo = new T.Vector3()
function pose(frame: number) {
  const t = performanceTime(shotTime(frame))
  return actors.map((actor) =>
    act357(
      actor,
      { t, seconds: (t * (performance.frames - 1)) / 24, dialogueSeconds: frame / 24 },
      performance,
    ),
  )
}

function shotTime(frame: number) {
  return frame / ((active.trimmedFrom ?? active.frames) - 1)
}

function performanceTime(t: number) {
  if (active.coverage?.kind === 'bungeeRise') return 0.16 * Math.sin(Math.PI * t)
  const phase = active.coverage?.phase
  return phase ? T.MathUtils.lerp(...phase, t) : t
}

function framing(t: number): { layer?: Insert357 } {
  if (active.coverage?.kind === 'callReturn') t = performanceTime(t)
  const cut = active.cuts?.findLast((item) => t >= item.at)
  const marks = cut?.camera ?? active.camera!
  const delay = cut?.at ?? active.cameraDelay ?? 0
  const end = active.cuts?.find((item) => item.at > t)?.at ?? active.cameraDone ?? 1
  const move = T.MathUtils.clamp((t - delay) / (end - delay), 0, 1)
  const travel = 0.65 * move + 0.35 * T.MathUtils.smoothstep(move, 0, 1)
  camera.position.set(...marks.from).lerp(cameraTo.set(...marks.to), travel)
  rail?.getPoint(travel, camera.position)
  target.set(...marks.look).lerp(targetTo.set(...(marks.endLook ?? marks.look)), travel)
  camera.lookAt(target)
  if (marks.fov !== camera.fov) {
    camera.fov = marks.fov
    camera.updateProjectionMatrix()
  }
  return { layer: cut ? cut.layer : active.layer }
}

function imageFor(frame: number, time: number, layer?: Insert357) {
  if (!layer) return scene
  anatomy ??= makeOrganCut()
  anatomy.move(layer, frame, time)
  return anatomy.scene
}

function grade357(t: number, layer?: Insert357) {
  grade.uniforms.uExposure.value = layer ? 1.06 : direction.gain
  grade.uniforms.uVignette.value = direction.edge
  grade.uniforms.uWarmth.value = layer ? 0.08 : direction.warmth
  const end = active.beat ? active.beat === 'spider' : active.id === '357.20'
  grade.uniforms.uDarken.value = end ? T.MathUtils.smoothstep(t, 0.78, 0.997) : 0
  if (active.coverage?.kind === 'eyeToChest')
    grade.uniforms.uDarken.value = 0.21 * (1 - T.MathUtils.smoothstep(t, 0.14, 0.53))
  const flash = { newsBlast: 0.26, memoryBlast: 0.72 }[active.beat as 'newsBlast' | 'memoryBlast']
  grade.uniforms.uFlare.value = flash ? 1.5 * Math.exp(-Math.pow((t - flash) / 0.049, 2)) : 0
  if (active.revision === 7 && active.place === 'arena' && !layer) {
    grade.uniforms.uExposure.value = active.beat === 'newsBlast' ? 0.85 : 0.75
    grade.uniforms.uWarmth.value = -0.07
    grade.uniforms.uVignette.value = 0.3
  }
}

function render(frame: number) {
  const t = shotTime(frame)
  const phase = performanceTime(t)
  const { layer } = framing(t)
  room.move(
    performance,
    active.coverage?.kind === 'windshield' || active.coverage?.kind === 'stairwell' ? t : phase,
  )
  pose(frame)
  if (active.revision === 7) stageV7(actors, { shot: performance, t: phase })
  for (const actor of actors) actor.articulate?.()
  for (const shadow of shadows) shadow.move(phase)
  effects.frame(actors, phase)
  presentNen(actors, performance, phase)
  if (coverage?.move) {
    coverage.move({ actors, camera, target, t })
    camera.lookAt(target)
    if (active.coverage?.kind === 'eyeToChest')
      camera.rotateZ(0.51 * (1 - T.MathUtils.smoothstep(t, 0.13, 0.55)))
  }
  const briefing = active.beat === 'shipBriefing' && plans?.at(frame / 24) ? plans : undefined
  renderer.setRenderTarget(image)
  renderer.setViewport(0, 0, width, aperture)
  renderer.setScissorTest(false)
  renderer.render(briefing?.scene ?? imageFor(frame, t, layer), briefing?.camera ?? camera)
  if (coverage?.film && coverage.transfer) {
    const opacity = coverage.transfer(t)
    if (opacity > 0) {
      monitorMat.map = coverage.film
      monitorMat.needsUpdate = !monitorMat.version
      monitorMat.opacity = opacity
      renderer.autoClear = false
      renderer.render(monitorTransfer, monitorLens)
      renderer.autoClear = true
    }
  }
  grade357(t, layer)
  if (briefing) {
    grade.uniforms.uExposure.value = 1
    grade.uniforms.uVignette.value = 0.025
    grade.uniforms.uWarmth.value = 0
  }
  const archiveMix = coverage?.transfer?.(t) ?? 0
  if (archiveMix > 0) {
    grade.uniforms.uExposure.value = T.MathUtils.lerp(grade.uniforms.uExposure.value, 1, archiveMix)
    grade.uniforms.uVignette.value *= 1 - archiveMix
    grade.uniforms.uWarmth.value *= 1 - archiveMix
  }
  renderer.setRenderTarget(null)
  renderer.clear()
  renderer.setViewport(0, bars, width, aperture)
  renderer.setScissor(0, bars, width, aperture)
  renderer.setScissorTest(true)
  renderer.render(grade.scene, grade.camera)
  renderer.setScissorTest(false)
}

const config: VideoEncoderConfig = {
  codec: 'avc1.420028',
  width,
  height,
  framerate: 24,
  bitrate: Number(query.get('br')) || 6_500_000,
  latencyMode: 'realtime',
  avc: { format: 'annexb' },
}

function base64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  let data = ''
  for (let i = 0; i < bytes.length; i += 32768)
    data += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return btoa(data)
}

async function exportTroupeModel(role: 'machi' | 'shalnark' | 'kortopi') {
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js')
  const model = makeTroupeFigure(role)
  model.animate(0, 'idle')
  model.rig.figure.name = role
  const data = await new GLTFExporter().parseAsync(model.rig.figure, {
    binary: true,
    onlyVisible: true,
  })
  if (!(data instanceof ArrayBuffer)) throw new TypeError('Le modèle doit être exporté en GLB')
  return base64(data)
}

async function encodeFrames(
  length: number,
  frameAt: (index: number) => VideoFrame | Promise<VideoFrame>,
) {
  const packets: Uint8Array[] = []
  let fault: Error | undefined
  let timestampMismatch = false
  const encoder = new VideoEncoder({
    output(chunk) {
      if (chunk.timestamp !== stamp(packets.length).timestamp) timestampMismatch = true
      const data = new Uint8Array(chunk.byteLength)
      chunk.copyTo(data)
      packets.push(data)
    },
    error(error) {
      fault = error
    },
  })
  encoder.configure(config)
  for (let index = 0; index < length; index++) {
    while (encoder.encodeQueueSize > 6 && !fault)
      await new Promise((resolve) => setTimeout(resolve, 2))
    if (fault) throw fault
    const frame = await frameAt(index)
    encoder.encode(frame, { keyFrame: index % 96 === 0 })
    frame.close()
  }
  await encoder.flush()
  encoder.close()
  if (fault) throw fault
  if (packets.length !== length || timestampMismatch)
    throw new Error(`Encodage incomplet : ${packets.length}/${length} images`)
  return new Blob(packets).arrayBuffer().then(base64)
}

function stamp(index: number) {
  return { timestamp: Math.round((index * 1e6) / 24) }
}

function encode() {
  return encodeFrames(active.frames, (index) => {
    render(index)
    return new VideoFrame(renderer.domElement, stamp(index))
  })
}

type ArchiveOverlay = 'tower-plume'

function archivePlayback(overlay?: ArchiveOverlay) {
  const picture = new T.Texture()
  picture.colorSpace = T.SRGBColorSpace
  picture.flipY = false
  const geometry = new T.PlaneGeometry(2, 2)
  const material = new T.MeshBasicMaterial({ map: picture })
  const playback = new T.Scene()
  const lens = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 3)
  lens.position.z = 1
  playback.add(new T.Mesh(geometry, material))
  const plume = overlay === 'tower-plume' ? makeTowerPlume() : undefined
  if (plume) playback.add(plume.mesh)
  renderer.setRenderTarget(null)
  renderer.setScissorTest(false)
  renderer.setViewport(0, 0, width, height)
  return {
    async draw(image: string, t: number) {
      const bytes = Uint8Array.from(atob(image), (character) => character.charCodeAt(0))
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }), {
        imageOrientation: 'flipY',
      })
      try {
        picture.image = bitmap
        picture.needsUpdate = true
        plume?.draw(t)
        renderer.render(playback, lens)
      } finally {
        bitmap.close()
      }
    },
    dispose() {
      plume?.dispose()
      picture.dispose()
      material.dispose()
      geometry.dispose()
    },
  }
}

async function encodeArchive({ images, overlay }: { images: string[]; overlay?: ArchiveOverlay }) {
  const media = archivePlayback(overlay)
  try {
    return await encodeFrames(images.length, async (index) => {
      await media.draw(images[index], index / Math.max(1, images.length - 1))
      return new VideoFrame(renderer.domElement, stamp(index))
    })
  } finally {
    media.dispose()
  }
}

async function archiveStills(task: {
  images: string[]
  overlay?: ArchiveOverlay
  first: number
  span: number
}) {
  const media = archivePlayback(task.overlay)
  try {
    const result: string[] = []
    for (const [index, image] of task.images.entries()) {
      await media.draw(image, (task.first + index) / task.span)
      result.push(renderer.domElement.toDataURL('image/jpeg', 0.94).split(',')[1])
    }
    return result
  } finally {
    media.dispose()
  }
}

Object.assign(window, {
  chapter357: {
    load,
    encode,
    encodeArchive,
    archiveStills,
    exportTroupeModel,
    setTowerBackdrop,
    setCoverageArchive,
    supported: async () =>
      typeof VideoEncoder !== 'undefined' &&
      (await VideoEncoder.isConfigSupported(config)).supported,
    contacts: () => {
      const index = actors.findIndex((actor) => actor.cue.role === 'hisoka')
      if (index === -1) return []
      const { built, cue } = actors[index]
      return Array.from({ length: active.frames }, (_, frame) => {
        const support = pose(frame)[index]
        if (active.revision === 7)
          stageV7(actors, { shot: performance, t: performanceTime(shotTime(frame)) })
        const pelvis = built.rig.pelvis.getWorldPosition(new T.Vector3()).toArray()
        const feet = built.joints.feet.map((foot) =>
          foot.getWorldPosition(new T.Vector3()).toArray(),
        )
        return { ...support, frame, pelvis, feet, bodyGap: measureHisoka(built, cue, active.place) }
      })
    },
    positions: (frame: number) => {
      render(frame)
      const world = (joint: T.Object3D) => joint.getWorldPosition(new T.Vector3()).toArray()
      return actors.map(({ cue, built }) => ({
        role: cue.role,
        head: world(built.rig.head),
        torso: world(built.rig.torso),
        pelvis: world(built.rig.pelvis),
        hands: built.joints.hands.map(world),
        feet: built.joints.feet.map(world),
      }))
    },
    jpeg: (frame: number) => {
      render(frame)
      return renderer.domElement.toDataURL('image/jpeg', 0.93).split(',')[1]
    },
  },
})
