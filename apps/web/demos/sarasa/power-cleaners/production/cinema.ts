import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { cues, type Cue } from './edit'
import {
  orbitExtension,
  prologueCues,
  prologueRange,
  clipProgress,
  type PrologueCue,
} from './prologue-edit'
import { openingLayout, openingActors, type PrologueMotion } from './tour-prologue'
import { orbitTank } from './tour-orbit'
import { energizeCard } from './tour-card-camera'
import { groupCamera, groupActionTime, groupStartTime } from './tour-group-camera'
import { part } from './tour-pose'
import { remixCues, finaleCues } from './tour-remix-edit'
import { mangaCues } from './tour-manga-edit'
import { mangaActors, mangaCamera } from './tour-manga'
import { finaleActors, finaleCamera } from './tour-finale'
import { remixActors, remixCamera } from './tour-remix-scenes'
import { codaActors, codaCamera, codaTitle } from './tour-coda'
import { codaCues, codaSource } from './tour-coda-edit'
import { revisedCues, revisedTime } from './tour-revision-edit'
import { revisionActors, revisionCamera, revisionOverlay } from './tour-revision'
import { v3Actors, v3Camera, v3Cues, v3Source, v3Title } from './tour-v3'
import { isV4Take, v4Actors, v4Camera } from './tour-v4'
import { isV5Take, v5Actors, v5Camera } from './tour-v5'
import { v5Portrait } from './tour-v5-portraits'
import { isV6Take, skipOldPortrait, v6Actors, v6Camera, v6Portrait } from './tour-v6'
import { relayCamera, relayCleanup } from './tour-v7-relay'
import { relayCloseup } from './tour-v8-relay-camera'
import { v9Actors, v9Camera, v9Cues, v9Reference, witnessId } from './tour-v9'
import { axisY, collectMotion, type Motion } from './cinema-motion'
import { disposeScene, fuseBackdrop, groupSky } from './cinema-backdrop'
import { cropPanel, editorial, frameReferenceCard } from './cinema-editorial'

interface Row {
  id: string
  file: string
  camera: { eye: [number, number, number]; target: [number, number, number]; fov: number }
  lighting: {
    backgroundHex: number
    ambientSky: number
    ambientGround: number
    ambientIntensity: number
  }
}

const dimensions = new URLSearchParams(location.search)

export const tourOpening = dimensions.has('tour-opening')

const tourMode = dimensions.get('tour-opening')

const v9 = tourMode === 'v9'

const v8 = v9 || tourMode === 'v8'

const v7 = v8 || tourMode === 'v7'

const v6 = tourMode === 'v6' || v7

const v5 = tourMode === 'v5' || v6

const v4 = tourMode === 'v4' || v5

const v3 = tourMode === 'v3' || v4

const revision = tourMode === 'revision' || v3

const manga = tourMode === 'manga' || revision

const remix = tourMode === 'remix' || manga

const finale = tourMode === 'finale'

const coda = tourMode === 'coda'

const activeCues: PrologueCue[] = v9
  ? v9Cues
  : v3
    ? v3Cues
    : revision
      ? revisedCues
      : coda
        ? codaCues
        : manga
          ? mangaCues
          : finale
            ? finaleCues
            : remix
              ? remixCues
              : tourOpening
                ? prologueCues
                : cues

export const width = Number(dimensions.get('width')) || 1280

export const height = (width * 9) / 16

export const renderer = new T.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
})

renderer.setSize(width, height)

renderer.toneMapping = T.ACESFilmicToneMapping

renderer.toneMappingExposure = 1.12

renderer.outputColorSpace = T.SRGBColorSpace

const surface = document.createElement('canvas')

surface.width = width

surface.height = height

surface.style.display = 'block'

document.body.append(surface)

export const ctx = surface.getContext('2d')!

const loader = new GLTFLoader()

const manifest = await fetch('/production-media/inventaire.json').then((r) => {
  if (!r.ok) throw new Error('Inventaire de production inaccessible')
  return r.json() as Promise<{ scenes: Row[] }>
})

const rows = new Map(manifest.scenes.map((row) => [row.id, row]))

export const camera = new T.PerspectiveCamera(42, width / height, 0.023, 180)

export const clamp = T.MathUtils.clamp

interface LoadedShot {
  row: Row
  scene: T.Scene
  animate: Motion[]
  effects: PrologueMotion[]
}

const cached = new Map<string, LoadedShot>()

function stageTourActors(
  { scene, id, camera }: { scene: T.Scene; id: string; camera: T.PerspectiveCamera },
  effects: PrologueMotion[],
) {
  openingActors(scene, id, { camera, effects })
  if (remix) remixActors({ scene, id, camera, effects, revision })
  if (finale) finaleActors({ scene, id, effects })
  if (coda || codaSource.has(id)) codaActors({ scene, id, effects })
  if (manga) mangaActors({ scene, id: v3Source.get(id) ?? id, effects })
  if (revision) revisionActors({ scene, id, effects })
  const previousPortrait = !v6 || !skipOldPortrait(id)
  if (v5 && previousPortrait) v5Portrait(scene, id, effects)
  if (v3 && previousPortrait) v3Actors({ scene, id, effects })
  if (v6) v6Portrait(scene, id, effects)
}

