import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { grounded } from './geometry'
import { makePortable } from './portable'
import { cleaners, makeCleaner, makeWitness } from './heroes'
import {
  flywheel,
  gauntlets,
  grafino,
  motorcycle,
  rescueVehicle,
  shield,
  winch,
  wristSwitch,
} from './machines'
import { channel, debris, dog, gantry, market, playBall, repairs, tap, waterBowl } from './sets'

type Model = { root: T.Object3D; clips: T.AnimationClip[] }
type Asset = { id: string; label: string; category: string; build: () => Model }

const roster: Asset[] = cleaners.flatMap((cleaner) =>
  [false, true].map((armored) => ({
    id: `clean-${cleaner.id}-${armored ? 'armor' : 'civil'}`,
    label: `Clean ${cleaner.id[0].toUpperCase() + cleaner.id.slice(1)} — ${armored ? 'costume' : 'civil'}`,
    category: armored ? 'Costumes' : 'Civils',
    build: () => makeCleaner(cleaner, armored),
  })),
)

const makeStatic = (
  id: string,
  label: string,
  { category, build }: { category: string; build: () => T.Object3D },
): Asset => ({ id, label, category, build: () => ({ root: build(), clips: [] }) })

const assets: Asset[] = [
  ...roster,
  makeStatic('grafino', 'Grafino', { category: 'Machines et créatures', build: grafino }),
  makeStatic('rescue-walker', 'Machine de sauvetage', {
    category: 'Machines et créatures',
    build: rescueVehicle,
  }),
  makeStatic('clean-yellow-utility-bike', 'Moto de Clean Yellow', {
    category: 'Machines et créatures',
    build: motorcycle,
  }),
  makeStatic('stray-dog', 'Chien du marché', { category: 'Machines et créatures', build: dog }),
  {
    id: 'market-child-a',
    label: 'Enfant du marché A',
    category: 'Civils',
    build: () => makeWitness('market-child-a', 0xb96c47, 0xd19468),
  },
  {
    id: 'market-child-b',
    label: 'Enfant du marché B',
    category: 'Civils',
    build: () => makeWitness('market-child-b', 0x589390, 0x956352),
  },
  makeStatic('power-flywheel', 'Volant à coupleurs', { category: 'Accessoires', build: flywheel }),
  makeStatic('wrist-ignition', 'Commande de poignet', {
    category: 'Accessoires',
    build: wristSwitch,
  }),
  makeStatic('clean-pink-shield', 'Bouclier de Clean Pink', {
    category: 'Accessoires',
    build: shield,
  }),
  makeStatic('clean-purple-winch', 'Treuil de Clean Purple', {
    category: 'Accessoires',
    build: winch,
  }),
  makeStatic('coupling-gauntlets', 'Gantelets de couplage', {
    category: 'Accessoires',
    build: gauntlets,
  }),
  makeStatic('market-water-tap', 'Robinet du marché', { category: 'Accessoires', build: tap }),
  makeStatic('market-play-ball', 'Ballon cousu', { category: 'Accessoires', build: playBall }),
  makeStatic('dog-water-bowl', 'Gamelle', { category: 'Accessoires', build: waterBowl }),
  makeStatic('gantry-module', 'Passerelle industrielle', { category: 'Décors', build: gantry }),
  makeStatic('repair-shop-module', 'Atelier de réparation', { category: 'Décors', build: repairs }),
  makeStatic('market-module', 'Étal du marché', { category: 'Décors', build: market }),
  makeStatic('flood-channel-module', 'Canal de décharge', { category: 'Décors', build: channel }),
  makeStatic('scrap-debris-kit', 'Lot de 12 débris', { category: 'Décors', build: debris }),
]

const exporter = new GLTFExporter()
const loader = new GLTFLoader()
const width = 640
const height = 560
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.setClearColor(0x171f30)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.09
renderer.outputColorSpace = T.SRGBColorSpace
document.body.append(renderer.domElement)

const scene = new T.Scene()
scene.add(new T.HemisphereLight(0xffefd7, 0x7787c5, 2.1))
for (const [color, power, at] of [
  [0xffe6c6, 2.7, [5, 8, 7]],
  [0x8dbbff, 2.2, [-5, 4, -3]],
  [0xffb874, 2.2, [1, 5, -4]],
] as const) {
  const light = new T.DirectionalLight(color, power)
  light.position.set(at[0], at[1], at[2])
  scene.add(light)
}
const pedestal = new T.Mesh(
  new T.CylinderGeometry(1, 1.08, 0.085, 64),
  new T.MeshStandardMaterial({ color: 0x303c53, roughness: 0.84 }),
)
pedestal.position.y = -0.045
scene.add(pedestal)
const camera = new T.OrthographicCamera()
const subject = new T.Group()
scene.add(subject)

