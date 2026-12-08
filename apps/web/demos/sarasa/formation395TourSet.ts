import * as T from 'three'
import { BanquetDetailBuilder } from '$lib/tour/banquetDetailBuilder'

type Point = [number, number, number]

const ink = 0x192227
const panel = 0x667477
const steel = 0x3e4e53
const deck = 0x39464d
const warmWhite = 0xf0ecc9

function box(
  size: Point,
  at: Point,
  { colour, emissive = false }: { colour: number; emissive?: boolean },
) {
  const shape = new T.Mesh(
    new T.BoxGeometry(...size),
    emissive
      ? new T.MeshBasicMaterial({ color: colour })
      : new T.MeshLambertMaterial({ color: colour }),
  )
  shape.position.set(...at)
  return shape
}

function lamp(colour: number, intensity: number, at: Point) {
  const light = new T.PointLight(colour, intensity, 11)
  light.position.set(...at)
  return light
}

function door() {
  const assembly = new T.Group()
  const swing = new T.Group()
  const width = 0.96
  assembly.add(
    box([1.13, 0.06, 0.13], [0, 2.16, 0], { colour: ink }),
    box([0.07, 2.15, 0.13], [-0.53, 1.075, 0], { colour: ink }),
    box([0.07, 2.15, 0.13], [0.53, 1.075, 0], { colour: ink }),
    box([1.01, 0.025, 0.18], [0, 0.013, 0], { colour: steel }),
  )
  swing.position.x = -width / 2
  swing.add(
    box([width, 2.12, 0.065], [width / 2, 1.06, 0], { colour: 0x526265 }),
    box([0.74, 0.018, 0.005], [width / 2, 1.91, 0.034], { colour: steel }),
    box([0.06, 0.18, 0.025], [0.84, 0.98, 0.047], { colour: ink }),
    box([0.12, 0.033, 0.063], [0.79, 1.01, 0.067], { colour: 0x9aa7a7 }),
  )
  assembly.add(swing)
  return { assembly, swing }
}

export function corridor() {
  const scene = new T.Scene()
  scene.background = new T.Color(ink)
  scene.fog = new T.FogExp2(0x26363d, 0.069)
  const into = new BanquetDetailBuilder(T)
  const starboard = 1.52
  const centre = -1.6
  into.box([3.06, 0.14, 17.5], { at: [0, -0.07, -2.7], colour: deck })
  into.box([3.13, 0.11, 17.5], { at: [0, 2.72, -2.7], colour: ink })
  into.box([0.13, 2.7, 17.5], { at: [-starboard, 1.35, -2.7], colour: panel })
  const rightRuns = [
    { begin: -11.45, end: centre - 0.51 },
    { begin: centre + 0.51, end: 6.05 },
  ]
  for (const { begin, end } of rightRuns) {
    into.box([0.13, 2.7, end - begin], { at: [starboard, 1.35, (begin + end) / 2], colour: panel })
    into.box([0.15, 0.12, end - begin], { at: [starboard, 0.06, (begin + end) / 2], colour: steel })
  }
  into.box([0.13, 0.57, 1.02], { at: [starboard, 2.415, centre], colour: panel })
  into.box([0.15, 0.12, 17.5], { at: [-starboard, 0.06, -2.7], colour: steel })
  for (const z of [-10.2, -7, -3.8, -0.6, 2.6, 5.8]) {
    into.box([3.01, 0.1, 0.16], { at: [0, 2.62, z], colour: steel })
    into.box([0.05, 2.7, 0.018], { at: [-1.448, 1.35, z], colour: steel })
    into.box([3.02, 0.003, 0.014], { at: [0, 0.001, z], colour: ink })
    scene.add(box([0.24, 0.031, 0.87], [0, 2.55, z - 1.09], { colour: warmWhite, emissive: true }))
    scene.add(lamp(0xdce9d5, 6.5, [0, 2.37, z - 1.09]))
  }

  const entrance = door()
  entrance.assembly.rotation.y = -Math.PI / 2
  entrance.assembly.position.set(starboard, 0, centre)
  const tag = new T.CanvasTexture(doorLabel())
  tag.colorSpace = T.SRGBColorSpace
  const plaque = new T.Mesh(new T.PlaneGeometry(0.27, 0.11), new T.MeshBasicMaterial({ map: tag }))
  plaque.rotation.y = -Math.PI / 2
  plaque.position.set(1.448, 1.98, centre + 0.74)
  const exit = door().assembly
  exit.position.set(0, 0, -10.38)
  const fixture = into.finish('tier-3-cabin-passage')
  scene.add(
    fixture,
    entrance.assembly,
    plaque,
    exit,
    box([0.04, 0.9, 0.95], [2.54, 1.64, centre], { colour: ink }),
    box([1.1, 0.02, 1.05], [2.02, -0.01, centre], { colour: deck }),
    box([3.07, 2.65, 0.12], [0, 1.325, -10.55], { colour: panel }),
    new T.HemisphereLight(0xb9cfd9, 0x525052, 1.0),
  )
  return { scene, swing: entrance.swing }
}

