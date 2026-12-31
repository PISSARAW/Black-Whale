import { Mesh, MeshLambertMaterial, PlaneGeometry, type Scene } from 'three'
import { District, claret, gilt, horizon, ink, jade } from './city'
import { cream, iron, wood, glass, tiles } from '../exam/kit'
import { sceneryView } from '../sceneryView'
import type { Original, ViewStop } from '../originals'
import { castle, castleStops } from './battera'
import { clock } from '../ants/streets'

type Route = [string, (p: District) => void, number, ViewStop[]]
const routes: Record<number, Route> = {
  148: [
    'preview-market',
    preview,
    50,
    [
      { label: ['Gallery', 'Galerie'], x: 0, z: -10, yaw: 0, look: -0.07 },
      { label: ['Appraisal', 'Expertise'], x: 0, z: 5.8, yaw: 0, look: 0.22 },
    ],
  ],
  149: [
    'castor',
    carriage,
    45,
    [
      { label: ['Castor Line', 'Ligne Castor'], x: 0, z: -7, yaw: 0, look: 0 },
      { label: ['Last carriage', 'Dernier wagon'], x: 0, z: -23, yaw: 0.68, look: 0 },
    ],
  ],
  150: [
    'lipa',
    (p) => station(p, true),
    70,
    [
      { label: ['Platform', 'Quai'], x: 0, z: -13, yaw: -0.1, look: -0.09 },
      { label: ['Saloma exit', 'Sortie Saloma'], x: 0, z: 13, yaw: 0, look: -0.15 },
    ],
  ],
  151: [
    'tarsetol',
    (p) => station(p, false),
    105,
    [
      { label: ['Meeting point', 'Rendez-vous'], x: 0, z: -25, yaw: 0, look: -0.18 },
      { label: ['Platform', 'Quai'], x: 0, z: 4, yaw: 0.22, look: -0.1 },
    ],
  ],
  152: ['battera', castle, 195, castleStops],
}
export function railwaySite(scene: Scene, id: number): Original {
  const [name, build, extent, stops] = routes[id]!
  const { x, z, yaw, look } = stops[0]!
  const p = new District()
  build(p)
  p.skyline()
  const view = sceneryView(scene, p, {
    source: 'york-shin/' + name,
    at: [x, z, yaw],
    look,
    extent,
    onFrame: (v) => {
      p.night.value = v.darkness ?? Number(!!v.night)
    },
  })
  if (id === 152) {
    const paint = view.frame!
    view.frame = (camera, v) => {
      // Tilt from the approach toward the keep as the visitor rises above the gate.
      if (v.x < 150 && v.height > 9) {
        const t = Math.min(1, (v.height - 9) / 27)
        camera.rotation.x += t * (v.pitch - Math.atan2(v.height - 7, Math.max(14, 14 - v.z)))
      }
      paint(camera, v)
    }
  }
  view.stops = stops
  return view
}
// Single-sided ceilings leave the layout visible when flying over a room.
function roof(p: District, [w, d]: [number, number], y: number) {
  const m = new Mesh(new PlaneGeometry(w, d), new MeshLambertMaterial({ color: 0xe6ddc9 }))
  m.rotation.x = Math.PI / 2
  m.position.y = y
  p.root.add(m)
}
function preview(p: District) {
  p.indoor = true
  tiles(p, [12, 14], 0xc6ac86)
  p.limit = (x, z) => Math.abs(x) < 11.4 && Math.abs(z) < 13.4
  roof(p, [24, 28], 8)
  for (const s of [-1, 1]) {
    p.box([s * 12, 4, 0], [0.4, 8, 28], wood)
    p.box([0, 4, s * 14], [24, 8, 0.4], jade)
    for (let j = -2; j <= 2; j++) {
      const z = j * 5
      p.box([s * 11.7, 4, z], [0.4, 8, 0.42], gilt)
      p.box([s * 8, 6.6, z], [8, 0.4, 0.35], wood)
      p.beam([s * 4, 8, z], [s * 4, 5, z], { radius: 0.04, color: gilt })
      p.add('round', [s * 4, 4.9, z], { size: [0.48, 0.42, 0.48], color: cream })
      counter(p, s * 5, z)
    }
  }
  p.box([0, 0.03, 0], [4, 0.04, 27.6], claret)
  for (const x of [-1.87, 1.87]) p.box([x, 0.06, 0], [0.06, 0.02, 27.6], gilt)
  p.sign([0, 4, 13.7], 'PREVIEW MARKET', { width: 9, bg: '#432633', fg: '#ffe2a1' })
  counter(p, 0, 9)
  p.box([0, 1.35, 9.5], [1.2, 0.55, 0.65], wood)
  for (const x of [-0.46, 0.46]) p.box([x, 1.36, 9.5], [0.07, 0.58, 0.68], gilt)
}
function counter(p: District, x: number, z: number) {
  p.block([x, z], [2.3, 1.2])
  p.box([x, 0.52, z], [4, 1, 1.8], wood)
  p.box([x, 1, z], [4.2, 0.07, 2], gilt)
  p.box([x, 1.05, z], [4, 0.04, 1.86], ink)
  for (let j = -2; j <= 2; j++) {
    const a = x + j * 0.72
    p.add('round', [a, 1.24, z - 0.18], {
      size: [0.22, 0.2, 0.21],
      color: j % 2 ? 0x37bcc3 : 0xdc4257,
    })
    p.add('pole', [a, 1.1, z - 0.18], { size: [0.23, 0.07, 0.23], color: gilt })
    p.box([a, 1.09, z - 0.71], [0.34, 0.03, 0.19], cream)
  }
}
function carriage(p: District) {
  p.indoor = true
  horizon(p)
  p.base(0x47474e, -1.4, 170)
  for (const x of [-10, 10]) {
    p.box([x, 0.24, 0], [0.45, 3.3, 96], 0x758594)
    for (let z = -40; z <= 40; z += 7) p.box([x, 4, z], [0.24, 8, 0.28], iron)
  }
  p.limit = (x, z) => Math.abs(x) < 1.02 && Math.abs(z) < 26.4
  p.box([0, -0.12, 0], [4.6, 0.24, 54], 0x667380)
  roof(p, [4.6, 54], 3.3)
  for (const s of [-1, 1]) {
    p.box([0, 1.65, s * 27], [4.6, 3.3, 0.2], iron)
    p.box([0, 1.9, s * 26.85], [1.3, 1.5, 0.06], glass)
    for (const z of [-9, 9]) p.box([s * 1.52, 1.65, z], [1.6, 3.3, 0.34], cream)
    p.box([s * 2.26, 0.58, 0], [0.13, 1.16, 54], cream)
    p.box([s * 2.26, 2.98, 0], [0.13, 0.66, 54], cream)
    p.beam([s * 0.94, 2.62, -27], [s * 0.94, 2.62, 27], { radius: 0.045, color: iron })
    for (let j = -13; j <= 13; j++) seat(p, s, j * 2)
  }
}
function seat(p: District, s: number, z: number) {
  p.box([s * 2.26, 1.9, z - 1], [0.18, 1.55, 0.29], iron)
  p.box([s * 1.74, 0.43, z], [0.92, 0.46, 1.94], jade)
  p.box([s * 2.1, 0.93, z], [0.19, 0.62, 1.94], jade)
  p.beam([s * 0.94, 2.64, z], [s * 0.94, 2.31, z], { radius: 0.023, color: wood })
  p.add('pole', [s * 0.94, 2.22, z], {
    size: [0.105, 0.04, 0.105],
    color: gilt,
    rotation: [Math.PI / 2, 0, 0],
  })
  if (z % 6 === 0) p.beam([s * 1.24, 0, z], [s * 1.24, 3.3, z], { radius: 0.042, color: iron })
  p.box([s * 0.53, 3.24, z], [0.3, 0.08, 1.8], 0xfff8cf)
}
function station(p: District, lipa: boolean) {
  horizon(p)
  tiles(p, [35, 42], 0xa7a29b)
  p.indoor = lipa
  p.limit = (x, z) => Math.abs(x) < 5.35 && z > -33 && z < 23
  if (lipa) roof(p, [36, 80], 7.5)
  else clock(p, 5.32, -1)
  for (const s of [-1, 1]) {
    train(p, s, lipa ? jade : claret)
    p.box([s * 5.2, 0.04, 0], [0.39, 0.06, 79], 0xf6be47)
    p.box([s * 15, 4, 0], [1, 8, 80], lipa ? 0xb7d3ce : 0xad8469)
    for (let j = -4; j <= 4; j++) {
      const z = j * 7
      p.box([s * 3.86, 3.55, z], [0.48, 7.1, 0.48], lipa ? jade : ink)
      p.block([s * 3.86, z], [0.54, 0.54])
      p.beam([s * 3.86, 4.2, z], [0, 7, z], { radius: 0.13, color: iron })
      p.box([0, 7, z], [13, 0.25, 0.37], iron)
      p.box([s * 2.7, 6.76, z], [1.9, 0.1, 0.42], cream)
    }
    if (!lipa)
      p.add('box', [s * 3.5, 7.52, 0], {
        size: [7.2, 0.18, 57],
        color: 0x437471,
        rotation: [0, 0, -s * 0.2],
      })
  }
  signs(p, lipa)
}
function signs(p: District, lipa: boolean) {
  p.box([0, 3.5, 24], [12, 7, 0.5], 0xcabba3)
  p.box([0, 1.6, 23.7], [5.3, 3.2, 0.22], ink)
  p.sign([0, 4.1, 23.5], lipa ? 'SALOMA  ↑' : 'TARSETOL', {
    width: 5.6,
    bg: '#244354',
    fg: '#fff4de',
  })
  const z = lipa ? -4 : -12
  p.sign([0, 4.35, z], lipa ? 'LIPA' : 'TARSETOL', {
    width: 6,
    bg: lipa ? '#205853' : '#69283b',
    fg: '#fff7de',
  })
  for (const x of [-2, 2]) p.beam([x, 4.8, z], [x, 7, z], { radius: 0.04, color: iron })
}
function train(p: District, s: number, color: number) {
  for (const z of [-17, 3, 17]) {
    const x = s * 3.4
    p.block([x, z], [0.84, 1.84])
    p.box([x, 0.53, z], [1.08, 0.12, 3.1], wood)
    p.box([x + s * 0.5, 0.91, z], [0.12, 0.79, 3.1], wood)
    for (const a of [-1, 1]) p.box([x, 0.25, z + a], [0.68, 0.5, 0.12], iron)
  }
  for (const z of [-20, 0, 20]) {
    const x = s * 8
    p.box([x, 1.62, z], [4, 3.46, 19.7], cream)
    p.box([x, 0.69, z], [4.06, 0.47, 19.71], color)
    p.box([x, 3.41, z], [4.1, 0.21, 19.78], iron)
    for (let i = -4; i <= 4; i++) {
      const door = Math.abs(i) === 3
      if (door) p.box([s * 5.94, 1.33, z + i * 2], [0.11, 2.68, 1.81], iron)
      p.box([s * 5.86, 1.89, z + i * 2], [0.12, 1.19, door ? 1.12 : 1.75], glass)
    }
  }
}
