import * as THREE from 'three'
import { floorOf, theShip } from '$lib/tour/blueprint'
import { standingSurface } from '$lib/tour/standingSurface'
import { CASINO_LOWER_HALL } from '$lib/tour/casinoLayout'
import { TSERRIEDNICH_EXTERIOR } from '$lib/tour/tserriednichRoute'
import { WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import { ease, eyeTarget, filmActor, pistolInHand, type Actor } from './actors'
import cut from './cinemaCues.json'
import { contactShadow, groundPose, lockStride, stepPath } from './cinemaContact'
import { shoulderBag } from './props'
import { point, surfaces, type Point } from './stage'

interface Location {
  id: string
  origin: Point
  colours: [number, number]
}
const hall: Location = {
  id: CASINO_LOWER_HALL,
  origin: [-51, 0, 53],
  colours: [0x493f40, 0xe9c89e],
}
const deck: Location = {
  id: TSERRIEDNICH_EXTERIOR,
  origin: [-52.5, 0, 64.5],
  colours: [0x111925, 0x9cc5d9],
}

const steel = new THREE.MeshLambertMaterial({ color: 0x2e3e48 })
const tarmac = new THREE.MeshLambertMaterial({ color: 0x333941 })
const paint = new THREE.MeshLambertMaterial({ color: 0x999ba0 })
const ocean = new THREE.MeshBasicMaterial({ color: 0x18293a })
const ripple = new THREE.MeshBasicMaterial({ color: 0x213d51 })

function box(material: THREE.Material, size: Point, position: Point) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
  mesh.position.set(...position)
  return mesh
}

function openDeck() {
  const deckSet = new THREE.Group()
  deckSet.add(
    box(tarmac, [69, 0.52, 16.6], [25, -0.26, 0.8]),
    box(ocean, [300, 0.04, 300], [40, -7.8, 90]),
    box(steel, [62, 3.5, 2.2], [22, 1.75, -6.2]),
    box(steel, [67, 0.1, 0.12], [24, 1.06, 9.02]),
    box(steel, [67, 0.06, 0.08], [24, 0.55, 9.02]),
    box(paint, [66, 0.012, 0.09], [24, 0.006, 8.49]),
  )
  for (let x = -8; x < 55; x += 3.4) {
    deckSet.add(
      box(steel, [0.12, 1.12, 0.12], [x, 0.56, 9.02]),
      box(paint, [1.86, 0.01, 0.07], [x, 0.005, 4.74]),
    )
  }
  for (let n = 0; n < 24; n++) {
    deckSet.add(
      box(ripple, [3 + (n % 7) * 2.4, 0.02, 0.055], [3 + ((n * 19) % 68), -7.77, 13 + n * 1.6]),
    )
  }
  return deckSet
}

function sets(location: Location) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(location.colours[0])
  scene.fog = new THREE.FogExp2(location.colours[0], location === deck ? 0.019 : 0.031)
  const key = new THREE.DirectionalLight(location.colours[1], location === deck ? 0.74 : 0.64)
  key.position.set(3, 6, 1.75)
  scene.add(
    location === deck ? openDeck() : surfaces(location.id, location.origin),
    new THREE.HemisphereLight(0xdac7bb, 0x444764, 1.05),
    key,
  )
  const prince = filmActor('prince-tserriednich', scene, { room: location.id })
  shoulderBag(prince)
  pistolInHand(prince)
  const shadow = contactShadow(scene, 0.87)
  return { scene, prince, shadow }
}

function alongStair(at: THREE.Vector3) {
  const ship = theShip()
  const space = ship.spaces.get(hall.id)!
  const plan = ship.plans.get(space.tierId)!
  return (
    standingSurface(plan, [at.x + hall.origin[0], at.z + hall.origin[2]], space) -
    floorOf(space, plan.tier)
  )
}

const lowerTrack = { sample: (distance: number) => point(0.06, 0, distance), floor: alongStair }
const deckTrack = stepPath([point(-0.22, 0, 0.84), point(0.41, 0, 1.67)], () => 0)

function hallShot(place: ReturnType<typeof sets>, t: number) {
  const { scene, prince, shadow } = place
  const z = 0.48 + t * 1.39
  const floor =
    [-0.23, 0, 0.23].reduce((sum, offset) => sum + alongStair(lowerTrack.sample(z + offset)), 0) / 3
  prince.root.position.set(0.06, floor, z)
  prince.root.rotation.y = 0.045
  prince.play(t, 'walk', {
    strideClock: (z * WALK_STRIDE_SECONDS) / WALK_STRIDE_METRES,
    motion: (rig) => {
      rig.figure.rotation.x += 0.12
      rig.arms[1].rotation.x = -0.32
      prince.joints.elbows[1]!.rotation.x -= 0.44
      rig.head.rotation.x += 0.14 * (1 - ease(t, 1.9, 3.15))
    },
  })
  lockStride(prince, z, { track: lowerTrack })
  shadow.position.set(0.06, alongStair(prince.root.position) + 0.018, z)
  return {
    scene,
    lens: {
      at: point(1.82 - 0.12 * t, 2.17 + 0.025 * t, 8.87 - 0.16 * t),
      to: point(0, floor + 0.85, z),
      fov: 54,
    },
    foreseen: false,
    flash: 0,
  }
}

