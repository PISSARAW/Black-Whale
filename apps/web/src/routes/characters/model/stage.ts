import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import type { Outfit } from './wardrobe'

export { outfits, supportsClash } from './wardrobe'

// Ignore the hidden low-detail rig and clothes which a disguise has replaced.
function frame(root: THREE.Group) {
  const box = new THREE.Box3()
  root.updateMatrixWorld(true)
  root.traverseVisible((node) => {
    if (!(node instanceof THREE.Mesh)) return
    const geometry = node.geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    box.union(geometry.boundingBox!.clone().applyMatrix4(node.matrixWorld))
  })
  if (box.isEmpty()) throw new Error('Empty character model')
  const center = box.getCenter(new THREE.Vector3())
  const size = box.getSize(new THREE.Vector3())
  const body = root.children[0]
  const head = humanAnimationRig(body)?.head
  const face =
    head?.getWorldPosition(new THREE.Vector3()) ?? center.clone().setY(box.max.y - size.y * 0.17)
  return { center, size, face }
}

export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0, 0)
  const scene = new THREE.Scene()
  const light = new THREE.DirectionalLight('#fff4e5', 1.85)
  light.position.set(-4, 7, 5)
  scene.add(light, new THREE.HemisphereLight('#fffaff', '#b1bfd0', 1.9))
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 100)
  camera.position.set(1.05, 0.45, 6)
  const orbit = new OrbitControls(camera, canvas)
  orbit.enablePan = false
  orbit.minPolarAngle = Math.PI * 0.23
  orbit.maxPolarAngle = Math.PI * 0.68
  orbit.minZoom = 0.75
  orbit.maxZoom = 5
  orbit.zoomSpeed = 0.8
  let root: THREE.Group | undefined
  let bounds: ReturnType<typeof frame> | undefined
  let portrait = false
  let pending = 0
  function draw() {
    if (pending) return
    pending = requestAnimationFrame(() => {
      pending = 0
      renderer.render(scene, camera)
    })
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!bounds || !w || !h) return
    const { size } = bounds
    const ratio = w / h
    const half = Math.max(size.y, Math.max(size.x, size.z) / ratio) * 0.585
    camera.left = -half * ratio
    camera.right = half * ratio
    camera.top = half
    camera.bottom = -half
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    draw()
  }
  function focus(close: boolean) {
    if (!bounds) return
    portrait = close
    const offset = camera.position.clone().sub(orbit.target)
    orbit.target.copy(close ? bounds.face : bounds.center)
    camera.position.copy(orbit.target).add(offset)
    camera.zoom = close ? 2.45 : 1
    camera.updateProjectionMatrix()
    orbit.update()
    draw()
  }
  function show(outfit: Outfit, palette?: Parameters<Outfit['build']>[0]) {
    const next = outfit.build(palette)
    const framing = frame(next)
    if (root) {
      scene.remove(root)
      disposeMeshes(root)
    }
    root = next
    scene.add(next)
    bounds = framing
    resize()
    focus(portrait)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  orbit.addEventListener('change', draw)
  return {
    show,
    focus,
    turn(side: number) {
      const offset = camera.position.clone().sub(orbit.target)
      offset.applyAxisAngle(camera.up, (side * Math.PI) / 6)
      camera.position.copy(orbit.target).add(offset)
      orbit.update()
    },
    zoom(factor: number) {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, orbit.minZoom, orbit.maxZoom)
      camera.updateProjectionMatrix()
      draw()
    },
    reset() {
      camera.position.copy(orbit.target).add(new THREE.Vector3(1.05, 0.45, 6))
      focus(false)
    },
    dispose() {
      observer.disconnect()
      orbit.removeEventListener('change', draw)
      orbit.dispose()
      cancelAnimationFrame(pending)
      if (root) disposeMeshes(root)
      renderer.dispose()
    },
  }
}
