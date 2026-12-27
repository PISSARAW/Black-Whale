import type * as Three from 'three'
import { BanquetDetailBuilder, type Point3 } from './banquetDetailBuilder'
import type { TierPlan } from './blueprint'
import { floorOf } from './blueprint'

export const DEPARTURE_FESTIVAL = 'kakin-departure-festival'
const brick = 0x8a827d
const cream = 0xd7c5a8
const drape = 0x864055
const timber = 0x534738

function stageCanopy(into: BanquetDetailBuilder) {
  into.box([15.7, 0.18, 2.55], { at: [0, 4.82, -1.3], colour: cream })
  into.box([15.7, 0.35, 0.11], { at: [0, 4.68, -0.08], colour: drape })
  for (const x of [-7.58, 7.58]) {
    into.box([0.14, 4.85, 0.16], { at: [x, 2.43, -0.12], colour: timber })
    into.box([1.12, 2.13, 0.035], { at: [x * 0.94, 3.45, -0.09], colour: drape })
    into.box([1.19, 0.06, 0.085], { at: [x * 0.94, 4.54, -0.06], colour: 0xbb9665 })
  }
  for (let panel = 0; panel < 14; panel++) {
    const x = (panel - 6.5) * 1.1
    into.box([1.1, 4.26, 0.12], { at: [x, 2.23, -2.58], colour: panel % 2 ? 0xa65b6c : 0x753b52 })
    into.box([0.075, 4.29, 0.05], { at: [x + 0.5, 2.23, -2.48], colour: 0xb98880 })
  }
}

function stageForeground(into: BanquetDetailBuilder) {
  into.box([15.4, 0.58, 5.2], { at: [0, -0.29, 0], colour: timber })
  into.box([15.48, 0.04, 5.24], { at: [0, -0.028, 0], colour: 0xa08970 })
  for (let index = 0; index < 4; index++) {
    const height = 0.14 * (4 - index)
    into.box([6.25, height, 0.4], {
      at: [0, -0.58 + height / 2, 2.8 + index * 0.4],
      colour: brick,
    })
  }
  into.box([0.64, 1.05, 0.5], { at: [0, 0.525, 1.78], colour: timber })
  into.box([0.75, 0.075, 0.64], { at: [0, 1.07, 1.78], colour: 0x806349 })
}

export function buildDepartureStage(THREE: typeof Three) {
  const into = new BanquetDetailBuilder(THREE)
  stageCanopy(into)
  stageForeground(into)
  return into.finish('kakin-departure-stage')
}

function quayside(into: BanquetDetailBuilder, floor: number) {
  into.box([37.8, 0.055, 29.8], { at: [0, floor + 0.035, 4], colour: brick, glow: true })
  for (let index = 0; index < 18; index++) {
    const at: Point3 = [0, floor + 0.069, -9.5 + index * 1.55]
    into.box([37.8, 0.012, 0.022], { at, colour: 0x746a66, glow: true })
  }
  into.box([150, 0.15, 230], { at: [0, floor - 1.09, -75], colour: 0x537485, glow: true })
  for (const side of [-1, 1]) {
    for (let index = 0; index < 7; index++) {
      const x = side * (6 + index * 0.77)
      const z = 3.8 + index * 1.22
      into.cylinder({ radius: 0.051, height: 0.95 }, { at: [x, floor + 0.495, z], colour: timber })
      into.sphere([0.074, 0.077, 0.074], { at: [x, floor + 0.99, z], colour: cream })
    }
  }
}

function sky(THREE: typeof Three, floor: number) {
  const geometry = new THREE.SphereGeometry(82, 36, 18)
  const position = geometry.getAttribute('position')
  const high = new THREE.Color(0x6688a4)
  const low = new THREE.Color(0xded1bd)
  const colour = new THREE.Color()
  const tones: number[] = []
  for (let index = 0; index < position.count; index++) {
    colour.copy(low).lerp(high, Math.min(1, Math.max(0, position.getY(index) / 52)))
    tones.push(colour.r, colour.g, colour.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3))
  const dome = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      vertexColors: true,
      fog: false,
    }),
  )
  dome.name = 'departure-sky'
  dome.position.y = floor - 1
  return dome
}

export function buildDepartureFestivalDetails(options: {
  THREE: typeof Three
  plan: TierPlan
  spaceId: string
  reveal: boolean
}): Three.Group | null {
  if (options.reveal || options.spaceId !== DEPARTURE_FESTIVAL) return null
  const { THREE, plan } = options
  const space = plan.spaces.find(({ id }) => id === DEPARTURE_FESTIVAL)
  const dais = plan.structures.find(({ id }) => id === DEPARTURE_FESTIVAL + '-dais')
  if (!space || !dais) return null
  const floor = floorOf(space, plan.tier)
  const into = new BanquetDetailBuilder(THREE)
  quayside(into, floor)
  const root = into.finish('kakin-departure-quay')
  const stage = buildDepartureStage(THREE)
  stage.position.set(dais.at[0], floor + dais.height, dais.at[1])
  root.add(stage, sky(THREE, floor))
  return root
}
