import * as THREE from 'three'
import { departure } from './expedition/port'
import { navigation } from './deckNavigation'
import { traverseeHull } from '../../voyage/traverseeHull'
import { mangaSky } from '../../voyage/sky'
import { openSea } from '../../voyage/water'
import { royalOutline } from '../../tour/gangwayView'
import { pointInPolygon, distanceToBoundary } from '../../tour/geometry'
import { theShip } from '../../tour/blueprint'
import { smooth } from '../urban/approach'
import { clipAbove, roomAt } from './shipRooms'
import type { Original } from './originals'
import type { Eye } from './render'

const swatch = (color: number) => ({ value: new THREE.Color(color) })
function ocean() {
  const horizon = swatch(0x9bbaba)
  const sky = mangaSky({
    horizon,
    zenith: swatch(0x3b667b),
    cloud: swatch(0xe4d7c2),
    tint: { value: 1 },
  })
  const phase = { value: 0 }
  const sea = openSea(phase, {
    span: 1600,
    segments: 192,
    waveScale: { value: 0.65 },
    wakeScale: { value: 1 },
    daylight: sky.daylight,
    palette: {
      horizon,
      air: horizon,
      water: swatch(0x164d57),
      foam: swatch(0xbad9db),
      tint: { value: 1 },
    },
  })
  return { sea, sky, phase }
}
function releaseHull(root: THREE.Group) {
  const assets = new Set<{ dispose: () => void }>()
  root.traverse((obj) => {
    if (obj instanceof THREE.InstancedMesh) assets.add(obj)
    if (!(obj instanceof THREE.Mesh || obj instanceof THREE.Line)) return
    assets.add(obj.geometry)
    for (const material of Array.isArray(obj.material) ? obj.material : [obj.material]) {
      assets.add(material)
      if (material.map) assets.add(material.map)
    }
  })
  assets.forEach((asset) => asset.dispose())
  root.removeFromParent()
}

