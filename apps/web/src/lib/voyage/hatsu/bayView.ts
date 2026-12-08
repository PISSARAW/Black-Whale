import * as THREE from 'three'
import { buildLaunchPod, LIFEBOAT_BAY } from '$lib/tour/lifeboatBayView'
import { theShip } from '$lib/tour/blueprint'
import { createBungeeWake } from '$lib/components/home/bungeeWake'
import { BOW_ATTACHMENT, STERN, moorings } from '$lib/components/home/bungeeSimulation'
import { openSea, seaHeight } from '../water'
import { mangaSky } from '../sky'
import { traverseeHull } from '../traverseeHull'
import { berth, gateX, type HatsuBay } from './baySimulation'
import { createBayPicking, type PickTarget } from './bayPicking'
import { makeBayStations } from './bayStations'
import { createBlinkyView } from './blinkyView'

const swatch = (value: string) => ({ value: new THREE.Color(value) })
const up = new THREE.Vector3(0, 1, 0)

function block(size: [number, number, number], color: number) {
  return new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color, roughness: 0.48 }),
  )
}

function makeBayHardware() {
  const hardware = new THREE.Group()
  const gate = block([0.3, 1.65, 5], 0x85705b)
  gate.position.set(gateX, 0.6, 0)
  hardware.add(gate)
  for (const z of [-2.64, 2.64]) {
    const post = block([0.54, 2.45, 0.52], 0x3f4b51)
    post.position.set(gateX, 0.56, z)
    hardware.add(post)
  }
  const pier = block([7.5, 0.78, 2.55], 0x607478)
  pier.position.set(-1.6, -0.04, -4.25)
  const davit = block([0.42, 4.7, 0.43], 0xcaa776)
  davit.position.set(0, 2, -3.27)
  const boom = block([0.36, 0.4, 3.65], 0xcaa776)
  boom.position.set(0, 4.25, -1.6)
  hardware.add(pier, davit, boom)
  return { hardware, gate, davit, boom }
}

function cylinder(color: string) {
  return new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.034, 1, 8),
    new THREE.MeshBasicMaterial({ color }),
  )
}

function connect(mesh: THREE.Mesh, left: THREE.Vector3, right: THREE.Vector3) {
  const direction = right.clone().sub(left)
  mesh.position.copy(left).lerp(right, 0.5)
  mesh.scale.y = direction.length()
  mesh.quaternion.setFromUnitVectors(up, direction.normalize())
}

function disposeScene(scene: THREE.Scene) {
  const materials = new Set<THREE.Material>()
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return
    object.geometry.dispose()
    for (const material of [object.material].flat()) materials.add(material)
  })
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) value.dispose()
    }
    material.dispose()
  }
}

function aimCentre(targets: PickTarget<string>[]) {
  if (!targets.length) return undefined
  return targets.reduce(
    (centre, target) => centre.addScaledVector(target.position, 1 / targets.length),
    new THREE.Vector3(),
  )
}

