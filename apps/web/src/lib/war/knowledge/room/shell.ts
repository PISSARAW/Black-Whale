import * as T from 'three'
import type { SetName } from '../setting'
import { Workshop, brass, ink, oak, trim, cream } from './workshop'
import { parquet, carpet, panel, texture } from './paint'
const interiors: Record<SetName, [string, string, string]> = {
  suite: ['#193b36', '#99734c', '1014'],
  training: ['#1b3037', '#947354', '1004'],
  office: ['#562a24', '#623a2a', '1001'],
  station: ['#294457', '#445867', ''],
  study: ['#253a44', '#865b38', ''],
  game: ['#423b44', '#5d524f', ''],
  service: ['#263b47', '#47616b', ''],
  court: ['#65382d', '#885130', ''],
  casino: ['#6d202c', '#6b3428', ''],
}
function foundation(b: Workshop, industrial: boolean) {
  b.box([0, -0.325, 0], [8.46, 0.12, 4.33], '#0c191d')
  b.box([0, -0.246, 0], [8.56, 0.04, 4.43], brass)
  b.box([0, -0.138, 0], [8.6, 0.18, 4.46], ink)
  b.box([0, -0.052, 0], [8.61, 0.024, 4.47], brass)
  b.box([0, -0.03, 0], [8.53, 0.056, 4.38], trim)
  b.patch([0, 0, 0], [8.5, 4.34], new T.MeshStandardMaterial({ map: parquet(industrial) }))
  for (const x of [-4.16, 4.16]) b.box([x, 0.015, 0], [0.092, 0.032, 4.31], brass)
  for (const z of [-2.1, 2.1]) b.box([0, 0.015, z], [8.42, 0.032, 0.066], brass)
  for (let x = -4; x < 4.2; x += 0.32)
    b.rodAt([x, -0.143, 2.236], [0.03, 0.024, 0.03], brass).rotation.x = Math.PI / 2
}
function wall(b: Workshop, kind: SetName) {
  const [paint, wood] = interiors[kind]
  const inset = new T.MeshStandardMaterial({ map: panel(paint) })
  b.box([0, 1.42, -2.085], [8.61, 2.84, 0.18], wood)
  b.box([-4.206, 1.42, 0], [0.18, 2.84, 4.32], wood)
  b.box([0, 1.48, -1.978], [8.31, 2.52, 0.045], cream)
  b.box([-4.09, 1.48, 0], [0.06, 2.52, 4.26], cream)
  for (const x of [-3.15, -1.05, 1.05, 3.15]) b.box([x, 1.705, -1.94], [2.072, 1.76, 0.045], inset)
  for (const z of [-1.025, 1.025]) b.box([-4.041, 1.705, z], [0.045, 1.76, 2.036], inset)
  for (let i = 0; i < 65; i++) b.box([-4.1 + i * 0.127, 0.438, -1.92], [0.05, 0.68, 0.07], wood)
  for (let i = 0; i < 32; i++) b.box([-4.02, 0.438, -1.87 + i * 0.126], [0.07, 0.68, 0.05], wood)
  const bands: [number, number, number, string][] = [
    [0.08, 0.16, 0.17, trim],
    [0.16, 0.025, 0.18, brass],
    [0.775, 0.085, 0.14, wood],
    [0.817, 0.032, 0.16, brass],
    [2.609, 0.062, 0.105, brass],
    [2.71, 0.136, 0.096, cream],
    [2.804, 0.073, 0.12, wood],
    [2.863, 0.041, 0.17, brass],
    [2.926, 0.093, 0.194, trim],
  ]
  for (const [y, h, depth, tone] of bands) {
    b.box([0, y, -1.985], [8.68, h, 0.15 + depth], tone)
    b.box([-4.105, y, 0.054], [0.15 + depth, h, 4.293], tone)
  }
  for (const x of [-4.02, -2.104, 0, 2.104, 4.17]) pilaster(b, x, -1.87)
  pilaster(b, -3.96, 2.06)
  for (let i = 0; i < 27; i++)
    b.rodAt([-3.9 + i * 0.302, 2.708, -1.853], [0.085, 0.024, 0.085], wood).rotation.x = Math.PI / 2
}
function pilaster(b: Workshop, x: number, z: number) {
  b.box([x, 1.39, z], [0.152, 2.7, 0.154], oak)
  b.box([x, 1.44, z + 0.085], [0.056, 2.35, 0.03], cream)
  for (const y of [0.14, 2.58]) {
    b.box([x, y, z], [0.22, 0.19, 0.228], trim)
    for (const d of [-0.087, 0.087]) b.box([x, y + d, z], [0.24, 0.032, 0.244], brass)
  }
}
function door(b: Workshop, label: string) {
  b.box([-3.945, 1.26, 0.125], [0.14, 2.51, 1.59], trim)
  b.box([-3.86, 1.181, 0.125], [0.04, 2.3, 1.34], '#705344')
  for (const z of [-0.205, 0.455]) {
    for (const y of [0.55, 1.58]) {
      b.box([-3.835, y, z], [0.027, 0.85, 0.53], brass)
      b.box([-3.811, y, z], [0.025, 0.79, 0.48], trim)
      b.box([-3.793, y, z], [0.018, 0.68, 0.388], '#805d48')
    }
    b.rodAt([-3.757, 0.965, z + (z > 0 ? -0.218 : 0.218)], [0.035, 0.29, 0.035], brass)
  }
  if (!label) return
  const sign = texture((ctx) => {
    ctx.fillStyle = '#192628'
    ctx.fillRect(0, 0, 1024, 320)
    ctx.strokeStyle = '#e3c37e'
    ctx.lineWidth = 17
    ctx.strokeRect(20, 18, 984, 284)
    ctx.font = 'bold 240px serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#f6daa5'
    ctx.fillText(label, 512, 238)
  }, 3.2)
  b.box(
    [-3.754, 2.21, 0.125],
    [0.68, 0.22, 0.043],
    new T.MeshBasicMaterial({ map: sign }),
  ).rotation.y = Math.PI / 2
}
function steelDoor(b: Workshop) {
  b.box([-4.014, 1.26, 0.125], [0.151, 2.51, 2.07], '#18252a')
  for (const dir of [-1, 1]) {
    const z = 0.125 + dir * 0.472
    b.box([-3.913, 1.187, z], [0.074, 2.338, 0.925], '#56626a')
    b.box([-3.868, 1.187, z], [0.038, 2.149, 0.798], '#47525b')
    b.box([-3.845, 0.238, z], [0.015, 0.267, 0.785], '#778991')
    b.box([-3.841, 1.053, 0.125 + dir * 0.137], [0.031, 0.35, 0.068], ink)
    b.rodAt([-3.807, 1.053, 0.125 + dir * 0.137], [0.043, 0.287, 0.043], cream)
  }
  b.box([-3.915, 2.419, 0.125], [0.088, 0.038, 1.948], brass)
}
function bulkhead(b: Workshop, kind: SetName) {
  const [paint, edge] = interiors[kind]
  b.box([0, 1.42, -2.079], [8.59, 2.84, 0.18], paint)
  b.box([-4.19, 1.42, 0], [0.19, 2.84, 4.32], paint)
  for (const x of [-4, -2, 0, 2, 4.18]) b.box([x, 1.42, -1.96], [0.112, 2.84, 0.16], edge)
  for (const y of [0.12, 2.8]) {
    b.box([0, y, -2.008], [8.6, 0.17, 0.27], edge)
    b.box([-4.13, y, 0], [0.27, 0.17, 4.32], edge)
  }
  if (kind === 'station') return
  for (let i = 0; i < 3; i++)
    b.rodAt(
      [0, 2.28 + i * 0.15, -1.83],
      [0.097, 8.48, 0.097],
      i === 1 ? oak : '#84929a',
    ).rotation.z = Math.PI / 2
  for (const x of [-3, 1, 3]) {
    b.box([x, 1.95, -1.875], [1.23, 0.155, 0.14], ink)
    b.box([x, 1.95, -1.798], [1.1, 0.07, 0.045], new T.MeshBasicMaterial({ color: '#fff7db' }))
  }
}
export function shell(b: Workshop, kind: SetName) {
  const industrial = ['game', 'service', 'station'].includes(kind)
  foundation(b, industrial)
  if (industrial) bulkhead(b, kind)
  else {
    wall(b, kind)
    b.patch(
      [0.05, 0.015, 0.25],
      [6.36, 3.28],
      new T.MeshStandardMaterial({ map: carpet(!['office', 'study'].includes(kind)) }),
    )
  }
  if (industrial) steelDoor(b)
  else door(b, interiors[kind][2])
}
