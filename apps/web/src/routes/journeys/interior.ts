import * as THREE from 'three'
import { theShip, type Ship } from '$lib/tour/blueprint'
import { TierView, type BuiltTierView } from '$lib/tour/TierView'
import { createDeckMaterials } from '$lib/tour/deckMaterials'
import { qualityProfile } from '$lib/tour/quality'
import { EMPTY_WORLD } from '$lib/tour/cast/worldPieces'
import { standingSurface } from '$lib/tour/standingSurface'
import { placeTourCamera } from '$lib/components/tour/TourCameraPlacement'
import type { Stage } from './journeyReader'

// Include adjoining rooms in the same cutaway, so doors open onto the interior.
// Keep Ship’s world coordinates, so the very same lens works in the full tour.
function isolate(ship: Ship, space: string, model: Stage['chart']['model']) {
  const room = ship.spaces.get(space)!
  const plan = ship.plans.get(room.tierId)!
  const spaces = plan.spaces.filter(
    (s) =>
      model.some((m) => m.space === s.id) ||
      (space.startsWith('tier-1-banquet-hall') && s.locationId === room.locationId) ||
      (space.startsWith('tier-1-princes-front-corridor-') &&
        s.id.startsWith('tier-1-royal-residential-approach-')),
  )
  const ids = new Set(spaces.map((s) => s.id))
  const slice = {
    ...plan,
    spaces,
    walls: plan.walls.filter((w) => ids.has(w.spaceId)),
    structures: plan.structures.filter((s) => ids.has(s.spaceId)),
    doorways: plan.doorways.filter((d) => ids.has(d.a) || ids.has(d.b)),
    columns: new Map([...plan.columns].filter(([id]) => ids.has(id))),
  }
  return { ...ship, plans: new Map(ship.plans).set(room.tierId, slice) }
}

export function preview(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(68, 1, 0.038, 300)
  scene.background = new THREE.Color(0x7394a1)
  scene.add(new THREE.AmbientLight(0xfffcf6, 2.65))
  const materials = createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: true }))
  const tier = new TierView(THREE, materials)
  const ship = theShip()
  let built: BuiltTierView | undefined
  let previous = ''
  let pending = 0
  let lens: Stage['lens'] | undefined
  let eye = 1.62

  function clear() {
    if (!built) return
    scene.remove(built.root)
    tier.dispose(built)
    built = undefined
  }
  function focus(next: Stage['lens'], model: Stage['chart']['model']) {
    const space = ship.spaces.get(next.space)!
    const key = model.map((m) => m.space).join('|')
    if (previous !== key || !built) {
      clear()
      scene.background = new THREE.Color(
        space.id.includes('exterior') || space.id === 'kakin-departure-festival'
          ? 0x7394a1
          : 0x101a20,
      )
      built = tier.build({
        ship: isolate(ship, space.id, model),
        world: EMPTY_WORLD,
        tierId: space.tierId,
        reveal: false,
        dustScale: 0,
      })
      scene.add(built.root)
      previous = key
    }
    lens = next
    eye = standingSurface(ship.plans.get(space.tierId)!, next.at, space) + (next.eye ?? 1.62)
  }
  function draw(yaw: number, pitch: number) {
    if (!lens) return
    placeTourCamera({
      camera,
      at: lens.at,
      eye,
      yaw: lens.heading + yaw,
      pitch: Math.max(-1.43, Math.min(1.43, lens.pitch + pitch)),
      roll: 0,
      pullback: 0,
    })
    if (!pending)
      pending = requestAnimationFrame(() => {
        pending = 0
        renderer.render(scene, camera)
      })
  }
  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    if (built) renderer.render(scene, camera)
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  return {
    focus,
    draw,
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(pending)
      clear()
      for (const material of Object.values(materials))
        if (material instanceof THREE.Material) material.dispose()
      renderer.dispose()
    },
  }
}
