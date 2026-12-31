import { hash } from '../../nature/field'
import { approach, coast, elevation, pond, trail } from './land'
import type { Scenery, XYZ } from './shapes'

const bark = 0x59402c
const tau = 2 * Math.PI
function tree(p: Scenery, [x, z, h]: XYZ, seed: number) {
  const base = elevation(x, z),
    r = h * 0.046
  const fork: XYZ = [x + Math.sin(seed) * r, base + h * 0.6, z + Math.cos(seed) * r]
  p.block([x, z], [r + 0.23, r + 0.23])
  p.beam([x, base - 0.65, z], fork, { radius: r, color: bark })
  for (let j = 0; j < 4; j++) {
    const a = j * 2.4 + seed,
      dx = Math.sin(a),
      dz = Math.cos(a)
    const top: XYZ = [
      fork[0] + dx * h * 0.17,
      base + h * (0.68 + j * 0.08),
      fork[2] + dz * h * 0.17,
    ]
    p.beam(fork, top, { radius: r * 0.49, color: 0x684a34, tip: 0 })
    p.add('leaf', top, {
      size: [h * 0.29, h * 0.21, h * 0.28],
      color: [0x2d683d, 0x488544, 0x739c42, 0x699941][j]!,
      rotation: [0.1, a, 0.2],
    })
    if (h > 10)
      p.beam([x, base + r * 1.95, z], [x + dx * r * 3.5, base - 0.14, z + dz * r * 3.5], {
        radius: r * 0.72,
        color: bark,
        tip: 0,
      })
  }
}
function marsh(p: Scenery) {
  // The fishing perch reaches over the near bank, clear of the trail.
  tree(p, [4, 16, 19], 21)
  p.beam([4, 11.8, 16], [8, 12.85, 19], { radius: 0.52, color: bark })
  p.beam([8, 12.85, 19], [15.4, 13.3, 21.8], { radius: 0.4, color: bark, tip: 0 })
  p.beam([8, 12.85, 19], [8.8, 14.7, 20.5], { radius: 0.26, color: bark, tip: 0 })
  p.add('leaf', [8.9, 14.8, 20.5], { size: [1.9, 1, 1.7], color: 0x508432 })
  reeds(p)
  for (let i = 0; i < 65; i++) {
    const a = hash(i, 32) * tau,
      r = 5 + hash(i, 4) * 5,
      x = 14 + Math.cos(a) * r * 1.2,
      z = 26 + Math.sin(a) * r
    p.add('pole', [x, 7.556, z], { size: [0.31, 0.026, 0.29], color: i % 2 ? 0x62974d : 0x96b654 })
    if (i % 6 === 0)
      for (let k = 0; k < 6; k++)
        p.add('leaf', [x + 0.1 * Math.sin(k), 7.64, z + 0.1 * Math.cos(k)], {
          size: [0.085, 0.11, 0.08],
          color: 0xffd5de,
        })
  }
  // A fishing rod rests in the fork of the branch.
  p.beam([9.2, 12.95, 19.5], [13.2, 14.18, 23], { radius: 0.055, color: 0xab7242, tip: 0 })
  p.beam([13.2, 14.18, 23], [13.2, 7.69, 23], { radius: 0.012, color: 0xdedbc3 })
  p.add('round', [13.2, 7.72, 23], { size: [0.102, 0.15, 0.102], color: 0xe7462d })
  p.add('pole', [13.2, 7.6, 23], { size: [0.092, 0.075, 0.092], color: 0xffefda })
  // A submerged silhouette and a small wake in the open water.
  p.add('round', [14, 6.99, 22], { size: [2.12, 0.68, 0.8], color: 0x354f48 })
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 44; j++) {
      const a = (j * tau) / 44,
        r = 1.6 + i * 0.48
      if (Math.sin(a * 5 + i) < -0.26) continue
      p.add('box', [14 + Math.sin(a) * r * 1.3, 7.55, 22 + Math.cos(a) * r], {
        size: [0.27, 0.018, 0.042],
        color: 0xc8ead4,
        rotation: [0, a, 0],
      })
    }
}
export function forest(p: Scenery) {
  for (let i = 0; i < 1500; i++) {
    const x = hash(i, 101) * 176 - 88,
      z = hash(i, 102) * 125 - 36
    if (clearing(x, z)) continue
    if (i % 3 === 0 || (Math.abs(x) < 36 && z < 44 && i % 2 === 0))
      tree(p, [x, z, 7 + hash(i, 88) * 10], i)
    else if (approach(x, z) > 9 && pond(x, z) > 19)
      p.add('leaf', [x, elevation(x, z) + 3, z], {
        size: [4, 4 + hash(i, 90) * 5, 4],
        color: i % 2 ? 0x487d40 : 0x629745,
      })
  }
  understory(p)
  ferns(p)
  marsh(p)
}