function doorLabel() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 104
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#22282a'
  ctx.fillRect(0, 0, 256, 104)
  ctx.fillStyle = '#e9e9d4'
  ctx.font = 'bold 68px monospace'
  ctx.textAlign = 'center'
  ctx.fillText('3101', 128, 77)
  return canvas
}

export function reviewRoom() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x131e25)
  scene.fog = new T.FogExp2(0x131e25, 0.16)
  const behind = new BanquetDetailBuilder(T)
  behind.box([8, 3.2, 0.1], { at: [0, 1.6, -1.7], colour: 0x303d48 })
  behind.box([8, 0.08, 0.12], { at: [0, 1.18, -1.63], colour: ink })
  behind.box([8, 0.21, 0.08], { at: [0, 2.17, -1.63], colour: steel })
  behind.box([1.98, 0.1, 0.83], { at: [0.14, 1.17, 0.66], colour: 0x323d42 })
  behind.box([0.61, 0.12, 0.27], { at: [-1.48, 1.64, -1.59], colour: ink })
  scene.add(
    behind.finish('review-compartment'),
    box([0.47, 0.027, 0.028], [-1.48, 1.64, -1.442], { colour: warmWhite, emissive: true }),
    new T.HemisphereLight(0xc9d2dc, 0x68626a, 1.1),
  )
  const key = new T.DirectionalLight(0xffe6c6, 1.65)
  key.position.set(-2.2, 3.05, 1.1)
  const rim = new T.DirectionalLight(0x96cad7, 1.6)
  rim.position.set(1.8, 2.5, -2.6)
  scene.add(key, rim)
  return scene
}

export function camcorder(feed: HTMLCanvasElement) {
  const prop = new T.Group()
  const base = box([0.21, 0.125, 0.3], [0, 0.074, 0], { colour: 0x1e272b })
  const lens = new T.Mesh(
    new T.CylinderGeometry(0.062, 0.057, 0.06, 24),
    new T.MeshLambertMaterial({ color: ink }),
  )
  lens.rotation.x = Math.PI / 2
  lens.position.set(-0.025, 0.082, -0.176)
  const monitor = box([0.27, 0.162, 0.024], [0.209, 0.096, 0.044], { colour: 0x151d22 })
  const map = new T.CanvasTexture(feed)
  map.colorSpace = T.SRGBColorSpace
  const face = new T.Mesh(
    new T.PlaneGeometry(0.245, 0.138),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
  )
  face.position.copy(monitor.position)
  face.position.z -= 0.013
  face.rotation.y = Math.PI
  // Hinrigh watches from behind the desk, opposite the camcorder lens side of the shot.
  prop.add(base, lens, monitor, face)
  prop.position.set(0.17, 1.225, 0.56)
  return { prop, face, map }
}
