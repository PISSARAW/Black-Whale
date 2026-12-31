import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { usesTouchLayout } from '../touchLayout'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'

export function makeAtlasViewer(
  canvas: HTMLCanvasElement,
  model: THREE.Group,
  viewpoint: readonly [number, number, number] = [1, 0.72, 1.4],
) {
  const bounds = new THREE.Box3().setFromObject(model)
  if (bounds.isEmpty()) throw new Error('Empty atlas scene')
  const sphere = bounds.getBoundingSphere(new THREE.Sphere())
  const radius = Math.max(sphere.radius, 0.1)
  const touch = usesTouchLayout()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !touch, alpha: false })
  // The portrait reuses its WebGL context when switching versions or Nen states.
  renderer.resetState()
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1 : 2))
  renderer.setClearColor('#162322')
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const scene = new THREE.Scene()
  scene.add(model, new THREE.HemisphereLight('#fff0d9', '#63746e', 2.2))
  const key = new THREE.DirectionalLight('#fff3dd', 2.1)
  key.position.set(-5, 8, 6)
  const fill = new THREE.DirectionalLight('#accdd6', 0.55)
  fill.position.set(6, 4, -5)
  scene.add(key, fill)

  const camera = new THREE.PerspectiveCamera(42, 1, radius / 300, radius * 30)
  const direction = new THREE.Vector3(...viewpoint).normalize()
  camera.position.copy(sphere.center).addScaledVector(direction, radius * 2)
  const controls = new OrbitControls(camera, canvas)
  if (touch) canvas.style.touchAction = 'pan-y'
  controls.target.copy(sphere.center)
  controls.enablePan = false
  controls.minPolarAngle = Math.PI / 12
  controls.maxPolarAngle = Math.PI * 0.49
  controls.minDistance = radius * 0.8
  controls.maxDistance = radius * 18
  const horizontal = new THREE.Vector3(0, 1, 0).cross(direction).normalize()
  const vertical = direction.clone().cross(horizontal)
  let frame = 0
  let initial = true
  let animation: ((seconds: number) => boolean) | undefined
  let animationStart: number | undefined

  function draw() {
    if (frame) return
    frame = requestAnimationFrame((time) => {
      frame = 0
      if (animation) {
        animationStart ??= time
        if (!animation((time - animationStart) / 1000)) animation = undefined
      }
      renderer.render(scene, camera)
      if (animation) draw()
    })
  }

  function reset() {
    controls.target.copy(sphere.center)
    controls.minDistance = radius * 0.8
    const verticalLimit = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.84
    const horizontalLimit = verticalLimit * camera.aspect
    let distance = radius * 1.25
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          const point = new THREE.Vector3(x, y, z).sub(sphere.center)
          distance = Math.max(
            distance,
            point.dot(direction) +
              Math.max(
                Math.abs(point.dot(horizontal)) / horizontalLimit,
                Math.abs(point.dot(vertical)) / verticalLimit,
              ),
          )
        }
      }
    }
    camera.position.copy(sphere.center).addScaledVector(direction, distance)
    controls.update()
    draw()
  }

  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (width < 1 || height < 1) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    if (initial) {
      initial = false
      reset()
    }
    draw()
  })
  controls.addEventListener('change', draw)
  observer.observe(canvas)

  return {
    draw,
    reset,
    setAnimationZoom(zoom = 1) {
      camera.zoom = zoom
      camera.updateProjectionMatrix()
      draw()
    },
    animate(callback?: (seconds: number) => boolean) {
      animation = callback
      animationStart = undefined
      draw()
    },
    focus(target: THREE.Object3D) {
      const sphere = new THREE.Box3().setFromObject(target).getBoundingSphere(new THREE.Sphere())
      if (sphere.radius <= 0) return
      controls.target.copy(sphere.center)
      controls.minDistance = sphere.radius * 1.2
      const field = THREE.MathUtils.degToRad(camera.fov / 2) * Math.min(camera.aspect, 1)
      camera.position
        .copy(sphere.center)
        .addScaledVector(
          new THREE.Vector3(0.18, 0.03, 1).normalize(),
          (sphere.radius / Math.tan(field)) * 1.25,
        )
      controls.update()
      draw()
    },
    turn(amount: number) {
      const offset = camera.position.clone().sub(controls.target)
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), amount)
      camera.position.copy(controls.target).add(offset)
      controls.update()
    },
    zoom(factor: number) {
      const offset = camera.position.clone().sub(controls.target)
      offset.setLength(
        THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance),
      )
      camera.position.copy(controls.target).add(offset)
      controls.update()
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      controls.dispose()
      disposeMeshes(scene)
      renderer.dispose()
    },
  }
}