function tires(scene: THREE.Scene, x: number, z: number) {
  const rubber = new THREE.MeshLambertMaterial({ color: 0x10141b })
  const shape = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14)
  for (const dx of [-0.73, 0.76]) {
    for (const dz of [-0.83, 0.83]) {
      const tire = new THREE.Mesh(shape, rubber)
      tire.rotation.x = Math.PI / 2
      tire.position.set(x + dx, 0.32, z + dz)
      scene.add(tire)
    }
  }
}

function barricade(scene: THREE.Scene) {
  const hull = new THREE.MeshLambertMaterial({ color: 0x354149 })
  const light = new THREE.MeshBasicMaterial({ color: 0xffe5b5 })
  const glass = new THREE.MeshLambertMaterial({ color: 0x18212f })
  for (const [index, x] of [8, 11.8, 19, 24.5, 31].entries()) {
    const z = 1.7 + (index % 2) * 4.6
    const flood = new THREE.PointLight(0xffdba5, 35, 11, 1.7)
    flood.position.set(x - 1.92, 1.57, z)
    scene.add(
      box(hull, [2.83, 1.13, 1.76], [x, 0.82, z]),
      box(hull, [1.11, 0.62, 1.62], [x - 0.74, 1.49, z]),
      box(glass, [0.035, 0.32, 1.35], [x - 1.31, 1.55, z]),
      box(light, [0.05, 0.18, 0.27], [x - 1.44, 0.85, z - 0.64]),
      box(light, [0.05, 0.18, 0.27], [x - 1.44, 0.85, z + 0.64]),
      flood,
    )
    tires(scene, x, z)
    for (const side of [-1, 1]) {
      const sentry = filmActor('royal-patrol-1', scene, { room: deck.id, guard: true })
      sentry.root.position.set(x + side * 1.7, 0, z + 0.95 + 0.75 * side)
      sentry.root.rotation.y = -1.75
      pistolInHand(sentry, true)
      sentry.play(index, 'idle')
      groundPose(sentry, 0)
    }
  }
}

function seawardPose(prince: Actor, t: number) {
  const brakes = ease(t, 0.18, 1.53)
  const sees = ease(t, 1.5, 2.4)
  const distance = deckTrack.length * brakes
  prince.root.position.copy(deckTrack.sample(distance))
  prince.root.rotation.y = 0.65 + 0.7 * sees
  prince.play(t, t < 1.53 ? 'walk' : 'idle', {
    strideClock: brakes * 1.26,
    motion: (rig) => {
      const release = ease(t, 5.7, 6.72)
      rig.head.rotation.x -= 0.27 * sees - 0.31 * release
      rig.head.rotation.y -= 0.13 * sees - 0.16 * release
      rig.arms[1].rotation.x = -0.15 - 0.18 * (1 - brakes)
      rig.figure.rotation.y += 0.11 * sees
    },
  })
  if (t < 1.53) lockStride(prince, distance, { track: deckTrack, weight: 1 - ease(t, 1.25, 1.53) })
  else groundPose(prince, 0)
  prince.face(t, { eye: 0.92 - 0.18 * sees, brow: 0.28 * sees, mouthPress: 0.29 })
}

function deckShot(place: ReturnType<typeof sets>, t: number) {
  const { scene, prince, shadow } = place
  seawardPose(prince, t)
  shadow.position.copy(prince.root.position).add(point(0, 0.015, 0))
  const eyes = eyeTarget(prince, -0.09)
  const view = ease(t, 0.35, 2.92)
  return {
    scene,
    lens:
      t < 4.88
        ? {
            at: point(-1.26 + 0.86 * view, 1.99 + 0.74 * view, -0.29 + 0.85 * view),
            to: point(11.4, 1.37, 5.9),
            fov: 63,
          }
        : { at: eyes.clone().add(point(1.21, 0.05, 0.82)), to: eyes, fov: 32 },
    foreseen: false,
    flash: 0,
  }
}

export function makeCoda() {
  const bottom = sets(hall)
  const upper = sets(deck)
  barricade(upper.scene)
  return (t: number) =>
    t < cut.deck ? hallShot(bottom, t - cut.hall) : deckShot(upper, t - cut.deck)
}