function reeds(p: Scenery) {
  for (let i = 0; i < 128; i++) {
    const a = hash(i, 7) * tau,
      r = 10.6 + hash(i, 8) * 1.1,
      x = 14 + (Math.cos(a) * r) / 0.82,
      z = 26 + Math.sin(a) * r
    if (pond(x, z) > 11.8 || (Math.abs(x - 14) < 3 && z < 18)) continue
    for (let k = 0; k < 4; k++) {
      const dx = hash(i, k) - 0.5
      p.beam([x, 7.15, z], [x + dx, 8 + hash(i, k + 29) * 0.84, z + dx * 0.6], {
        radius: 0.058,
        color: 0x81963a,
        tip: 0,
      })
    }
    if (i % 3 === 0) {
      p.beam([x, 7.23, z], [x, 8.52, z], { radius: 0.022, color: 0x60843e })
      p.add('pole', [x, 8.53, z], { size: [0.065, 0.36, 0.065], color: 0x84472c })
    }
  }
}

function understory(p: Scenery) {
  for (let i = 0; i < 3100; i++) {
    const x = hash(i, 51) * 83 - 41,
      z = hash(i, 52) * 81 - 41
    if (coast(x, z) < 0.05 || pond(x, z) < 12.4 || approach(x, z) < 1.53) continue
    const y = elevation(x, z)
    grass(p, [x, y, z], i)
  }
}

function ferns(p: Scenery) {
  for (let i = 0; i < 80; i++) {
    const z = hash(i, 96) * 24 - 12,
      x = trail(z) + (i % 2 ? 1 : -1) * (2.1 + hash(i, 94) * 3),
      y = elevation(x, z)
    for (let k = 0; k < 8; k++) {
      const a = (k * tau) / 8 + i,
        w = 0.23 + hash(i, k) * 0.26
      p.add('leaf', [x + Math.sin(a) * w, y + 0.21, z + Math.cos(a) * w], {
        size: [0.12, 0.048, w * 1.35],
        color: k % 2 ? 0x5d993c : 0x90b83d,
        rotation: [-0.47, a, 0],
      })
    }
    if (i % 4 === 0) {
      p.add('pole', [x, y + 0.2, z], { size: [0.066, 0.38, 0.066], color: 0xf1dfb8 })
      p.add('round', [x, y + 0.41, z], { size: [0.24, 0.14, 0.24], color: 0xb95632 })
    }
  }
}

function clearing(x: number, z: number) {
  return (
    coast(x, z) < 0.063 ||
    pond(x, z) < 13.7 ||
    approach(x, z) < 3.15 ||
    (z < -13 && Math.abs(x) < 26) ||
    Math.hypot(x - 4, z - 16) < 4
  )
}

function grass(p: Scenery, [x, y, z]: XYZ, i: number) {
  if (i % 7 === 0 && approach(x, z) > 2.6)
    p.add('leaf', [x, y + 0.2, z], { size: [0.86, 0.65, 0.76], color: i % 2 ? 0x48713a : 0x68923a })
  else
    for (let j = -1; j < 2; j++)
      p.add('leaf', [x + j * 0.09, y + 0.13, z], {
        size: [0.08, 0.12 + hash(i, 40) * 0.24, 0.07],
        color: i % 2 ? 0x68913b : 0x93aa42,
        rotation: [0.18, 0, j * 0.63],
      })
  if (i % 13 === 0)
    p.add('round', [x, y + 0.38, z], {
      size: [0.09, 0.1, 0.09],
      color: i % 2 ? 0xffdc63 : 0xfff6de,
    })
}
