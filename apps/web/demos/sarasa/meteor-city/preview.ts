import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { LOCATIONS, type Shot } from './locations'
import './preview.css'

const viewport = document.querySelector<HTMLDivElement>('#viewport')!
const locationSelect = document.querySelector<HTMLSelectElement>('#location')!
const shotSelect = document.querySelector<HTMLSelectElement>('#shot')!
const reference = document.querySelector<HTMLParagraphElement>('#reference')!
const status = document.querySelector<HTMLParagraphElement>('#status')!
const query = new URLSearchParams(location.search)
if (location.protocol === 'file:') {
  document
    .querySelector<HTMLAnchorElement>('a[href="./cast/"]')
    ?.setAttribute('href', './Meteor-City-Personnages.html')
}

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.17
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.domElement.setAttribute('aria-label', 'Décor de Meteor City')
viewport.append(renderer.domElement)

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.045, 1600)
const controls = new OrbitControls(camera, renderer.domElement)
controls.minDistance = 0.25
controls.maxDistance = 340
controls.maxPolarAngle = Math.PI * 0.53
controls.enableDamping = true

const ambient = new THREE.HemisphereLight(0xe9e9da, 0x746550, 1.35)
const key = new THREE.DirectionalLight(0xffe6bb, 2)
const fill = new THREE.DirectionalLight(0xc8d7e2, 0.65)
key.position.set(-12, 19, 9)
fill.position.set(6, 8, -14)
key.shadow.mapSize.set(2048, 2048)
key.shadow.bias = -0.00015
key.shadow.normalBias = 0.075
key.shadow.autoUpdate = false
scene.add(ambient, key, key.target, fill)

const lighting = {
  exterior: { sky: 0xb9b7a3, fog: 0.0045, intensity: 1.55, fill: 0.65, ambience: 1.52 },
  interior: { sky: 0x24231f, fog: 0, intensity: 1.12, fill: 0.92, ambience: 1.72 },
  forest: { sky: 0x8c9782, fog: 0.018, intensity: 1.26, fill: 0.58, ambience: 1.26 },
  dusk: { sky: 0x2a343a, fog: 0.019, intensity: 1.14, fill: 0.7, ambience: 1.27 },
  mist: { sky: 0xa5ad9e, fog: 0.042, intensity: 0.84, fill: 0.55, ambience: 1.58 },
} as const

let active: THREE.Group | undefined
let shots: readonly Shot[] = []
let request = 0
const models = new Map<string, THREE.Group>()

function addOption(select: HTMLSelectElement, value: string, label: string) {
  select.add(new Option(label, value))
}

function shadeModel(model: THREE.Group) {
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    object.castShadow = materials.some(
      (material) => !material.transparent && !(material instanceof THREE.MeshBasicMaterial),
    )
    object.receiveShadow = object.castShadow
  })
}

function placeSun(model: THREE.Group) {
  const bounds = new THREE.Box3().setFromObject(model)
  const center = bounds.getCenter(new THREE.Vector3())
  const size = bounds.getSize(new THREE.Vector3()).length() * 0.54
  const projection = key.shadow.camera
  projection.left = -size
  projection.right = size
  projection.top = size
  projection.bottom = -size
  projection.far = size * 4
  projection.updateProjectionMatrix()
  key.target.position.copy(center)
  key.position.set(-size * 0.77, size * 1.55, size * 0.81).add(center)
  key.shadow.needsUpdate = true
}

function setLighting(mode: keyof typeof lighting, model: THREE.Group) {
  const values = lighting[mode]
  scene.background = new THREE.Color(values.sky)
  scene.fog = values.fog ? new THREE.FogExp2(values.sky, values.fog) : null
  key.intensity = values.intensity
  fill.intensity = values.fill
  ambient.intensity = values.ambience
  key.castShadow = mode !== 'interior'
  if (key.castShadow) placeSun(model)
  else {
    key.position.set(-12, 19, 9)
    key.target.position.set(0, 0, 0)
  }
}

function aim(index: number) {
  const shot = shots[index]
  if (!shot) return
  shotSelect.value = String(index)
  camera.position.set(...shot.from)
  camera.fov = shot.fieldOfView ?? 42
  camera.updateProjectionMatrix()
  controls.target.set(...shot.target)
  controls.update()
}

async function select(id: string) {
  const selected = LOCATIONS.find((value) => value.id === id)
  if (!selected) return false
  const serial = ++request
  status.textContent = 'Chargement du décor…'
  try {
    const model = models.get(id) ?? (await selected.load())
    if (!models.has(id)) {
      shadeModel(model)
      models.set(id, model)
    }
    if (serial !== request) return false
    active?.removeFromParent()
    active = model
    scene.add(model)
    setLighting(selected.light, model)
    shots = selected.shots
    shotSelect.replaceChildren()
    shots.forEach(({ label }, index) => addOption(shotSelect, String(index), label))
    locationSelect.value = id
    viewport.dataset.location = id
    reference.textContent = `Tome 38 Kana · ch. ${selected.pages}`
    status.textContent =
      selected.evidence === 'mentioned' ? 'Reconstitution libre d’un lieu cité dans le manga.' : ''
    aim(0)
    return true
  } catch (error) {
    if (serial === request) status.textContent = String(error)
    throw error
  }
}

function draw() {
  controls.update()
  renderer.render(scene, camera)
}

new ResizeObserver(() => {
  const { clientWidth, clientHeight } = viewport
  if (!clientWidth || !clientHeight) return
  renderer.setSize(clientWidth, clientHeight, false)
  camera.aspect = clientWidth / clientHeight
  camera.updateProjectionMatrix()
  draw()
}).observe(viewport)

for (const item of LOCATIONS) addOption(locationSelect, item.id, item.label)
locationSelect.addEventListener('change', () => {
  const id = locationSelect.value
  if (location.protocol !== 'file:') {
    query.set('lieu', id)
    history.replaceState(null, '', '?' + query.toString())
  }
  void select(id).catch(console.error)
})
shotSelect.addEventListener('change', () => aim(Number(shotSelect.value)))

Object.assign(window, {
  meteorCity: {
    select,
    locations: LOCATIONS.map(({ id, label }) => ({ id, label })),
    aim,
    render: draw,
  },
})

const initial = LOCATIONS.find(({ id }) => id === query.get('lieu')) ?? LOCATIONS[0]
void select(initial.id).catch(console.error)
renderer.setAnimationLoop(draw)