// Recover the liner's metre frame from La Traversée, so the deck, the rooms
// and the eye all use the tour's units, even if the voyage scale changes.
function vessel(scene: THREE.Scene, floor: number, anchor?: Original['at']) {
  const ship = traverseeHull()
  const liner = ship.getObjectByName('royal-liner-exterior')!
  liner.visible = true
  const root = new THREE.Group()
  const { sea, sky, phase } = ocean()
  root.add(ship, sea, sky.mesh)
  root.scale.setScalar(1 / liner.scale.x)
  root.position.copy(liner.position).multiplyScalar(-root.scale.x)
  root.position.y -= floor
  if (anchor) {
    root.position.x += anchor[0]
    root.position.z += anchor[1]
  }
  root.updateMatrixWorld()
  sea.material.uniforms.worldToSea!.value.copy(root.matrixWorld).invert()
  // An oblique section reveals each row gradually instead of removing an
  // entire horizontal slab in a single frame.
  const cut = new THREE.Plane(new THREE.Vector3(-0.32, -1, 0.18).normalize(), 600)
  clipAbove(ship, cut)
  scene.add(root)
  return {
    ship,
    update(camera: THREE.PerspectiveCamera, v: Eye, interior: boolean) {
      const h = v.height
      if (interior) {
        const altitude = -55 + 245 * smooth(22, 151, h)
        cut.constant = -cut.normal.dot(new THREE.Vector3(v.x, altitude, v.z))
      } else cut.constant = 600
      sky.daylight.value = 1 - 0.88 * (v.darkness ?? Number(!!v.night))
      phase.value = (v.seconds ?? 0) * 0.12
      const orbit = smooth(160, 340, h)
      const tilt = orbit * (1 - smooth(500, 1450, h))
      camera.position.x -= tilt * h * 1.65
      camera.position.z += tilt * h * 2.25
      const target = new THREE.Vector3()
      camera.getWorldDirection(target)
      target.multiplyScalar(h).add(new THREE.Vector3(v.x, h, v.z))
      target.lerp(
        new THREE.Vector3(root.position.x, -180 * smooth(150, 390, h), root.position.z),
        orbit,
      )
      if (orbit > 0) {
        const overhead = camera.quaternion.clone()
        camera.lookAt(target)
        camera.quaternion.slerp(overhead, 1 - smooth(160, 225, h))
      }
      sky.mesh.position.copy(root.worldToLocal(camera.position.clone()))
    },
    dispose: () => releaseHull(root),
  }
}
function bridge(scene: THREE.Scene, id: number, free: boolean): Original {
  const outline = royalOutline()
  const floor = theShip().plans.get('tier-1')!.tier.elevation - 0.48
  const hull = vessel(scene, floor)
  const nav = free ? navigation(scene, id, hull.ship) : undefined
  return {
    nav,
    source:
      id === 115
        ? 'voyage/black-whale'
        : id === 116
          ? 'tour/tier-1-princes-front-corridor-starboard'
          : 'tour/tier-2-screening-room',
    at: id === 115 ? [-94, 47, Math.PI / 2 + 0.52] : arrival(id),
    extent: 5200,
    look: id === 115 ? -0.13 : 0,
    accepts: ({ x, z }) => {
      if (nav && !nav.outside) return nav.accepts({ x, z })
      if (x > -79 && x < 111 && Math.abs(z) < 56) return false
      if (Math.abs(x + 83) < 11.4 && Math.abs(z + 22) < 5.9) return false
      return pointInPolygon([x, z], outline) && distanceToBoundary([x, z], outline) > 0.7
    },
    frame(camera, v) {
      nav?.frame(camera, v)
      hull.update(camera, v, !!nav && !nav.outside)
    },
    dispose() {
      nav?.dispose()
      hull.dispose()
    },
  }
}
function arrival(id: number): Original['at'] {
  if (id === 114) return [0, 11, Math.PI]
  if (id === 116) return [18.5, 23.5, Math.PI / 2]
  return [-48, 29.75, -Math.PI / 2]
}
export function shipSite(scene: THREE.Scene, id: number, free = true): Original {
  scene.background = new THREE.Color(0x9bbaba)
  const sun = new THREE.DirectionalLight(0xffedce, 2.5)
  sun.position.set(-16, 29, 17)
  scene.add(sun, new THREE.HemisphereLight(0xd2e5f4, 0x526467, 1.75))
  if (id === 115 || (id !== 114 && free)) return bridge(scene, id, free)
  return shipRoom(scene, id)
}
function shipRoom(scene: THREE.Scene, id: number): Original {
  const room = roomAt(scene, id)
  const quay = id === 114 ? departure() : undefined
  const sky = room.root.getObjectByName('departure-sky')
  if (quay) scene.add(quay)
  sky?.scale.setScalar(3)
  const hull = id === 114 ? undefined : vessel(scene, room.floor)
  return {
    source: room.source,
    names: [room.space.name, room.space.nameFr],
    at: id === 116 ? room.at : arrival(id),
    extent: hull ? 5200 : 66,
    look: id === 114 ? -0.31 : id === 117 ? -0.09 : 0,
    stops: quay
      ? [
          { label: ['Ceremony', 'Estrade'], x: 0, z: 11, yaw: Math.PI, look: -0.31 },
          { label: ['Quayside', 'Quai'], x: -14, z: -8, yaw: Math.PI + 0.06, look: -0.41 },
        ]
      : undefined,
    accepts: room.accepts,
    frame(camera, v) {
      if (sky instanceof THREE.Mesh)
        sky.material.color.setScalar(1 - 0.935 * (v.darkness ?? Number(!!v.night)))
      hull?.update(camera, v, true)
      room.update(v.height)
    },
    dispose() {
      if (quay) releaseHull(quay)
      hull?.dispose()
      room.dispose()
    },
  }
}