async function setup(id: string) {
  const prior = cached.get(id)
  if (prior) {
    cached.delete(id)
    cached.set(id, prior)
    return prior
  }
  if (cached.size >= 2) {
    const oldest = cached.keys().next().value as string
    disposeScene(cached.get(oldest)!.scene)
    cached.delete(oldest)
  }
  const source = rows.get(
    v3Source.get(id) ??
      codaSource.get(id) ??
      (id === witnessId ? 'P1-05' : id === 'P3-10' ? 'P3-08' : id),
  )
  if (!source) throw new Error(`Case manquante ${id}`)
  const gltf = await loader.loadAsync('/production-media/' + source.file)
  const scene = new T.Scene()
  scene.add(gltf.scene)
  scene.background = groupSky(source.lighting.backgroundHex)
  scene.fog = new T.FogExp2(new T.Color(source.lighting.backgroundHex), 0.012)
  scene.add(
    new T.HemisphereLight(
      source.lighting.ambientSky,
      source.lighting.ambientGround,
      source.lighting.ambientIntensity,
    ),
  )
  scene.updateMatrixWorld(true)
  scene.userData.finalCut = v3
  scene.userData.v6 = v6
  scene.userData.v9 = v9
  let row = source
  let effects: PrologueMotion[] = []
  if (tourOpening) {
    const staged = openingLayout(scene, id, { layout: source.camera, aspect: camera.aspect })
    effects = staged.effects
    row = { ...source, id, camera: staged.layout }
    if (v7 && id === 'P3-10') effects.push(relayCleanup(scene, v8))
    else if (v6 && isV6Take(id)) v6Actors(scene, id, effects)
    else if (v5 && isV5Take(id)) v5Actors(scene, id, effects)
    else if (v4 && isV4Take(id)) {
      v4Actors(scene, id, effects)
      if (v5) v5Portrait(scene, id, effects)
    } else stageTourActors({ scene, id, camera: staged.camera }, effects)
  }
  if (v9) v9Actors(scene, id, effects)
  fuseBackdrop(scene)
  const animate = collectMotion(scene, row.id)
  const shot = { row, scene, animate, effects }
  cached.set(id, shot)
  return shot
}

function driveCamera(row: Row, cue: Cue, { p, t }: { p: number; t: number }) {
  const base = new T.Vector3(...row.camera.eye)
  const target = new T.Vector3(...row.camera.target)
  const direction = base.clone().sub(target)
  const lateral = new T.Vector3().crossVectors(axisY, direction).normalize()
  const eased = 0.5 - 0.5 * Math.cos(p * Math.PI)
  const scale = direction.length()
  if (cue.move === 'push' || cue.move === 'pull') {
    base.addScaledVector(direction, (cue.move === 'push' ? 1 : -1) * lerp(0.043, -0.063, eased))
    base.addScaledVector(lateral, scale * lerp(-0.036, 0.025, eased))
  } else if (cue.move === 'fly') {
    direction.applyAxisAngle(axisY, lerp(-0.092, 0.106, eased))
    base.copy(target).add(direction)
    base.y += scale * lerp(-0.034, 0.058, eased)
  } else {
    base.addScaledVector(
      lateral,
      scale * (cue.move === 'right' ? 1 : -1) * lerp(-0.1, 0.068, eased),
    )
    base.addScaledVector(direction, lerp(0.039, -0.03, eased))
  }
  if (/P2-0[3467]|P1-0[359]|P3-0[24578]/.test(row.id)) {
    base.y += Math.sin(t * 18.6) * scale * 0.0028
    target.y += Math.sin(t * 22.2) * scale * 0.0011
  }
  if (tourOpening) {
    base.lerp(new T.Vector3(...row.camera.eye), 0.58)
    target.lerp(new T.Vector3(...row.camera.target), 0.58)
  }
  camera.position.copy(base)
  camera.fov = row.camera.fov * (cue.name && cue.move !== 'pull' ? 0.92 : 1)
  camera.lookAt(target)
  camera.updateProjectionMatrix()
}

export const lerp = T.MathUtils.lerp

export const shade = ctx.createRadialGradient(
  width * 0.49,
  height * 0.45,
  width * 0.23,
  width * 0.52,
  height * 0.48,
  width * 0.66,
)

shade.addColorStop(0, '#1a142200')

shade.addColorStop(1, '#0e1327a0')

export const particles = document.createElement('canvas')

particles.width = 256

particles.height = 144

const grainCtx = particles.getContext('2d')!

const grainMap = grainCtx.createImageData(256, 144)

let seed = 1171

for (let i = 0; i < grainMap.data.length; i += 4) {
  seed = (1664525 * seed + 1013904223) >>> 0
  const level = seed % 2 ? 249 : 8
  grainMap.data.set([level, level, level, seed % 24], i)
}

grainCtx.putImageData(grainMap, 0, 0)

