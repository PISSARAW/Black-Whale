import { study, villageHomes } from '../../src/lib/scenery/kurta/villageHomes'
export { home, study } from '../../src/lib/scenery/kurta/villageHomes'
import { elder } from './returnCast'
import { castGroup } from './crowd'
import { archive, villageDetail } from '../../src/lib/scenery/kurta/dressing'
import { terrain, bend } from '../../src/lib/scenery/kurta/terrain'
import { form as f, group, batch, pi, type Parent } from '../../src/lib/scenery/kurta/forms'
import { actor } from './cast'
let seed = 17
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const pick = (a: number[]) => a[Math.floor(rand() * a.length)]
export function place(p: Parent, id: number, opening = false) {
  seed = 1812
  const land = group(p, 'Décor')
  if (id === 3) {
    f(land, 'rod', { colour: 0x393e3d, at: [0, -0.101, 0], size: [6, 0.2, 6] })
    for (let i = 0; i < 4; i++) actor(p, i, (i - 1.5) * 1.04, 0, -0.07)
  } else if (id === 2) {
    study(land)
    archive(p)
    castGroup(p, 0, [
      [0, -0.96, -1.92, 0.58, 0.08],
      [1, -2.62, -0.69, 1.08, 0.08],
      [2, -2.52, 0.25, 1.48, 0.08],
      [3, -2.26, 1.21, 1.97, 0.08],
    ])
    actor(p, 4, 1.95, -2.31, -0.67)
    actor(p, 5, 2.52, -1.74, -0.99)
    actor(p, 1, -1.28, 2.06, 2.79, 0.08)
    elder(p, 0, -1.92, 0.1).position.y += 0.08
    actor(p, 0, 0.66, 0.85, pi + 0.33, 0.08)
  } else {
    const water = id === 1
    terrain(p, water)
    if (water) {
      for (let j = 0; j < 215; j++) {
        const z = rand() * 30 - 17,
          x = bend(z) + (j % 2 ? 1 : -1) * (2.06 + rand() * 0.53)
        f(land, 'rock', {
          colour: pick([0x7e806e, 0xaca78c, 0x667364]),
          at: [x, opening && x < bend(z) && z > -4 && z < 3 ? -0.38 : 0.005, z],
          size: [0.28 + rand() * 0.42, 0.09 + rand() * 0.29, 0.54],
        })
        f(land, 'box', {
          colour: pick([0x78b7b2, 0xa6d3bf, 0x55999a]),
          at: [bend(z) + (rand() - 0.5) * 3.52, -0.036, z],
          size: [0.012, 0.006, 0.05 + rand() * 0.19],
        })
      }
      for (let j = 0; j < 5; j++)
        f(land, 'rock', {
          colour: 0x878675,
          at: [
            bend(1) + (j - 2) * (opening ? 1.07 : 0.81),
            opening && (j === 2 || j === 0 || j === 4) ? -0.35 : 0.062,
            1 + Math.sin(j) * 0.25,
          ],
          size: [0.44, 0.158, 0.48],
        })
      f(land, 'oval', { colour: 0x1e2926, at: [-4.9, 0, -6], size: [2.36, 2.46, 0.78] })
      for (let j = 0; j <= 10; j++) {
        const a = (j * pi) / 10
        for (let k = 0; k < 7; k++) {
          const r = 3 + rand() * 1.23
          f(land, 'rock', {
            colour: pick([0x425537, 0x636347, 0x58613c, 0x404f37]),
            at: [-4.9 + r * Math.cos(a), r * Math.sin(a), -6.46 + rand() * 0.82],
            size: [0.42 + rand() * 0.78, 0.57, 0.84],
          })
        }
        f(land, 'rock', {
          colour: j % 2 ? 0x606758 : 0x757862,
          at: [-4.9 + 2.72 * Math.cos(a), 2.68 * Math.sin(a), -6],
          size: [0.78 + rand() * 0.51, 1 + rand() * 0.35, 1.22],
        })
      }
      actor(p, 0, -2.94, 0.37, -0.76)
      actor(p, 1, -3.66, 0.58, -0.54)
      actor(p, 2, -4.85, -4.52, 0.4)
    } else {
      villageDetail(p, opening)
      castGroup(p, 0, [
        [4, -1.54, 2.81, 1.38],
        [5, -0.88, 2.41, -0.89],
        [7, 2.22, 1.55, -1.9],
        [8, 1.76, 0.91, 0.71],
        [9, 1.94, -0.47, -1.6],
        [10, -1.69, 0.13, 1.55],
        [11, -3.15, -0.72, 0.87],
        [6, -3.84, 0.04, 2.11],
        [1, 1.2, -1.91, 0.56],
        [2, 1.87, -1.74, -0.97],
        [3, 2.65, -2.49, -0.55],
        [0, 2.24, -3.68, 0.22],
      ])
      villageHomes(land)
      for (let i = 0; i < 185; i++) {
        const z = rand() * 15 - 4,
          x = 0.45 * Math.sin(z * 0.63) + 0.25

        f(land, 'rock', {
          colour: pick([0xae8b5a, 0xebd197]),
          at: [x + rand() * 3 - 1.5, 0.018, z],
          size: [0.038 + rand() * 0.1, 0.024, 0.062],
        })
      }
      actor(p, 0, -0.34, 1, 0.95)
      actor(p, 1, 0.76, 1.32, -1.13)
      elder(p, 0.06, -1.21, 0.15)
    }
  }
  batch(land)
}
