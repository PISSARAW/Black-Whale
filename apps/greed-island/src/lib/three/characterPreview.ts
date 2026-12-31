import * as THREE from 'three'
import { usesTouchLayout } from '../touchLayout'
import type { WardrobeEdition } from '../expeditionWardrobe'
import type { TourCharacter } from '../tourCharacters'
import { makeAdventurer } from './adventurer'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'

function pedestal() {
  const group = new THREE.Group()
  const stone = new THREE.MeshStandardMaterial({ color: '#304340', roughness: 0.81 })
  const edge = new THREE.MeshStandardMaterial({ color: '#8e7451', metalness: 0.28 })

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.79, 0.85, 0.15, 64), stone)
  base.position.y = -0.084
  const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.83, 0.018, 64), edge)
  trim.position.y = -0.125
  group.add(base, trim)
  return group
}

export function startCharacterPreview(
  canvas: HTMLCanvasElement,
  onUnavailable: () => void,
  readWardrobe: () => WardrobeEdition,
) {
  const touch = usesTouchLayout()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !touch, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1 : 1.65))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 20)
  const stand = pedestal()
  const key = new THREE.DirectionalLight('#fff0d4', 2.15)
  key.position.set(3, 5, 6)
  const rim = new THREE.DirectionalLight('#b0e8ed', 1.55)
  rim.position.set(-4, 3, -3)
  scene.add(stand, key, rim, new THREE.HemisphereLight('#e2f1e4', '#676348', 1.72))

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let actor: Awaited<ReturnType<typeof makeAdventurer>> | undefined
  let generation = 0
  let loadedAt = 0

  function draw() {
    renderer.render(scene, camera)
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.position.set(0, 1.38, 4.35 * Math.max(1, 0.8 / camera.aspect))
    camera.lookAt(0, 0.88, 0)
    camera.updateProjectionMatrix()
    draw()
  }

  function updateMotion() {
    renderer.setAnimationLoop(reducedMotion.matches || !actor ? null : render)
    if (reducedMotion.matches) actor?.animate(0, 0, 0)
    draw()
  }

  function render(now: number) {
    actor?.animate(Math.max(0, now - loadedAt) / 1000, 0, 0)
    draw()
  }

  function disposeActor(model: Awaited<ReturnType<typeof makeAdventurer>>) {
    model.root.removeFromParent()
    model.dispose()
    disposeMeshes(model.root)
  }

  async function load(character: TourCharacter) {
    const request = ++generation
    if (actor) disposeActor(actor)
    actor = undefined
    stand.visible = false
    updateMotion()

    const next = await makeAdventurer(character, readWardrobe)
    if (request !== generation) {
      disposeActor(next)
      return
    }

    actor = next
    actor.root.rotation.y = -0.28
    actor.animate(0, 0, 0)
    loadedAt = performance.now()
    stand.visible = true
    scene.add(actor.root)
    updateMotion()
  }

  function contextLost(event: Event) {
    event.preventDefault()
    onUnavailable()
  }

  stand.visible = false
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  canvas.addEventListener('webglcontextlost', contextLost)
  reducedMotion.addEventListener('change', updateMotion)
  resize()

  return {
    load,
    rotate(amount: number) {
      if (!actor) return
      actor.root.rotation.y += amount
      draw()
    },
    dispose() {
      generation++
      renderer.setAnimationLoop(null)
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', contextLost)
      reducedMotion.removeEventListener('change', updateMotion)
      if (actor) disposeActor(actor)
      disposeMeshes(scene)
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
