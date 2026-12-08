import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { group } from '../models/geometry'
import { makePortable } from '../models/portable'
import { dressingAssets, frames } from './frames'

const width = 960,
  height = 540
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.outputColorSpace = T.SRGBColorSpace
document.body.append(renderer.domElement)
const exporter = new GLTFExporter(),
  loader = new GLTFLoader()
const builders = dressingAssets()

const lightProfiles = {
  sun: [0x628db7, 0xf6e2cd, 0x899ac1, 3.8, 1.77, 0x966d63],
  amber: [0x2d233b, 0xffbb73, 0x7d8cac, 4.0, 1.28, 0x7f5748],
  room: [0x364155, 0xffd0a6, 0x7598a5, 3.5, 1.16, 0x6e4b46],
  night: [0x3e577b, 0xc2dcff, 0xa18cc7, 3.2, 1.17, 0x44496e],
  dusk: [0x877d9b, 0xffbc8e, 0x8e9aca, 3.7, 1.6, 0x865c62],
} as const

type Mood = keyof typeof lightProfiles
function stageLighting(mood: Mood) {
  const [sky, key, fill, watts, hemisphere, ground] = lightProfiles[mood]
  const scene = new T.Scene()
  scene.name = `plateau-${mood}`
  scene.background = new T.Color(sky)
  scene.userData = {
    backgroundHex: sky,
    ambientSky: fill,
    ambientGround: ground,
    ambientIntensity: hemisphere,
  }
  const sun = new T.DirectionalLight(key, watts)
  sun.name = 'éclairage-directionnel'
  sun.position.set(-5.3, 9.3, 5.5)
  const rim = new T.DirectionalLight(mood === 'night' ? 0xeab77c : fill, 1.72)
  rim.name = 'contre-jour'
  rim.position.set(6, 5, -4)
  scene.add(sun, rim)
  const bounce = new T.DirectionalLight(fill, 0.86)
  bounce.name = 'remplissage'
  bounce.position.set(2, 2, 6)
  scene.add(bounce)
  return scene
}

function cameraView(at: readonly number[], target: readonly number[], fov: number) {
  const camera = new T.PerspectiveCamera(fov, width / height, 0.023, 180)
  camera.name = 'Camera-case'
  camera.position.set(at[0], at[1], at[2])
  camera.lookAt(target[0], target[1], target[2])
  camera.userData = { target }
  return camera
}

function bytes64(bytes: ArrayBuffer) {
  const chars = []
  const view = new Uint8Array(bytes)
  for (let i = 0; i < view.length; i += 0x2000)
    chars.push(String.fromCharCode(...view.subarray(i, i + 0x2000)))
  return btoa(chars.join(''))
}

function metadata(root: T.Object3D) {
  let triangles = 0,
    meshes = 0
  root.traverse((part) => {
    if (!(part instanceof T.Mesh) || !part.visible) return
    const geo = part.geometry
    const count = geo.index?.count ?? geo.getAttribute('position').count
    triangles += count / 3
    meshes++
  })
  return { meshes, triangles }
}

async function verifiedBinary(root: T.Object3D, cameraExpected = false) {
  const bytes = await exporter.parseAsync(root, { binary: true, onlyVisible: true })
  if (!(bytes instanceof ArrayBuffer)) throw new Error('Données binaires GLB attendues')
  const parsed = await loader.parseAsync(bytes, '')
  const stats = metadata(parsed.scene)
  if (
    !stats.meshes ||
    !stats.triangles ||
    !Number.isFinite(stats.triangles) ||
    (cameraExpected && !parsed.cameras.length)
  ) {
    throw new Error(`Échec de réimportation ${root.name}`)
  }
  return { bytes, stats }
}

function preview(scene: T.Scene, camera: T.PerspectiveCamera, mood: Mood) {
  const [, , fill, , power, ground] = lightProfiles[mood]
  const ambient = new T.HemisphereLight(fill, ground, power)
  scene.add(ambient)
  renderer.render(scene, camera)
  scene.remove(ambient)
  return renderer.domElement.toDataURL('image/jpeg', 0.93).split(',')[1]
}

async function exportFrame(id: string) {
  const def = frames.find((item) => item.id === id)
  if (!def) throw new Error(`Case inconnue ${id}`)
  const scene = stageLighting(def.mood)
  const root = group(id, scene)
  def.build(root)
  makePortable(root)
  const camera = cameraView(def.at, def.target, def.fov)
  scene.add(camera)
  scene.userData = {
    ...scene.userData,
    id,
    title: def.label,
    coordinates: { eye: def.at, target: def.target, fov: def.fov },
  }
  const jpg = preview(scene, camera, def.mood)
  const { bytes, stats } = await verifiedBinary(scene, true)
  return {
    binary: bytes64(bytes),
    jpg,
    manifest: {
      id,
      label: def.label,
      ...stats,
      camera: scene.userData.coordinates,
      lighting: scene.userData,
    },
  }
}

async function exportModel(id: string) {
  const build = builders[id]
  if (!build) throw new Error(`Modèle inconnu ${id}`)
  const subject = makePortable(build())
  subject.name = id
  const scene = stageLighting('sun')
  scene.add(subject)
  const bounds = new T.Box3().setFromObject(subject, true)
  const h = bounds.getSize(new T.Vector3())
  const mid = bounds.getCenter(new T.Vector3())
  const span = Math.max(h.x, h.y, h.z)
  const camera = cameraView(
    [mid.x + span * 0.98, mid.y + span * 0.66, mid.z + span * 1.77],
    mid.toArray(),
    43,
  )
  const jpg = preview(scene, camera, 'sun')
  scene.remove(subject)
  const { bytes, stats } = await verifiedBinary(subject)
  return { binary: bytes64(bytes), jpg, manifest: { id, dimensions: h.toArray(), ...stats } }
}

Object.assign(window, {
  powerCleanersProduction: {
    cases: frames.map(({ id, label }) => ({ id, label })),
    models: Object.keys(builders),
    exportFrame,
    exportModel,
  },
})
