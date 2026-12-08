import { createBayPicking, type Marker, type PickTarget } from '$lib/voyage/hatsu/bayPicking'
import * as THREE from 'three'
import { mangaSky } from '$lib/voyage/sky'
import { traverseeHull } from '$lib/voyage/traverseeHull'
import { openSea, seaHeight } from '$lib/voyage/water'
import { theShip } from '$lib/tour/blueprint'
import { buildLaunchPod, LIFEBOAT_BAY } from '$lib/tour/lifeboatBayView'
import {
  BOW_ATTACHMENT,
  BUNGEE_STEP,
  STERN,
  createBungeeSimulation,
  moorings,
  type MooringSide,
} from './bungeeSimulation'
import { createBungeeWake } from './bungeeWake'

const SIDES = ['port', 'starboard'] as const
const BUOY_RING_Y = 0.96
const BOW_RING_Y = 1.48

const swatch = (color: string) => ({ value: new THREE.Color(color) })

function extendWater(geometry: THREE.PlaneGeometry) {
  // Keep the fine wave mesh under the lifeboat and stretch its far edge to the horizon.
  const positions = geometry.getAttribute('position')
  const halfSpan = geometry.parameters.width / 2
  const extend = (value: number) => value * (1 + 1.18 * (value / halfSpan) ** 4)
  for (let vertex = 0; vertex < positions.count; vertex++) {
    positions.setX(vertex, extend(positions.getX(vertex)))
    positions.setZ(vertex, extend(positions.getZ(vertex)))
  }
}

function makeBuoy(color: number) {
  const mesh = new THREE.Group()
  const float = new THREE.Mesh(
    new THREE.SphereGeometry(0.7, 24, 16).scale(1, 0.55, 1),
    new THREE.MeshStandardMaterial({ color, roughness: 0.43, metalness: 0.18 }),
  )
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.39, 0.45, 16),
    new THREE.MeshStandardMaterial({ color: 0xcbd6d6, roughness: 0.52 }),
  )
  cap.position.y = 0.48
  const ring = makeRing(0.18)
  ring.position.y = BUOY_RING_Y - 0.12
  mesh.add(float, cap, ring)
  return mesh
}

function makeRing(radius: number) {
  return new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.042, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xffddaa, metalness: 0.5, roughness: 0.32 }),
  )
}

export type BungeeTarget = 'bow' | 'port' | 'starboard' | 'release'

export type BungeeBay = ReturnType<typeof mountBungeeBay>
export type BungeeBayStatus = {
  hooked: boolean
  snapped: boolean
  side: MooringSide | null
  port: boolean
  starboard: boolean
}

