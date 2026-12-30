import * as T from 'three'
import { Workshop, brass, ink, oak, trim, cream } from './workshop'
import { texture } from './paint'

const red = '#8d2b32'
function pachinkoFace() {
  const map = texture((ctx) => {
    ctx.fillStyle = '#172d34'
    ctx.fillRect(0, 0, 1024, 1024)
    for (const radius of [492, 458, 328]) {
      ctx.beginPath()
      ctx.strokeStyle = radius === 458 ? '#c5503b' : '#f1bf79'
      ctx.lineWidth = radius === 458 ? 36 : 13
      ctx.arc(512, 512, radius, 0, 2 * Math.PI)
      ctx.stroke()
    }
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16
      ctx.beginPath()
      ctx.arc(512 + 393 * Math.cos(a), 512 + 393 * Math.sin(a), 17, 0, Math.PI * 2)
      ctx.fillStyle = i % 2 ? '#f5e1c2' : '#c76155'
      ctx.fill()
    }
    for (const x of [248, 430, 612]) {
      ctx.fillStyle = '#ecd6ac'
      ctx.fillRect(x, 387, 164, 250)
      ctx.fillStyle = '#a9272b'
      ctx.font = 'bold 204px serif'
      ctx.fillText('7', x + 32, 584)
    }
  })
  return new T.MeshBasicMaterial({ map })
}
function machine(b: Workshop, x: number, face: T.Material) {
  b.shadow(x, -1.32, [1.32, 1.16])
  b.box([x, 0.083, -1.33], [0.914, 0.161, 0.85], ink)
  b.box([x, 0.535, -1.345], [0.863, 0.839, 0.717], cream)
  b.box([x, 1.406, -1.372], [0.899, 1.046, 0.693], red)
  b.box([x, 1.427, -1.016], [0.803, 0.801, 0.04], brass)
  b.box([x, 1.427, -0.989], [0.745, 0.745, 0.025], face)
  b.box([x, 1.932, -1.365], [0.919, 0.057, 0.738], brass)
  b.box([x, 0.946, -0.959], [0.89, 0.094, 0.298], trim)
  b.box([x, 0.727, -0.98], [0.416, 0.088, 0.06], ink)
  b.ball([x + 0.293, 1.002, -0.893], [0.13, 0.13, 0.13], brass)
}
function stool(b: Workshop, x: number) {
  const z = -0.325
  b.shadow(x, z, [0.95, 0.77])
  b.rodAt([x, 0.078, z], [0.507, 0.103, 0.507], trim)
  b.rodAt([x, 0.332, z], [0.094, 0.532, 0.094], brass)
  b.rodAt([x, 0.564, z], [0.581, 0.076, 0.581], brass)
  b.rodAt([x, 0.653, z], [0.576, 0.135, 0.576], red)
  for (const d of [-0.173, 0.173]) b.rodAt([x + d, 0.795, z + 0.235], [0.036, 0.429, 0.036], brass)
  b.box([x, 0.998, z + 0.243], [0.53, 0.254, 0.086], red)
}
export function casino(b: Workshop) {
  const face = pachinkoFace()
  for (const x of [-3.34, -2.36, 0.659, 1.636, 2.613, 3.59]) machine(b, x, face)
  for (const x of [-3.34, 0.659, 2.613, 3.59]) stool(b, x)
  for (const x of [-1.045, 2.103]) {
    b.rodAt([x, 2.635, -0.682], [0.057, 0.547, 0.057], brass)
    b.rodAt([x, 2.381, -0.682], [0.705, 0.071, 0.705], brass)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      b.ball(
        [x + 0.28 * Math.cos(a), 2.262, -0.682 + 0.28 * Math.sin(a)],
        [0.099, 0.271, 0.099],
        '#ffeac2',
      )
    }
    b.ball([x, 2.205, -0.682], [0.276, 0.364, 0.276], cream)
  }
}
export function negotiation(b: Workshop) {
  // Folding table and steel chairs in the bare room between decks.
  b.shadow(0, 0, [3.19, 1.71])
  for (const x of [-0.979, 0.979]) {
    for (const z of [-0.431, 0.431]) {
      b.box([x, 0.409, z], [0.059, 0.797, 0.059], '#97a5a9')
      b.box([x, 0.049, z], [0.074, 0.07, 0.074], ink)
    }
    b.box([x, 0.238, 0], [0.055, 0.055, 0.895], '#97a5a9')
  }
  b.box([0, 0.787, 0], [2.43, 0.11, 1.122], trim)
  b.box([0, 0.84, 0], [2.43, 0.021, 1.122], '#744c37')
  for (const x of [-2.848, 2.754]) {
    const z = -0.89
    for (const dx of [-0.257, 0.257]) {
      b.rodAt([x + dx, 0.505, z - 0.218], [0.037, 0.973, 0.037], '#9da5a2')
      b.rodAt([x + dx, 0.247, z + 0.218], [0.037, 0.483, 0.037], '#9da5a2')
    }
    b.box([x, 0.491, z], [0.612, 0.088, 0.557], '#2d363a')
    b.box([x, 0.921, z - 0.22], [0.612, 0.284, 0.076], '#2d363a')
    b.shadow(x, z, [1.15, 1.03])
  }
}
export function station(b: Workshop) {
  const stone = '#98a3a5'
  for (const x of [-3.547, -0.974, 1.014, 3.546]) {
    b.box([x, 1.46, -1.62], [0.487, 2.779, 0.563], stone)
    for (const y of [0.21, 2.608]) {
      b.box([x, y, -1.62], [0.61, 0.284, 0.661], '#d2d3c8')
      b.box([x, y - 0.129, -1.62], [0.678, 0.104, 0.708], ink)
    }
    b.box([x, 1.709, -1.318], [0.217, 0.355, 0.091], brass)
    for (const d of [-0.117, 0.117])
      b.ball([x + d, 1.808, -1.204], [0.122, 0.196, 0.122], '#fff4d7')
  }
  b.shadow(1.412, 0.334, [3.69, 2.54])
  for (const [y, w, h, color] of [
    [0.08, 2.238, 0.146, ink],
    [0.211, 1.956, 0.176, stone],
    [0.304, 2.018, 0.139, '#dad9ca'],
    [0.377, 1.812, 0.024, '#3b8395'],
    [0.425, 0.904, 0.144, stone],
  ] as const) {
    b.rodAt([1.412, y, 0.334], [w, h, w], color)
  }
  b.ball([1.412, 0.842, 0.334], [0.643, 0.813, 0.654], '#d0d5cd')
  b.ball([1.347, 1.197, 0.334], [0.086, 0.456, 0.252], '#3b7081').rotation.z = 0.396
}
export function courtroom(b: Workshop) {
  b.box([0, 0.501, -1.244], [7.011, 0.956, 0.723], trim)
  b.box([0, 1.016, -1.244], [7.238, 0.114, 0.858], oak)
  b.box([0, 1.079, -1.244], [7.241, 0.028, 0.864], brass)
  for (const x of [-2.65, -1.331, 0, 1.331, 2.65]) {
    b.box([x, 0.5, -0.861], [1.257, 0.783, 0.068], oak)
    b.box([x, 0.5, -0.822], [1.127, 0.667, 0.025], trim)
  }
  for (const y of [0.114, 0.326]) {
    b.box([0, y, 0.13 - y * 2.39], [2.77, 0.213, 0.56], trim)
    b.box([0, y + 0.108, 0.13 - y * 2.39], [2.78, 0.023, 0.568], red)
  }
  b.box([0, 1.584, -1.703], [0.961, 1.084, 0.131], trim)
  b.box([0, 1.575, -1.63], [0.83, 0.971, 0.09], red)
  b.rodAt([0.756, 1.142, -1.073], [0.322, 0.087, 0.322], trim)
  b.rodAt([0.777, 1.244, -1.075], [0.134, 0.279, 0.134], oak).rotation.x = 1.54
  b.rodAt([1.037, 1.23, -1.072], [0.048, 0.513, 0.048], trim).rotation.z = 1.61
}
