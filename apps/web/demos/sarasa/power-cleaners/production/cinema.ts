import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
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
type Motion = (seconds: number, phase: number) => void
const dimensions = new URLSearchParams(location.search)
const tourOpening = dimensions.has('tour-opening')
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
const activeCues: PrologueCue[] = v9 ? v9Cues : v3 ? v3Cues : revision ? revisedCues : coda ? codaCues : manga
  ? mangaCues
  : finale
    ? finaleCues
    : remix
      ? remixCues
      : tourOpening
        ? prologueCues
        : cues
const width = Number(dimensions.get('width')) || 1280
const height = (width * 9) / 16
const renderer = new T.WebGLRenderer({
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
const ctx = surface.getContext('2d')!
const loader = new GLTFLoader()
const manifest = await fetch('/production-media/inventaire.json').then((r) => {
  if (!r.ok) throw new Error('Inventaire de production inaccessible')
  return r.json() as Promise<{ scenes: Row[] }>
})
const rows = new Map(manifest.scenes.map((row) => [row.id, row]))
const camera = new T.PerspectiveCamera(42, width / height, 0.023, 180)
const axisX = new T.Vector3(1, 0, 0)
const axisY = new T.Vector3(0, 1, 0)
const axisZ = new T.Vector3(0, 0, 1)
const clamp = T.MathUtils.clamp
interface LoadedShot {
  row: Row
  scene: T.Scene
  animate: Motion[]
  effects: PrologueMotion[]
}
const cached = new Map<string, LoadedShot>()

function groupSky(color: number) {
  const bg = document.createElement('canvas')
  bg.width = 512
  bg.height = 288
  const p = bg.getContext('2d')!
  const base = new T.Color(color)
  const tint = (value: number, amount: number) =>
    base.clone().lerp(new T.Color(value), amount).getStyle(T.SRGBColorSpace)
  const gradient = p.createLinearGradient(0, 0, 0, bg.height)
  gradient.addColorStop(0, tint(0x10213e, 0.3))
  gradient.addColorStop(0.52, tint(0xe5a18e, 0.27))
  gradient.addColorStop(1, tint(0xd5a38c, 0.38))
  p.fillStyle = gradient
  p.fillRect(0, 0, bg.width, bg.height)
  const canvasTexture = new T.CanvasTexture(bg)
  canvasTexture.colorSpace = T.SRGBColorSpace
  return canvasTexture
}

function fuseBackdrop(scene: T.Scene) {
  const districts: T.Object3D[] = []
  scene.traverse((node) => {
    if (node.name === 'quartier-industriel-en-gradins') districts.push(node)
  })
  for (const district of districts) {
    const bins = new Map<T.Material, T.Mesh[]>()
    const frame = new T.Matrix4().copy(district.matrixWorld).invert()
    district.traverse((node) => {
      if (
        !(node instanceof T.Mesh) ||
        Array.isArray(node.material) ||
        node.material.transparent ||
        !node.visible
      )
        return
      const meshes = bins.get(node.material) ?? []
      meshes.push(node)
      bins.set(node.material, meshes)
    })
    for (const [material, meshes] of bins) {
      if (meshes.length < 2) continue
      const buffers = meshes.map((node) => {
        const local = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone()
        local.applyMatrix4(new T.Matrix4().multiplyMatrices(frame, node.matrixWorld))
        return local
      })
      const geometry = mergeGeometries(buffers)
      buffers.forEach((buffer) => buffer.dispose())
      if (!geometry) continue
      geometry.computeBoundingSphere()
      const shell = new T.Mesh(geometry, material)
      shell.name = 'arriere-plan-assemble'
      district.add(shell)
      meshes.forEach((node) => node.removeFromParent())
    }
  }
}

function limb(person: T.Object3D, name: string) {
  let result: T.Object3D | undefined
  person.traverse((part) => {
    if (!result && (part.name === name || part.name.replace(/_\d+$/, '') === name)) result = part
  })
  return result
}

function collectMotion(scene: T.Scene, id: string) {
  const action: Motion[] = []
  const people: T.Object3D[] = []
  const running = id === 'P2-03' || id === 'P3-07'
  const jumping = ['P1-03', 'P3-02', 'P3-04'].includes(id)
  const riding = id === 'P1-09'
  const confined = ['P1-01', 'P2-02', 'P2-05', 'P3-06'].includes(id)
  const scalePart = (node: T.Object3D, k: number, baseline: T.Vector3) =>
    node.scale.copy(baseline).multiplyScalar(k)
  function turn(node: T.Object3D, axis: T.Vector3, speed: number, amplitude = 0, phase = 0) {
    const base = node.quaternion.clone()
    const delta = new T.Quaternion()
    action.push((t) =>
      node.quaternion
        .copy(base)
        .multiply(
          delta.setFromAxisAngle(
            axis,
            amplitude ? Math.sin(t * speed + phase) * amplitude : t * speed,
          ),
        ),
    )
  }
  scene.traverse((node) => {
    const name = node.name
    if (/^clean-(red|pink|blue|yellow|green|purple|orange)-(armor|civil)(_[0-9]+)?$/.test(name))
      people.push(node)
    if (name.startsWith('rotor-mobile')) turn(node, axisZ, 0.62)
    if (name.startsWith('cage-rotor')) turn(node, axisX, 1.34, 0.31)
    if (name.startsWith('cyclone-ferraille')) turn(node, axisY, 1.02)
    if (name.startsWith('roller-brush')) turn(node, axisX, 5.6)
    if (name.startsWith('bras-de-grue') || name.startsWith('fleche-superieure-articulee'))
      turn(node, axisY, 0.91, 0.14)
    if (name.startsWith('balayeuse-annulaire-suspendue')) turn(node, axisY, 1.82)
    if (name.startsWith('rotary-control')) turn(node, axisZ, 2, 0.56, -0.88)
    if (name.startsWith('rotating-drum')) turn(node, axisX, -7.2)
    if (riding && name.startsWith('wheel-')) turn(node, axisY, 9.0)
    if (name.startsWith('fx-')) {
      const base = node.scale.clone()
      const position = node.position.clone()
      if (name.startsWith('fx-water') || name.startsWith('fx-smoke')) turn(node, axisZ, 0.73)
      action.push((t) => {
        scalePart(node, 1 + 0.065 * Math.sin(t * 7.9), base)
        node.position.copy(position)
        node.position.y += 0.043 * Math.sin(t * 6.6)
      })
    }
    if (name.startsWith('poussiere') || name.startsWith('masse-de-nuages')) {
      const position = node.position.clone()
      action.push((t) => {
        node.position.x = position.x + t * 0.19
      })
    }
    if (name.startsWith('étincelle') || name.startsWith('etincelle')) {
      const v = node.position.clone()
      const seed = 0.5 + (Math.abs(v.x * 12.313 + v.z * 2.35) % 1)
      action.push((t) => {
        const cycle = (t * (1.07 + seed) * 1.6 + seed) % 1
        node.position.copy(v)
        node.position.y += cycle * 0.42
        node.position.x += v.x * cycle * 0.19
        node.position.z += v.z * cycle * 0.19
        node.visible = cycle < 0.59 + seed * 0.19
      })
    }
  })
  people.forEach((person, index) => {
    const rest = person.position.clone()
    const tilt = person.quaternion.clone()
    const yaw = person.rotation.y
    const delta = new T.Quaternion()
    const forward = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    const localX = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw))
    action.push((t, p) => {
      const rhythm = t * 12.55 + index * 0.93
      person.position.copy(rest)
      person.quaternion.copy(tilt)
      if (running) {
        person.position
          .addScaledVector(forward, (p - 0.32) * 0.74)
          .addScaledVector(localX, Math.sin(rhythm) * 0.03)
        person.position.y += 0.082 * (1 - Math.cos(rhythm * 2))
        person.quaternion.multiply(delta.setFromAxisAngle(axisZ, 0.075 * Math.sin(rhythm)))
      } else if (jumping) {
        person.position.addScaledVector(forward, (p - 0.29) * 0.59)
        person.position.y += 0.24 * Math.sin(Math.PI * p)
        person.quaternion.multiply(delta.setFromAxisAngle(axisZ, (p - 0.42) * 0.23))
      } else if (!confined) {
        person.position.y += Math.sin(t * 4.3 + index) * 0.015
        person.quaternion.multiply(delta.setFromAxisAngle(axisZ, Math.sin(t * 3.4 + index) * 0.024))
      }
    })
    const head = limb(person, 'head')
    if (head) turn(head, axisY, confined ? 3.5 : 2.6, confined ? 0.022 : 0.068, index * 0.51)
    for (const [i, name] of [
      'shoulder-left',
      'shoulder-right',
      'hip-left',
      'hip-right',
      'elbow-left',
      'elbow-right',
      'knee-left',
      'knee-right',
    ].entries()) {
      const joint = limb(person, name)
      if (!joint) continue
      const magnitude = running ? (i < 4 ? 0.6 : 0.25) : jumping ? 0.17 : confined ? 0 : 0.036
      if (magnitude)
        turn(
          joint,
          axisX,
          running ? 12.55 : 6.4,
          magnitude,
          (i % 2) * Math.PI + index * 0.93 + (i >= 2 && i < 4 ? Math.PI : 0),
        )
    }
    person.traverse((child) => {
      if (!/^face-eye(?:-base)?-(left|right)(?:_\d+)?$/.test(child.name)) return
      const scale = child.scale.y
      action.push((t) => {
        const blink = Math.max(0, 1 - Math.abs(t - 0.82 - index * 0.069) / 0.098)
        child.scale.y = scale * (1 - 0.91 * blink)
      })
    })
  })
  if (id === 'P2-07') {
    const machine = scene.getObjectByName('grue-balayeuse-monumentale')
    if (machine) turn(machine, axisZ, 2.1, 0.035)
  }
  if (id === 'P3-05' && !tourOpening) {
    const monster = scene.getObjectByName('grafino-empilement-ferraille')
    if (monster) {
      for (const side of ['left', 'right']) {
        const claw = monster.getObjectByName('shoulder-' + side)
        if (claw) turn(claw, axisX, 3.8, 0.29, side === 'left' ? 0.16 : 1.04)
      }
      const baseline = monster.position.clone()
      action.push((_, p) => {
        monster.position.copy(baseline)
        monster.position.z += p * 0.36
      })
    }
  }
  return action
}

