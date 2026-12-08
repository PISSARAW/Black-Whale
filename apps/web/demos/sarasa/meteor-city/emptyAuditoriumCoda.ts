import * as THREE from 'three'
import { buildAuditorium } from './auditorium'
import { box, tape } from './openingSet'

const fps = 24
const duration = 26
const width = Number(new URLSearchParams(location.search).get('width') ?? 1280)
const height = width * 9 / 16
const { smoothstep, lerp } = THREE.MathUtils

const stageHeight = 1.06
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x19181d)
scene.fog = new THREE.FogExp2(0x403941, .022)
const hall = buildAuditorium()
hall.getObjectByName('removable-stage-microphone')!.visible = false
scene.add(hall)

function stageFurniture() {
  const patina = 0x755e4c
  const chair = new THREE.Group()
  chair.add(
    box([.49, .063, .44], [0, .47, 0], patina),
    box([.49, .17, .066], [0, .91, -.19], 0x837060),
  )
  for (const x of [-.205, .205]) {
    chair.add(
      box([.043, .48, .043], [x, .24, .174], patina),
      box([.044, .99, .043], [x, .495, -.179], patina),
    )
  }
  chair.position.set(.92, stageHeight, -9.39)
  chair.rotation.y = -.28

  const table = new THREE.Group()
  table.add(box([1.13, .065, .57], [0, .79, 0], 0x795b43))
  for (const x of [-.49, .49]) {
    for (const z of [-.224, .224])
      table.add(box([.048, .78, .048], [x, .39, z], 0x665145))
  }
  const memory = tape()
  memory.rotation.set(-Math.PI / 2, 0, -.26, 'YXZ')
  memory.position.set(.19, .85, .039)
  memory.scale.setScalar(1.25)
  table.add(memory)
  table.position.set(-1.36, stageHeight, -9.10)
  table.rotation.y = .12

  scene.add(table, chair)
  return [table, chair]
}

const furniture = stageFurniture()
for (const part of furniture) part.traverse((child) => {
  if (child instanceof THREE.Mesh) child.castShadow = true
})
hall.traverse((child) => {
  if (child instanceof THREE.Mesh) child.receiveShadow = true
})
const screen = hall.getObjectByName('projection-surface') as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>
screen.material.color.setHex(0xdad7d0)
screen.material.emissive.setHex(0x4d4d57)
screen.material.emissiveIntensity = .09
const hollow = new THREE.HemisphereLight(0xb9c7d7, 0x5d4b52, .97)
const stageLight = new THREE.SpotLight(0xe4ddca, 189, 26, .63, .85, 1.57)
stageLight.position.set(-4.65, 6.84, -3.49)
stageLight.target.position.set(.12, 1.57, -10.5)
stageLight.castShadow = true
stageLight.shadow.mapSize.set(1024, 1024)
stageLight.shadow.bias = -.0005
stageLight.shadow.normalBias = .018
const sift = new THREE.PointLight(0x8b9bb1, 25.0, 20, 1.15)
sift.position.set(6.11, 5.86, 5.23)
scene.add(hollow, stageLight, stageLight.target, sift)

const particles = new THREE.BufferGeometry().setAttribute(
  'position', new THREE.Float32BufferAttribute(new Float32Array(69 * 3), 3),
)
const driftingDust = new THREE.Points(particles, new THREE.PointsMaterial({
  color: 0xc3b9ab, size: .017, opacity: .31, transparent: true, depthWrite: false,
}))
driftingDust.frustumCulled = false
scene.add(driftingDust)

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.domElement.style.cssText = 'display:block;width:100%;height:auto;max-height:100vh;object-fit:contain'
document.body.append(renderer.domElement)
const camera = new THREE.PerspectiveCamera(39, width / height, .025, 85)
const black = new THREE.Scene()
black.background = new THREE.Color(0x000000)

function render(index: number) {
  const t = index / fps
  if (t >= 24) {
    renderer.render(black, camera)
    return
  }
  // One track through the aisle. The chair and the cassette part as the frame passes between them.
  const approach = smoothstep(t, 0, 21.3)
  const crossing = smoothstep(t, 15.6, 24)
  const settle = smoothstep(t, 6.2, 14.8)
  const z = 7.72 - 16.3 * approach - 5.14 * crossing
  const x = -.74 + .71 * approach
  const y = lerp(3.21, 2.14, settle) + 2.02 * crossing
  camera.position.set(x, y, z)
  camera.lookAt(-.10 * (1 - approach), 2.76 + 1.41 * crossing, -13.69)
  const positions = particles.getAttribute('position') as THREE.BufferAttribute
  for (let i = 0; i < positions.count; i++) {
    positions.setXYZ(i,
      -3.1 + ((i * .849) % 6.24) + .114 * Math.sin(i + .29 * t),
      1.02 + ((i * .415) % 3.78) - .11 * Math.sin(i * 3.2 + t * .38),
      -12.85 + ((i * .528) % 7.1) + .095 * Math.cos(i * 7.13 + .22 * t),
    )
  }
  positions.needsUpdate = true
  renderer.toneMappingExposure = .84 * (1 - smoothstep(t, 22.53, 23.93))
  renderer.render(scene, camera)
}

const capture = {
  fps, duration,
  jpeg(index: number) {
    render(index)
    return renderer.domElement.toDataURL('image/jpeg', .94).split(',')[1]
  },
}
Object.assign(window, { emptyAuditoriumCoda: capture })
if (new URLSearchParams(location.search).has('capture')) {
  render(0)
} else {
  const began = performance.now()
  function tick(now: number) {
    render(Math.floor((now - began) / 1000 * fps) % (fps * duration))
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
