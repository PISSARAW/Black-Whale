import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { performer } from './cast'

function mountainBackdrop() {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 768
  const context = canvas.getContext('2d')!
  const sky = context.createLinearGradient(0, 0, 0, 450)
  sky.addColorStop(0, '#9ab7c7')
  sky.addColorStop(1, '#dfe0c7')
  context.fillStyle = sky
  context.fillRect(0, 0, canvas.width, canvas.height)
  for (const [i, y] of [270, 344, 420, 511].entries()) {
    context.fillStyle = ['#a2aaa0', '#8e9e91', '#778b80', '#637566'][i]
    context.beginPath()
    context.moveTo(0, 768)
    for (let x = 0; x <= 660; x += 14) {
      const ridge = 43 * Math.cos(x / (53 + 4 * i) + i) + 34 * Math.sin(x / 105 - i * 1.7)
      const scree = 12 * Math.sin(x * 0.13 + i * 2.74) + 4 * Math.sin(x * 0.48)
      context.lineTo(x, y + ridge + scree)
    }
    context.lineTo(640, 768)
    context.closePath()
    context.fill()
  }
  context.fillStyle = '#9a8f78'
  context.beginPath()
  context.moveTo(55, 768)
  context.lineTo(181, 688)
  context.lineTo(395, 677)
  context.lineTo(617, 768)
  context.closePath()
  context.fill()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function groupPortrait(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  scene.background = mountainBackdrop()
  const camera = new THREE.PerspectiveCamera(34, 640 / 768, 0.03, 50)
  camera.position.set(0.055, 1.15, 3.65)
  camera.lookAt(0, 0.96, 0)
  const kacho = performer({ id: 'prince-kacho', position: [0.24, 0, 0], heading: -0.14 })
  const fugetsu = performer({ id: 'prince-fugetsu', position: [-0.27, 0, 0.05], heading: 0.19 })
  const sisters = [fugetsu, kacho]
  scene.add(...sisters.map(({ root }) => root))
  sisters.forEach(({ root, rig }, i) => {
    root.scale.setScalar(i ? 0.88 : 0.84)
    const outer = i ? 1 : 0
    const side = i ? 1 : -1
    rig.arms[outer].rotation.set(-0.21, 0, side * 1.95)
    humanJointSlots(rig).elbows[outer].rotation.x = -0.28
    rig.arms[1 - outer].rotation.z = -side * 0.64
    rig.head.rotation.z = side * 0.105
  })
  const marker = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.76, 0.22),
    new THREE.MeshBasicMaterial({ color: 0x898479 }),
  )
  marker.position.set(0.64, 0.37, -0.16)
  scene.add(marker)
  const target = new THREE.WebGLRenderTarget(640, 768, { samples: 4 })
  const previous = renderer.getRenderTarget()
  renderer.setRenderTarget(target)
  renderer.render(scene, camera)
  renderer.setRenderTarget(previous)
  return target.texture
}

export function keepsake(renderer: THREE.WebGLRenderer) {
  const card = new THREE.Group()
  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.206, 0.248, 0.002),
    new THREE.MeshBasicMaterial({ color: 0xcac1ae }),
  )
  const print = new THREE.Mesh(
    new THREE.PlaneGeometry(0.183, 0.218),
    new THREE.MeshBasicMaterial({ map: groupPortrait(renderer), color: 0xe9e3d8 }),
  )
  print.position.z = 0.0015
  card.add(paper, print)
  return card
}

export function clockLabels() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 44
  const paint = canvas.getContext('2d')!
  paint.fillStyle = '#46534b'
  paint.font = 'bold 36px monospace'
  paint.textBaseline = 'middle'
  paint.fillText('TUE', 7, 22)
  paint.textAlign = 'right'
  paint.fillText('AM', 505, 22)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.39, 0.033),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  )
  label.position.set(-3.25, 0.908, 9.097)
  label.rotation.y = Math.PI
  return label
}