export function mountBungeeBay(
  canvas: HTMLCanvasElement,
  onStatus: (status: BungeeBayStatus) => void,
  onTargets: (targets: Marker<BungeeTarget>[]) => void,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.1, 1000)
  const picking = createBayPicking<BungeeTarget>(canvas, camera)
  const horizon = swatch('#9bbaba')
  const sky = mangaSky({
    horizon,
    zenith: swatch('#3b667b'),
    cloud: swatch('#e4d7c2'),
    tint: { value: 1 },
  })
  const phase = { value: 0 }
  const swell = 0.24
  const ground = openSea(phase, {
    span: 204,
    segments: 248,
    waveScale: { value: swell },
    wakeScale: { value: 0 },
    daylight: { value: 1 },
    palette: {
      horizon,
      air: horizon,
      water: swatch('#164d57'),
      foam: swatch('#bad9db'),
      tint: { value: 1 },
    },
  })
  extendWater(ground.geometry)
  const heightAt = (x: number, z: number) =>
    seaHeight(x, z, { wave: swell, phase: phase.value, wake: 0 })
  const wake = createBungeeWake(heightAt)
  const blueprint = theShip()
  const ship = traverseeHull(blueprint)
  ship.position.set(158, 0, -79)
  ship.scale.setScalar(0.5)
  ship.rotation.y = -1.15
  const placement = blueprint.plans
    .get('tier-1-c')!
    .structures.find((part) => part.kind === 'lifeboat' && part.spaceId === LIFEBOAT_BAY)!
  const { root: pod, cradle } = buildLaunchPod(THREE, placement)
  pod.scale.setScalar(0.68)
  cradle.removeFromParent()
  cradle.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose()
      object.material.dispose()
    }
  })
  const boat = new THREE.Group()
  // Keep the capsule's waterline near the origin of its moving frame.
  pod.position.y = -0.78
  const bowRing = makeRing(0.16)
  bowRing.position.set(BOW_ATTACHMENT, BOW_RING_Y, 0)
  const cleatBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.13, 0.63, 12),
    new THREE.MeshStandardMaterial({ color: 0x767a7b, roughness: 0.45 }),
  )
  cleatBase.position.set(BOW_ATTACHMENT, BOW_RING_Y - 0.34, 0)
  boat.add(pod, cleatBase, bowRing)
  const buoys = { port: makeBuoy(0xdf695c), starboard: makeBuoy(0x5cae99) }
  const tether = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 1, 12),
    new THREE.MeshStandardMaterial({
      color: 0xffa4d6,
      emissive: 0xf05eaa,
      emissiveIntensity: 0.95,
      roughness: 0.32,
    }),
  )
  const sun = new THREE.DirectionalLight(0xffedce, 2.5)
  sun.position.set(-16, 29, 17)
  const fill = new THREE.HemisphereLight(0xd2e5f4, 0x526467, 1.75)
  scene.add(sky.mesh, ground, wake.mesh, ship, boat, buoys.port, buoys.starboard, tether, sun, fill)
  const vertical = new THREE.Vector3(0, 1, 0)
  const bow = new THREE.Vector3()
  const anchor = new THREE.Vector3()
  const direction = new THREE.Vector3()
  const eye = new THREE.Vector3()
  let simulation = createBungeeSimulation()
  let frame: number
  let lastTime: number | undefined
  let accumulator = 0
  let statusKey = ''
  let followX = 0
  let followZ = 0
  let waterTime = 0
  let disposed = false

  function reportStatus() {
    const { hooked, snapped, side } = simulation
    const port = simulation.inRange('port')
    const starboard = simulation.inRange('starboard')
    const key = `${hooked}-${snapped}-${side}-${port}-${starboard}`
    if (key === statusKey) return
    statusKey = key
    onStatus({ hooked, snapped, side, port, starboard })
  }

  function placeBoat() {
    const { x, z, yaw } = simulation.boat
    const c = Math.cos(yaw)
    const s = Math.sin(yaw)
    const front = heightAt(x + BOW_ATTACHMENT * c, z + BOW_ATTACHMENT * s)
    const rear = heightAt(x - STERN * c, z - STERN * s)
    const left = heightAt(x + s, z - c)
    const right = heightAt(x - s, z + c)
    boat.position.set(x, (front + rear + left + right) * 0.25, z)
    boat.rotation.set(
      Math.atan2(right - left, 2),
      -yaw,
      Math.atan2(front - rear, BOW_ATTACHMENT + STERN),
      'YXZ',
    )
  }

  function placeMoorings() {
    for (const side of SIDES) {
      const { x, z } = moorings[side]
      buoys[side].position.set(x, heightAt(x, z) + 0.12, z)
    }
    const side = simulation.side
    tether.visible = side !== null
    if (!side) return
    bowRing.getWorldPosition(bow)
    const buoy = buoys[side].position
    anchor.set(buoy.x, buoy.y + BUOY_RING_Y - 0.12, buoy.z)
    direction.subVectors(anchor, bow)
    tether.position.copy(bow).lerp(anchor, 0.5)
    tether.scale.y = direction.length()
    tether.quaternion.setFromUnitVectors(vertical, direction.normalize())
  }

  function placeCamera(dt: number) {
    const follow = 1 - Math.exp(-dt * 2.9)
    followX = THREE.MathUtils.lerp(followX, simulation.boat.x, follow)
    followZ = THREE.MathUtils.lerp(followZ, simulation.boat.z, follow)
    const wide = camera.aspect < 1.35 ? 1.16 : 1
    eye.set(followX - 14.5 * wide, 7.15 * wide, followZ + 3.5 * wide)
    camera.position.copy(eye)
    camera.lookAt(followX + 0.35, 2.0, followZ - 0.65)
    sky.mesh.position.copy(eye)
  }

  function resize() {
    const width = Math.max(1, canvas.clientWidth)
    const height = Math.max(1, canvas.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  function reportTargets() {
    const targets: PickTarget<BungeeTarget>[] = []
    const port = simulation.inRange('port')
    const starboard = simulation.inRange('starboard')
    if (simulation.hooked || port || starboard) {
      targets.push({
        id: simulation.hooked ? 'release' : 'bow',
        position: bowRing.getWorldPosition(new THREE.Vector3()),
      })
    }
    for (const side of SIDES) {
      if (simulation.side === side || !simulation.inRange(side)) continue
      targets.push({
        id: side,
        position: buoys[side].position.clone().add(new THREE.Vector3(0, 0.75, 0)),
      })
    }
    onTargets(picking.update(targets))
  }

  function render(now: number) {
    const dt = lastTime === undefined ? 0 : Math.min(0.1, (now - lastTime) / 1000)
    lastTime = now
    waterTime += dt
    phase.value = waterTime * 0.62
    accumulator += dt
    while (accumulator >= BUNGEE_STEP) {
      simulation.step()
      accumulator -= BUNGEE_STEP
    }
    placeBoat()
    placeMoorings()
    placeCamera(dt)
    wake.update(simulation.wake, simulation.time)
    renderer.render(scene, camera)
    reportStatus()
    reportTargets()
    frame = requestAnimationFrame(render)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  frame = requestAnimationFrame(render)

  return {
    pick: picking.pick,
    attach() {
      simulation.attach()
      reportStatus()
    },
    pull(side: MooringSide) {
      simulation.pull(side)
      reportStatus()
    },
    release() {
      simulation.release()
      reportStatus()
    },
    reset() {
      simulation = createBungeeSimulation()
      accumulator = followX = followZ = waterTime = 0
      reportStatus()
    },
    dispose() {
      if (disposed) return
      disposed = true
      observer.disconnect()
      cancelAnimationFrame(frame)
      const materials = new Set<THREE.Material>()
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return
        object.geometry.dispose()
        for (const material of [object.material].flat()) materials.add(material)
      })
      for (const material of materials) {
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) value.dispose()
        }
        material.dispose()
      }
      renderer.dispose()
    },
  }
}
