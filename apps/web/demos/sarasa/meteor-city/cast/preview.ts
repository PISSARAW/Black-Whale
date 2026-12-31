import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import {
  buildFounder,
  buildSupporting,
  type CastModel,
  type FounderAge,
} from '../../../../src/lib/scenery/meteor-city/cast/castModel'
import { castSections, founders, supporting } from './registry'
import { settleOn } from '../../../succession-opening/onirique/contact'
import type { HumanPose } from '@black-whale/scene-kit/tour/humanAnimation'
import '../preview.css'
import './preview.css'

const viewport = document.querySelector<HTMLDivElement>('#viewport')!
const character = document.querySelector<HTMLSelectElement>('#character')!
const variant = document.querySelector<HTMLSelectElement>('#variant')!
const pose = document.querySelector<HTMLSelectElement>('#pose')!
const caption = document.querySelector<HTMLParagraphElement>('#variants')!
const search = new URLSearchParams(location.search)

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.domElement.setAttribute('aria-label', 'Modèle articulé du personnage')
viewport.append(renderer.domElement)

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x282e2e)
scene.fog = new THREE.Fog(0x282e2e, 6, 14)
const camera = new THREE.PerspectiveCamera(29, 16 / 9, 0.02, 30)
const controls = new OrbitControls(camera, renderer.domElement)
controls.minDistance = 0.55
controls.maxDistance = 9
controls.maxPolarAngle = Math.PI * 0.51
controls.enableDamping = true

const key = new THREE.DirectionalLight(0xffe6c6, 2.25)
key.position.set(3.2, 5.3, 5.2)
key.castShadow = true
key.shadow.mapSize.set(1024, 1024)
key.shadow.bias = -0.00015
key.shadow.normalBias = 0.031
const fill = new THREE.DirectionalLight(0xa6c8d6, 0.9)
fill.position.set(-4, 2, -2)
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(250, 250),
  new THREE.MeshLambertMaterial({ color: 0x393e3d }),
)
floor.rotation.x = -Math.PI / 2
floor.position.y = -0.014
floor.receiveShadow = true
scene.add(key, fill, floor, new THREE.HemisphereLight(0xdfe5dd, 0x77705e, 1.6))

const actors = new THREE.Group()
scene.add(actors)
const cache = new Map<string, CastModel>()
let visible: CastModel[] = []
let startingPose: HumanPose = 'idle'
let renderTime = 0
const bounds = new THREE.Box3()
const hip = new THREE.Vector3()
const seat = new THREE.Mesh(
  new THREE.BoxGeometry(0.47, 0.44, 0.41),
  new THREE.MeshLambertMaterial({ color: 0x6f5842 }),
)
seat.castShadow = true
seat.receiveShadow = true
const stools = [seat, seat.clone()]
stools.forEach((stool) => {
  stool.visible = false
  scene.add(stool)
})

function remember(key: string, create: () => CastModel) {
  const prior = cache.get(key)
  if (prior) return prior
  const made = create()
  made.model.lod.near.traverse((part) => {
    if (part instanceof THREE.Mesh) part.castShadow = true
  })
  cache.set(key, made)
  return made
}

function cameraToCast() {
  actors.updateMatrixWorld(true)
  bounds.makeEmpty()
  actors.traverseVisible((part) => {
    if (part instanceof THREE.Mesh) bounds.expandByObject(part)
  })
  const dimensions = bounds.getSize(new THREE.Vector3())
  const height = Math.max(1.25, dimensions.y)
  const targetY = height * 0.51
  camera.position.set(0, targetY + 0.04, height * 2.34)
  controls.target.set(0, targetY, 0)
  controls.update()
}

function getActors(id: string, view: string): CastModel[] {
  const founder = founders.find((candidate) => candidate.id === id)
  variant.disabled = !founder
  if (founder) {
    const ages: FounderAge[] = view === 'both' ? ['child', 'older'] : [view as FounderAge]
    return ages.map((age) => remember(`${id}/${age}`, () => buildFounder(founder, age)))
  }
  const guest = supporting.find((candidate) => candidate.id === id)
  return guest ? [remember(id, () => buildSupporting(guest))] : []
}

function audition(seconds: number) {
  for (const [index, actor] of visible.entries()) {
    const x = visible.length < 2 ? 0 : (index - 0.5) * 1.43
    const sitting = startingPose === 'seated'
    actor.model.root.position.set(x, 0, 0)
    actor.model.animate(seconds, startingPose)
    stools[index].visible = sitting
    if (sitting) supportSeat(actor, stools[index])
  }
}

function supportSeat(actor: CastModel, stool: THREE.Mesh) {
  settleOn(actor.model.root, actor.model.joints.feet)
  actor.rig.pelvis.getWorldPosition(hip)
  const height = Math.max(0.13, hip.y - 0.08)
  stool.scale.y = height / 0.44
  stool.scale.x = Math.max(0.72, actor.rig.figure.scale.x)
  stool.position.set(hip.x, height / 2, hip.z - 0.09)
}

function show() {
  actors.clear()
  stools.forEach((stool) => (stool.visible = false))
  visible = getActors(character.value, variant.value)
  startingPose = pose.value as HumanPose
  for (const actor of visible) actors.add(actor.model.root)
  audition(0)
  cameraToCast()
  const labels =
    visible.length === 2 ? 'Enfant à gauche · Ellipse à droite' : character.selectedOptions[0].text
  caption.textContent = `${labels} · ${visible[0]?.source ?? ''}`
  viewport.dataset.character = character.value
}

function draw(seconds: number) {
  audition(seconds)
  controls.update()
  renderer.render(scene, camera)
}

for (const section of castSections) {
  const options = document.createElement('optgroup')
  options.label = section.title
  for (const design of section.characters) options.append(new Option(design.label, design.id))
  character.add(options)
}

const initial = search.get('personnage')
if (initial && [...character.options].some((option) => option.value === initial))
  character.value = initial
for (const field of [character, variant, pose]) field.addEventListener('change', show)
if (location.protocol === 'file:') {
  document
    .querySelector<HTMLAnchorElement>('.back')
    ?.setAttribute('href', './Meteor-City-Decors.html')
}
new ResizeObserver(() => {
  const { clientWidth, clientHeight } = viewport
  if (!clientHeight) return
  renderer.setSize(clientWidth, clientHeight, false)
  camera.aspect = clientWidth / clientHeight
  camera.updateProjectionMatrix()
  draw(renderTime)
}).observe(viewport)

Object.assign(window, {
  meteorCityCast: {
    select(id: string, age: string = 'both') {
      character.value = id
      variant.value = age
      show()
    },
    render(seconds: number) {
      renderTime = seconds
      draw(seconds)
    },
    capture() {
      return renderer.domElement.toDataURL('image/jpeg', 0.94)
    },
  },
})

show()
if (!search.has('capture')) {
  const start = performance.now()
  renderer.setAnimationLoop((now) => {
    renderTime = (now - start) / 1000
    draw(renderTime)
  })
}
