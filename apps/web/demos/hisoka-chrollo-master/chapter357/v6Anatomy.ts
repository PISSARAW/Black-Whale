import * as T from 'three'
import { GUM_PROSTHESIS_COLOUR } from '@black-whale/clash/gumProsthesisAppearance'
import { flat } from '../../../src/lib/scenery/arena/set'
import type { Insert357 } from './types'
import { pumpAt } from './powerTiming'

const point = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

function volume(colour: number, mark: { at: number[]; size: number[]; tilt?: number }) {
  const fill = new T.Mesh(
    new T.SphereGeometry(1, 38, 24),
    new T.MeshStandardMaterial({
      color: colour,
      roughness: 0.58,
      metalness: 0.02,
    }),
  )
  fill.position.set(mark.at[0], mark.at[1], mark.at[2])
  fill.scale.set(mark.size[0], mark.size[1], mark.size[2])
  fill.rotation.z = mark.tilt ?? 0
  return fill
}

function tube(points: T.Vector3[], radius: number, colour: number) {
  return new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(points), 50, radius, 11, false),
    flat(colour),
  )
}

function heart() {
  const root = new T.Group()
  root.add(
    volume(0xaa505b, { at: [-0.08, -0.012, 0], size: [0.234, 0.3, 0.165], tilt: -0.39 }),
    volume(0x9f4354, { at: [0.106, 0.098, -0.072], size: [0.16, 0.285, 0.16], tilt: 0.31 }),
    volume(0xa85363, { at: [-0.039, 0.203, 0.018], size: [0.169, 0.112, 0.118], tilt: 0.07 }),
    tube(
      [
        point(0.09, 0.161, 0.03),
        point(0.123, 0.318, 0.005),
        point(0.08, 0.449, 0.01),
        point(-0.041, 0.454, 0.02),
        point(-0.12, 0.378, -0.13),
      ],
      0.045,
      0x965362,
    ),
    tube(
      [point(0.07, 0.221, 0.125), point(-0.096, 0.307, 0.105), point(-0.201, 0.309, 0.012)],
      0.033,
      0x736181,
    ),
  )
  return root
}

function lungs() {
  const root = new T.Group()
  for (const side of [-1, 1]) {
    root.add(
      volume(0xbb7c87, {
        at: [side * 0.31, 0.09, -0.12],
        size: [0.257, 0.534, 0.173],
        tilt: -side * 0.19,
      }),
      volume(0x9f687b, {
        at: [side * 0.39, -0.19, -0.09],
        size: [0.171, 0.294, 0.183],
        tilt: side * 0.1,
      }),
      tube(
        [
          point(0, 0.33, 0.04),
          point(side * 0.17, 0.23, 0.08),
          point(side * 0.29, 0.056, 0.075),
          point(side * 0.422, -0.06, 0.056),
        ],
        0.038,
        0xbb9aa1,
      ),
    )
  }
  root.add(
    tube([point(0, 0.73, -0.035), point(0, 0.56, 0.035), point(0, 0.34, 0.06)], 0.055, 0xd2b3b2),
  )
  return root
}

function elastic(width: number, height: number, depth: number) {
  const root = new T.Group()
  for (let i = 0; i < 3; i++) {
    const coords = Array.from({ length: 65 }, (_, j) => {
      const a = (j * Math.PI * 2) / 64
      return point(
        Math.cos(a) * width,
        (i - 1) * height + 0.07 * Math.sin(a + 0.4),
        Math.sin(a) * depth,
      )
    })
    root.add(tube(coords, 0.012, GUM_PROSTHESIS_COLOUR))
  }
  return root
}

function frameOfBody() {
  const g = new T.Group()
  for (const side of [-1, 1])
    for (let r = 0; r < 6; r++) {
      const y = 0.53 - r * 0.147
      const points = [
        point(side * 0.074, y - 0.04, -0.3),
        point(side * (0.46 + r * 0.029), y - 0.024, -0.29),
        point(side * (0.56 + r * 0.03), y - 0.11, -0.04),
        point(side * (0.49 + r * 0.027), y - 0.13, 0.06),
      ]
      const rib = tube(points, 0.012, r % 2 ? 0x544654 : 0x534351)
      g.add(rib)
    }
  return g
}

export function makeOrganCut() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x211825)
  scene.fog = new T.FogExp2(0x211825, 0.18)
  const structure = frameOfBody()
  const h = heart(),
    l = lungs(),
    bands = elastic(0.5, 0.18, 0.24),
    wrap = elastic(0.265, 0.105, 0.155)
  const pivot = new T.Group()
  pivot.position.set(0, 1.42, -0.02)
  const key = new T.DirectionalLight(0xffd1bd, 3.2)
  key.position.set(2, 4, 3)
  const rim = new T.DirectionalLight(0xb495dc, 1.8)
  rim.position.set(-2, 1, -2)
  h.add(wrap)
  l.add(bands)
  pivot.add(structure, h, l)
  scene.add(pivot, key, rim, new T.AmbientLight(0xd7b7d0, 0.57))
  return {
    scene,
    move(layer: Insert357, frame: number, t: number) {
      const pump = layer === 'organs' ? pumpAt(frame) : null
      const recoil = pump ? Math.abs(pump.chest) + Math.abs(pump.head) : 0
      h.visible = layer !== 'lungs'
      l.visible = layer !== 'heart'
      h.position.set(layer === 'organs' ? -0.055 : 0, layer === 'organs' ? -0.14 : -0.02, 0.164)
      l.position.set(0, layer === 'organs' ? 0.06 : 0.025, 0)
      h.scale.setScalar((layer === 'heart' ? 1.43 : 1) * (1 - recoil * 0.63))
      l.scale.set(1 - recoil * 0.52, 1 - recoil * 0.2, 1)
      bands.scale.set(0.94 - recoil * 0.31, 1, 0.99 - recoil * 0.35)
      wrap.scale.set(1 - recoil * 0.29, 1, 1 - recoil * 0.25)
      pivot.rotation.y = 0.19 - 0.41 * t
    },
  }
}