async function drawShot(cue: PrologueCue, t: number, panel = false) {
  const reference = v9 ? v9Reference(cue) : cue
  const phase = clipProgress(reference, t)
  const { scene, row, animate, effects } = await setup(panel ? cue.panel! : cue.id)
  const effectPhase = panel && cue.panel === 'P3-02' ? 1 : phase
  const elapsed = t - reference.start
  const followArmor = panel && cue.panel !== 'P3-02'
  const armorLead = followArmor
    ? cue.start - activeCues.find((step) => step.id === cue.panel)!.start
    : 0
  for (const motion of animate) motion(elapsed, phase)
  for (const effect of effects)
    effect(
      effectPhase,
      revision
        ? revisedTime(row.id, elapsed + armorLead)
        : tourOpening
          ? groupActionTime(cue, elapsed + armorLead)
          : elapsed + armorLead,
    )
  camera.clearViewOffset()
  if (tourOpening && row.id === 'P2-04' && cue.start === 0) orbitTank(camera, phase)
  else {
    driveCamera(row, cue, { p: phase, t: tourOpening ? t - orbitExtension : t })
    if (tourOpening)
      (cue.start >= groupStartTime ? groupCamera : energizeCard)({
        id: row.id,
        camera,
        scene,
        phase,
        time: elapsed,
        panel,
      })
    if (tourOpening && row.id === 'P3-05') {
      const dodge = T.MathUtils.smoothstep(phase, 0.45, 0.92)
      const jolt = Math.sin(elapsed * 56) * dodge * (1 - 0.62 * phase)
      camera.position.x -= 0.32 * dodge + jolt * 0.026
      camera.rotateZ(-0.085 * dodge + jolt * 0.03)
    } else if (tourOpening && row.id === 'P3-02' && !panel) {
      camera.rotateZ(0.13 * Math.sin(Math.PI * phase) - 0.04 * phase)
      camera.fov += 4 * (1 - phase)
      camera.updateProjectionMatrix()
    }
  }
  const portrait = panel && cue.name && ['P3-02', 'P3-04', 'P1-07', 'P1-03'].includes(row.id)
  if (tourOpening && portrait) {
    camera.updateMatrixWorld(true)
    const hero = part(scene, 'clean-' + cue.name!.toLowerCase() + '-armor')!
    const projected = part(hero, 'head')!.getWorldPosition(new T.Vector3()).project(camera)
    const zoom = 1.15
    camera.setViewOffset(
      width,
      height,
      width * ((projected.x + 1) * 0.5 - 0.58 / zoom),
      height * ((1 - projected.y) * 0.5 - 0.37 / zoom),
      width / zoom,
      height / zoom,
    )
  } else frameReferenceCard(cue, t, panel)
  if (remix && !panel) remixCamera({ id: row.id, camera, phase, time: elapsed, scene })
  if (finale) finaleCamera({ id: row.id, camera, phase, time: elapsed })
  if (manga && !panel) mangaCamera({ id: row.id, camera, phase, time: elapsed })
  if (codaSource.has(row.id)) codaCamera({ id: row.id, camera, phase, time: elapsed })
  if (revision && !panel) revisionCamera({ id: row.id, scene, camera, phase, time: elapsed })
  if (v3 && !panel) v3Camera({ id: row.id, scene, camera, phase, time: elapsed })
  if (v4) v4Camera({ id: row.id, camera, phase, panel })
  if (v5) v5Camera({ id: row.id, camera, phase, panel })
  if (v6) v6Camera({ id: row.id, camera, phase })
  if (v9) v9Camera({ id: row.id, scene, camera, phase, time: elapsed })
  else if (v7 && row.id === 'P3-10') (v8 ? relayCloseup : relayCamera)(camera, phase)
  renderer.render(scene, camera)
}

async function jpeg(time: number) {
  const cue = activeCues.find((step) => time < step.stop) ?? activeCues[activeCues.length - 1]
  const t = clamp(time, cue.start, cue.stop)
  await drawShot(cue, t)
  ctx.drawImage(renderer.domElement, 0, 0, width, height)
  if (cue.panel && t >= cue.splitStart!) {
    await drawShot(cue, t, true)
    cropPanel(cue, t)
  }
  editorial(cue, t)
  if (revision) revisionOverlay(ctx, cue.id, t - cue.start)
  if (v3) v3Title(ctx, t)
  else if (cue.id === 'P4-05') codaTitle(ctx, t - cue.start - (revision ? 3 / 24 : 0))
  return surface.toDataURL('image/jpeg', 0.94).split(',')[1]
}

Object.assign(window, {
  cleanersCinema: {
    jpeg,
    cues: activeCues,
    introExtension: tourOpening ? orbitExtension : 0,
    range:
      finale || coda
        ? { start: activeCues[0].start, stop: activeCues.at(-1)!.stop }
        : remix
          ? { start: 0, stop: activeCues.at(-1)!.stop }
          : tourOpening
            ? prologueRange(dimensions.get('tour-opening'))
            : { start: 0, stop: activeCues.at(-1)!.stop },
  },
})