function preview(
  root: T.Object3D,
  angle: number,
  { person, head }: { person: boolean; head?: T.Object3D },
) {
  subject.clear()
  const ref = new T.Box3().setFromObject(head ?? root, true)
  const center = ref.getCenter(new T.Vector3())
  const dimensions = ref.getSize(new T.Vector3())
  const largest = Math.max(dimensions.x, dimensions.y, dimensions.z)
  const radius = (head ? 0.6 : person ? 0.61 : 0.66) * largest
  camera.left = (-radius * width) / height
  camera.right = (radius * width) / height
  camera.top = radius
  camera.bottom = -radius
  camera.near = 0.01
  camera.far = largest * 12
  camera.position.set(
    center.x + Math.sin(angle) * largest * 3,
    center.y + largest * (head ? 0.06 : person ? 0.18 : 1.55),
    center.z + Math.cos(angle) * largest * 3,
  )
  camera.lookAt(center)
  camera.updateProjectionMatrix()
  pedestal.visible = !head
  pedestal.position.set(center.x, -largest * 0.049, center.z)
  pedestal.scale.set(largest * (person ? 0.28 : 0.49), largest, largest * (person ? 0.28 : 0.49))
  subject.add(root)
  renderer.render(scene, camera)
  subject.remove(root)
  return renderer.domElement.toDataURL('image/jpeg', 0.94).split(',')[1]
}

function asBase64(bytes: ArrayBuffer) {
  const view = new Uint8Array(bytes)
  const chunks = []
  for (let offset = 0; offset < view.length; offset += 0x2000) {
    chunks.push(String.fromCharCode(...view.subarray(offset, offset + 0x2000)))
  }
  return btoa(chunks.join(''))
}

async function exportOne(id: string, previews: boolean) {
  const asset = assets.find((value) => value.id === id)
  if (!asset) throw new Error(`Unknown model: ${id}`)
  const { root, clips } = asset.build()
  grounded(makePortable(root))
  const bytes = await exporter.parseAsync(root, {
    binary: true,
    animations: clips,
    onlyVisible: true,
  })
  if (!(bytes instanceof ArrayBuffer)) throw new Error('Expected binary glTF')
  const result = await loader.parseAsync(bytes, '')
  if (result.animations.length !== clips.length) throw new Error(`Animation count changed: ${id}`)
  const ySize = new T.Box3().setFromObject(result.scene, true).getSize(new T.Vector3()).y
  const dimensions = new T.Box3()
    .setFromObject(result.scene, true)
    .getSize(new T.Vector3())
    .toArray()
  let triangles = 0
  result.scene.traverse((object) => {
    if (!(object instanceof T.Mesh)) return
    triangles +=
      (object.geometry.index?.count ?? object.geometry.getAttribute('position').count) / 3
  })
  if (!triangles || !Number.isFinite(ySize) || ySize <= 0)
    throw new Error(`Invalid round trip: ${id}`)
  const person = asset.category === 'Civils' || asset.category === 'Costumes'
  const images = previews
    ? [preview(result.scene, 0.32, { person }), preview(result.scene, 2.53, { person })]
    : []
  const head = id.endsWith('-civil') ? result.scene.getObjectByName('head') : undefined
  if (head)
    images.push(
      preview(result.scene, 0.08, { person: true, head }),
      preview(result.scene, 0.72, { person: true, head }),
    )
  if (clips.length) {
    const mixer = new T.AnimationMixer(result.scene)
    for (const clip of result.animations) {
      const action = mixer.clipAction(clip).play()
      mixer.setTime(clip.duration * 0.37)
      action.stop()
    }
  }
  return {
    data: asBase64(bytes),
    images,
    details: {
      id,
      label: asset.label,
      category: asset.category,
      triangles,
      dimensions,
      animations: result.animations.map((clip) => clip.name),
    },
  }
}

Object.assign(window, {
  cleanerModels: {
    list: assets.map(({ id, label, category }) => ({ id, label, category })),
    exportOne,
  },
})
