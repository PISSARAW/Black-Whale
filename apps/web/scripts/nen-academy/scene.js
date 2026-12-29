import * as THREE from 'three'
import { buildHeavensArenaScenery } from '$lib/fighting/stageHeavensArena'
import { glow, portrait } from '$lib/nenAcademy/figure'

const principles = ['ten', 'ren', 'zetsu']
const techniques = ['gyo', 'en', 'ko']
const shots = {
  gon: [...principles, 'rock', 'paper', 'scissors'],
  hisoka: [...principles, 'gum', 'guard'],
  biscuit: [...principles, ...techniques, 'guard'],
  kurapika: [...principles, ...techniques, 'chain', 'vow', 'ken'],
  chrollo: ['ten'],
  illumi: ['ten'],
  leorio: ['ten'],
  phinks: ['guard', 'punch'],
  benjamin: ['ten'],
  theta: ['ten', 'en'],
  halkenburg: ['ren'],
  camilla: ['ten'],
  morena: [],
  hinrigh: [],
  tserriednich: [],
}
const gl = new THREE.WebGLRenderer({
  canvas: document.querySelector('canvas'),
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
})
gl.outputColorSpace = THREE.SRGBColorSpace
gl.setClearColor(0, 0)
function backdrop(scene, camera) {
  const arena = buildHeavensArenaScenery({ THREE, glow, geometry: (g) => g })
  scene.add(arena.root)
  scene.background = new THREE.Color(0x121c26)
  scene.fog = new THREE.Fog(0x0b121e, 5, 39)
  camera.position.set(1, 1.3, 4)
  camera.lookAt(-3, 2, -2)
}
window.shots = [
  'arena',
  ...Object.entries(shots).flatMap(([id, poses]) =>
    ['thumb', ...poses].map((pose) => id + '-' + pose),
  ),
]
window.capture = (key) => {
  const [id, pose] = key.split('-')
  const size = pose === 'thumb' ? 256 : 1024
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(26, 1, 0.05, 95)
  gl.setSize(size, size, false)
  if (id === 'arena') backdrop(scene, camera)
  else portrait(scene, camera, { id, pose })
  gl.render(scene, camera)
  const picture = gl.domElement.toDataURL('image/webp', pose === 'thumb' ? 0.88 : 0.93)
  scene.traverse((node) => node.geometry?.dispose())
  return picture
}
