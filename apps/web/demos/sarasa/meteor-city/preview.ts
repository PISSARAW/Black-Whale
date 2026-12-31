import { createLighting } from '../../../src/lib/scenery/meteor-city/lighting'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { LOCATIONS, type Shot } from '../../../src/lib/scenery/meteor-city/locations'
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

const { shadeModel, setLighting } = createLighting(scene)
let active: THREE.Group | undefined
let shots: readonly Shot[] = []
let request = 0
const models = new Map<string, THREE.Group>()

function addOption(select: HTMLSelectElement, value: string, label: string) {
  select.add(new Option(label, value))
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