export function mountHatsuBay(canvas: HTMLCanvasElement, gumColor: string) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.1, 1000)
  const horizon = swatch('#9bbaba')
  const sky = mangaSky({
    horizon,
    zenith: swatch('#3b667b'),
    cloud: swatch('#dfd2bd'),
    tint: { value: 1 },
  })
  const phase = { value: 0 }
  const ocean = openSea(phase, {
    span: 208,
    segments: 246,
    waveScale: { value: 0.24 },
    wakeScale: { value: 0 },
    daylight: { value: 1 },
    palette: {
      horizon,
      air: horizon,
      water: swatch('#174d57'),
      foam: swatch('#b0cfd2'),
      tint: { value: 1 },
    },
  })
  const positions = ocean.geometry.getAttribute('position')
  for (let vertex = 0; vertex < positions.count; vertex++) {
    const x = positions.getX(vertex)
    const z = positions.getZ(vertex)
    positions.setX(vertex, x * (1 + (x / 104) ** 4))
    positions.setZ(vertex, z * (1 + (z / 104) ** 4))
  }
  const height = (x: number, z: number) =>
    seaHeight(x, z, { wave: 0.24, phase: phase.value, wake: 0 })
  const foam = createBungeeWake(height)
  const blueprint = theShip()
  const ship = traverseeHull(blueprint)
  ship.position.set(155, 0, -80)
  ship.scale.setScalar(0.47)
  ship.rotation.y = -1.18
  const placement = blueprint.plans
    .get('tier-1-c')!
    .structures.find((part) => part.kind === 'lifeboat' && part.spaceId === LIFEBOAT_BAY)!
  const { root: pod, cradle } = buildLaunchPod(THREE, placement)
  for (const child of cradle.children) {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose()
      child.material.dispose()
    }
  }
  cradle.removeFromParent()
  const boatRoot = new THREE.Group()
  pod.position.y = -0.77
  pod.scale.setScalar(0.68)
  const crate = block([0.45, 0.38, 0.65], 0x88664f)
  crate.position.y = 1.32
  boatRoot.add(pod, crate)
  const updateBlinky = createBlinkyView(boatRoot)
  const buoy = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 24, 12).scale(1, 0.63, 1),
    new THREE.MeshStandardMaterial({ color: 0xf3b36b }),
  )
  const line = cylinder(gumColor)
  const cable = cylinder('#a68b73')
  const towFloat = block([1.13, 0.54, 0.9], 0xab7849)
  const floatLine = cylinder('#e6c6a3')
  const progress = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineDashedMaterial({ color: 0xf8c986, dashSize: 0.2, gapSize: 0.12 }),
  )
  const { hardware, gate, davit, boom } = makeBayHardware()
  const stations = makeBayStations({ boat: boatRoot, deck: hardware, pod })
  const picking = createBayPicking<string>(canvas, camera)
  const obstacle = block([0.83, 0.82, 0.68], 0xb65f42)
  obstacle.position.set(0.62, 0.72, -3.18)
  const bundle = block([0.42, 0.4, 0.58], 0x744e75)
  const plate = block([0.3, 0.65, 0.9], 0xb69b77)
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 12, 8),
    new THREE.MeshBasicMaterial({ color: '#49696b' }),
  )
  lamp.position.set(1.75, 1.1, -3.1)
  plate.position.set(-0.2, 0.48, -3.04)
  const quay = block([15, 0.82, 0.46], 0x607478)
  quay.position.set(2.6, 0.1, -2.9)
  const fender = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 24, 12).scale(1.75, 0.55, 0.85),
    new THREE.MeshStandardMaterial({ color: '#b88e66', roughness: 0.86 }),
  )
  hardware.add(obstacle, bundle, plate, lamp, quay, fender)
  const headlight = new THREE.DirectionalLight('#fff2d6', 2.65)
  headlight.position.set(-16, 29, 17)
  const fill = new THREE.HemisphereLight('#d4e4ee', '#56656a', 1.75)
  const probe = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 10),
    new THREE.MeshBasicMaterial({ color: gumColor }),
  )
  scene.add(
    sky.mesh,
    ocean,
    foam.mesh,
    ship,
    boatRoot,
    hardware,
    buoy,
    line,
    cable,
    towFloat,
    floatLine,
    progress,
    probe,
    headlight,
    fill,
  )

  const eye = new THREE.Vector3()
  let followX = 0
  let followZ = 0
  let previous: HatsuBay | undefined
  let previousForecast: HatsuBay['forecast'] | undefined

  function placeHull(game: HatsuBay) {
    const { boat, systems } = game.world
    const c = Math.cos(boat.yaw)
    const s = Math.sin(boat.yaw)
    const ahead = height(boat.x + 2.6 * c, boat.z + 2.6 * s)
    const aft = height(boat.x - 3.2 * c, boat.z - 3.2 * s)
    const port = height(boat.x + s, boat.z - c)
    const starboard = height(boat.x - s, boat.z + c)
    const roll =
      Math.atan2(starboard - port, 2) * (1 - systems.assistance * 0.72) +
      systems.ballast * 0.32 +
      boat.flood * 0.21
    boatRoot.visible = !systems.stored
    boatRoot.position.set(
      boat.x,
      boat.height + (ahead + aft + port + starboard) / 4 - boat.flood * 0.57 - systems.cargo * 0.16,
      boat.z,
    )
    boatRoot.rotation.set(roll, -boat.yaw, Math.atan2(ahead - aft, 5.8), 'YXZ')
    crate.visible = systems.cargo > 0.05
    crate.scale.setScalar(0.45 + systems.cargo * 0.95)
  }

  function placeLines(game: HatsuBay) {
    const { systems, boat } = game.world
    const anchor = systems.tow ? moorings[systems.tow < 0 ? 'port' : 'starboard'] : berth
    buoy.position.set(anchor.x, height(anchor.x, anchor.z) + 0.15, anchor.z)
    buoy.visible = line.visible = Boolean((systems.tow || systems.moored) && !systems.stored)
    const attachment = systems.tow ? BOW_ATTACHMENT : -STERN
    if (line.visible)
      connect(line, boatRoot.localToWorld(new THREE.Vector3(attachment, 0.63, 0)), buoy.position)
    cable.visible = boat.height > 0 && !systems.stored
    if (cable.visible)
      connect(
        cable,
        new THREE.Vector3(0, 4.2, 0),
        boatRoot.position.clone().add(new THREE.Vector3(0, 1.1, 0)),
      )
  }

  function placeHardware(game: HatsuBay) {
    const { systems, boat } = game.world
    gate.position.y = 0.66 + boat.gate * 2.15
    hardware.visible = !game.intake || boat.x < 14
    davit.visible = boom.visible = systems.suspended > 0
    gate.visible = systems.hatch < 1 || boat.gate < 1
    obstacle.visible = systems.obstruction > 0
    obstacle.scale.y = systems.obstruction
    towFloat.visible = floatLine.visible =
      systems.coupling > 0.1 && systems.suspended === 0 && !systems.stored
    const float = boatRoot.localToWorld(new THREE.Vector3(-4.65, 0, 0))
    towFloat.position.set(float.x, height(float.x, float.z) + 0.06, float.z)
    towFloat.rotation.y = -boat.yaw
    if (floatLine.visible)
      connect(
        floatLine,
        boatRoot.localToWorld(new THREE.Vector3(-STERN, 0.28, 0)),
        towFloat.position,
      )
  }

  function placeProps(game: HatsuBay) {
    const { systems } = game.world
    const progress = game.animated('probe')
    bundle.visible = Boolean(systems.stored)
    bundle.position.set(-2.3 + progress * 3.2, 0.56, -3.4 + progress * 0.8)
    quay.visible = Boolean(systems.wall)
    fender.visible = Boolean(systems.fender)
    fender.position.set(game.world.boat.x + 0.4, height(game.world.boat.x, -2.4) + 0.1, -2.4)
    plate.visible = systems.deformation > 0
    plate.rotation.x = systems.deformation * 0.7
    plate.scale.y = 1 - systems.deformation * 0.32
    lamp.material.color.set(systems.signal >= 0.8 ? '#82e8b3' : '#d1965a')
  }

  function updateForecast(game: HatsuBay) {
    if (previousForecast === game.forecast) return
    previousForecast = game.forecast
    progress.geometry.dispose()
    progress.geometry = new THREE.BufferGeometry().setFromPoints(
      game.forecast.map(({ x, z }) => new THREE.Vector3(x, 0.33, z)),
    )
    progress.computeLineDistances()
  }

  const resize = () => {
    const width = Math.max(1, canvas.clientWidth)
    const height = Math.max(1, canvas.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  return {
    pick: picking.pick,
    render(game: HatsuBay, waterTime: number) {
      phase.value = waterTime * 0.62
      if (game !== previous) {
        followX = followZ = 0
        previous = game
      }
      placeHull(game)
      placeHardware(game)
      placeLines(game)
      placeProps(game)
      const location = game.animated('probe')
      probe.visible = location > 0 && game.world.boat.x < 20
      probe.position.set(-3.2 + location * 7.6, 1.15 + Math.sin(location * Math.PI) * 0.65, -4.3)
      updateForecast(game)
      foam.update(game.wake, game.time)
      const targets = [...stations.update(game), ...updateBlinky(game, waterTime)]
      const { x, z } = game.world.boat
      const focus = aimCentre(targets)
      followX = THREE.MathUtils.lerp(followX, focus?.x ?? x, 0.08)
      followZ = THREE.MathUtils.lerp(followZ, focus?.z ?? z, 0.08)
      const wide = camera.aspect < 1.4 ? 1.18 : 1
      const range = game.intake ? 10.5 : 12.6
      eye.set(followX - range * wide, 7.7 * wide, followZ + 5.2 * wide)
      camera.position.copy(eye)
      camera.lookAt(followX + 0.35, 1.85, followZ - 0.75)
      sky.mesh.position.copy(eye)
      renderer.render(scene, camera)
      return picking.update(targets)
    },
    dispose() {
      observer.disconnect()
      disposeScene(scene)
      renderer.dispose()
    },
  }
}