function disposeScene(scene: T.Scene) {
  const textures = new Set<T.Texture>()
  const geometries = new Set<T.BufferGeometry>()
  const materials = new Set<T.Material>()
  scene.traverse((part) => {
    if (part instanceof T.Mesh || part instanceof T.Line) geometries.add(part.geometry)
    if (!(part instanceof T.Mesh || part instanceof T.Line || part instanceof T.Sprite)) return
    for (const material of Array.isArray(part.material) ? part.material : [part.material])
      materials.add(material)
  })
  if (scene.background instanceof T.Texture) textures.add(scene.background)
  materials.forEach((material) => {
    if ('map' in material && material.map instanceof T.Texture) textures.add(material.map)
    material.dispose()
  })
  geometries.forEach((geo) => geo.dispose())
  textures.forEach((texture) => texture.dispose())
}

function stageTourActors(
  { scene, id, camera }: { scene: T.Scene; id: string; camera: T.PerspectiveCamera },
  effects: PrologueMotion[],
) {
  openingActors(scene, id, camera, effects)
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
  const source = rows.get(v3Source.get(id) ?? codaSource.get(id) ?? (id === witnessId ? 'P1-05' : id === 'P3-10' ? 'P3-08' : id))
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
    const staged = openingLayout(scene, id, source.camera, camera.aspect)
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

function driveCamera(row: Row, cue: Cue, p: number, t: number) {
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

const lerp = T.MathUtils.lerp
const shade = ctx.createRadialGradient(
  width * 0.49,
  height * 0.45,
  width * 0.23,
  width * 0.52,
  height * 0.48,
  width * 0.66,
)
shade.addColorStop(0, '#1a142200')
shade.addColorStop(1, '#0e1327a0')
const particles = document.createElement('canvas')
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

function editorial(cue: Cue, t: number) {
  const since = t - cue.start
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, width, height)
  ctx.globalAlpha = 0.22
  ctx.drawImage(particles, 0, 0, width, height)
  ctx.globalAlpha = 1
  if (cue.color && since < 0.17) {
    ctx.globalAlpha = 0.27 * (1 - since / 0.17) ** 1.6
    ctx.fillStyle = '#' + cue.color
    ctx.fillRect(0, 0, width, height)
    ctx.globalAlpha = 1
  }
  if (cue.name) {
    const opening = Math.min(1, since / 0.21)
    const closing = tourOpening ? 1 : Math.min(1, (cue.stop - t) / 0.1)
    const scale = width / 1280
    const x = (tourOpening ? 76 - 260 * (1 - opening) ** 2 : 52 - 211 * (1 - opening) ** 2) * scale
    const y = height * 0.784
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    ctx.globalAlpha = closing
    ctx.font = '76px Impact, Arial Black, sans-serif'
    const barWidth = Math.max(374, ctx.measureText(cue.name).width + 154)
    ctx.fillStyle = '#171d2d'
    ctx.beginPath()
    ctx.moveTo(-26, 5)
    ctx.lineTo(barWidth + 26, -14)
    ctx.lineTo(barWidth - 10, 89)
    ctx.lineTo(-53, 100)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#' + cue.color
    ctx.fillRect(-28, 3, 7, 92)
    ctx.fillStyle = '#fff0cc'
    ctx.font = 'italic 900 29px Arial, sans-serif'
    ctx.fillText('CLEAN', 8, 44)
    ctx.font = '76px Impact, Arial Black, sans-serif'
    ctx.fillText(cue.name, 123, 62)
    ctx.restore()
  }
  if (cue.title) {
    const entrance = Math.min(1, since / 0.35)
    ctx.save()
    ctx.globalAlpha = entrance
    ctx.translate(width * 0.5, height * 0.51)
    const scale = width / 1280
    ctx.scale(scale * (0.86 + 0.14 * entrance), scale * (0.86 + 0.14 * entrance))
    const stroke = '#101b30'
    ctx.lineJoin = 'round'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 15
    ctx.strokeStyle = stroke
    ctx.font = '101px Impact, Arial Black, sans-serif'
    ctx.strokeText('POWER', 0, -60)
    ctx.fillStyle = '#fff1cc'
    ctx.fillText('POWER', 0, -60)
    ctx.font = '118px Impact, Arial Black, sans-serif'
    ctx.strokeText('CLEANERS', 0, 49)
    ctx.fillStyle = '#ffbf5d'
    ctx.fillText('CLEANERS', 0, 49)
    ctx.restore()
  }
}

function frameReferenceCard(cue: PrologueCue, t: number, panel: boolean) {
  if (!tourOpening || t >= groupStartTime || t < 4.55 + orbitExtension || cue.id === 'P3-02') return
  if (!panel && cue.id === 'P1-04') return
  let zoom: number, shift: number
  if (cue.panel) {
    const progress = 0.33 + ((t - cue.start) / (cue.stop - cue.start)) * 0.67
    zoom = panel ? 1.08 + (progress - 0.33) * 0.12 : 1.05 + (progress - 0.33) * 0.09
    shift = panel ? -0.26 + progress * 0.33 : 0.12
  } else {
    const progress = clamp((t - cue.start) / (0.33 * ((22.46 - 4.55) / 7)), 0, 1)
    zoom = lerp(1.19, 1.035, progress * progress * (3 - 2 * progress))
    shift = cue.id === 'P1-05' ? 0.26 : -0.26
  }
  const model = panel ? cue.panel : cue.id
  if (model === 'P1-05') {
    zoom *= 1.24
  } else if (model === 'P3-04') {
    zoom *= 1.25
    shift -= 0.13
  }
  camera.setViewOffset(
    width,
    height,
    (width - width / zoom) * (1 + shift) * 0.5,
    (height - height / zoom) * 0.5,
    width / zoom,
    height / zoom,
  )
}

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
      revision ? revisedTime(row.id, elapsed + armorLead) : tourOpening ? groupActionTime(cue, elapsed + armorLead) : elapsed + armorLead,
    )
  camera.clearViewOffset()
  if (tourOpening && row.id === 'P2-04' && cue.start === 0) orbitTank(camera, phase)
  else {
    driveCamera(row, cue, phase, tourOpening ? t - orbitExtension : t)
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

function cropPanel(cue: PrologueCue, t: number) {
  const ratio = width / 1280
  const p = clamp((t - cue.splitStart!) / cue.splitSpan!, 0, 1)
  const eased = p * p * (3 - 2 * p)
  const x = T.MathUtils.lerp(1490, cue.diagonal!, eased) * ratio
  if (x > width + 160 * ratio) return
  const right = 658 * ratio
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x + 116 * ratio, 0)
  ctx.lineTo(width, 0)
  ctx.lineTo(width, height)
  ctx.lineTo(x - 153 * ratio, height)
  ctx.closePath()
  ctx.clip()
  ctx.drawImage(
    renderer.domElement,
    (width - right) / 2,
    0,
    right,
    height,
    width - right,
    0,
    right,
    height,
  )
  ctx.restore()
  ctx.beginPath()
  ctx.moveTo(x + 116 * ratio, 0)
  ctx.lineTo(x - 153 * ratio, height)
  ctx.lineWidth = 5 * ratio
  ctx.strokeStyle = '#' + cue.color
  ctx.stroke()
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
    range: finale || coda
      ? { start: activeCues[0].start, stop: activeCues.at(-1)!.stop }
      : remix
        ? { start: 0, stop: activeCues.at(-1)!.stop }
        : tourOpening
          ? prologueRange(dimensions.get('tour-opening'))
          : { start: 0, stop: activeCues.at(-1)!.stop },
  },
})
