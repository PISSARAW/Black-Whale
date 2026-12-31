import { castGroup } from './crowd'
import { terrain } from '../../src/lib/scenery/kurta/terrain'
import { mount } from './mounts'
import * as T from 'three'
import { addTree, grassTuft } from '../../src/lib/scenery/meteor-city/searchForest'
import {
  SetBuilder,
  wood,
  brass,
  linen,
  ink,
  pine,
  red,
  palette,
  windowFrame,
  book,
  tau,
} from '../../src/lib/scenery/kurta/scenery'
import { actor } from './cast'

function openBook(...[b, x, y, z]: [b: SetBuilder, x: number, y: number, z: number]) {
  for (const s of [-1, 1]) {
    b.block(pine, [x + s * 0.176, y, z], {
      size: [0.358, 0.024, 0.432],
      rotation: [0, 0, s * 0.14],
    })
    b.block(linen, [x + s * 0.171, y + 0.038, z], {
      size: [0.344, 0.065, 0.411],
      rotation: [0, 0, s * 0.14],
    })
    for (let j = 0; j < 10; j++)
      b.block(0x806951, [x + s * 0.17, y + 0.073, z - 0.16 + j * 0.034], {
        size: [0.224 + 0.045 * Math.cos(j), 0.004, 0.008],
        rotation: [0, 0, s * 0.14],
      })
  }
}
function hall(p: T.Object3D) {
  const b = new SetBuilder()
  for (let i = -16; i <= 16; i++)
    b.block(i % 2 ? 0xa67449 : 0x986947, [0, -0.045, i * 0.281], { size: [10, 0.09, 0.275] })
  for (let j = -7; j <= 7; j++) {
    const a = (j * Math.PI) / 10,
      wall = new SetBuilder()
    wall.block(0xc8ab82, [0, 1.98, -4], { size: [1.29, 4, 0.16] })
    wall.block(wood, [0.624, 1.98, -3.895], { size: [0.11, 4, 0.2] })
    for (const y of [0.15, 0.89, 3.15, 3.7])
      wall.block(wood, [0, y, -3.89], { size: [1.33, 0.115, 0.18] })
    if (j === 0 || Math.abs(j) === 3 || j === 1)
      windowFrame(wall, [0, 2.01, -3.79], { width: 0.94, height: 1.91, lit: true })
    else
      for (let i = 0; i < 2; i++)
        wall.block(i ? red : pine, [0, 2.05, -3.89], {
          size: [0.77 - i * 0.25, 0.77 - i * 0.25, 0.047 + i * 0.014],
          rotation: [0, 0, 0.785],
        })
    wall.mount(p, 'Alcôve familiale', { at: [0, 0, 0], yaw: a })
  }
  for (let i = 0; i < 4; i++)
    b.post([red, brass, pine, 0x325151][i], [0, 0.011 + i * 0.006, 0], {
      radius: 2.62 - 0.102 * i,
      height: 0.023,
    })
  for (let i = 0; i < 54; i++) {
    const a = (i * tau) / 54
    b.block(linen, [2.43 * Math.sin(a), 0.045, 2.43 * Math.cos(a)], {
      size: [0.121, 0.009, 0.121],
      rotation: [0, a, 0.0],
    })
  }
  b.mount(p, 'Plancher et tapis')
}
export function family(p: T.Object3D, revision = false) {
  hall(p)
  const b = new SetBuilder()
  b.block(wood, [0, 0.779, -0.04], { size: [2.86, 0.13, 1.32] })
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      b.post(wood, [s * 1.21, 0.38, t * 0.48], { radius: 0.074, height: 0.76, top: 0.105 })
  for (let j = 0; j < 6; j++)
    book(b, [-0.98, 0.845 + j * 0.081, -0.18], { colour: palette[j], yaw: Math.sin(j) * 0.25 })
  for (let i = 0; i < 3; i++)
    book(b, [1, 0.845 + i * 0.081, 0.15], { colour: palette[4 - i], yaw: i * 0.15 })
  if (!revision) openBook(b, 0, 0.882, 0.18)
  b.post(ink, [0.55, 0.932, -0.21], { radius: 0.082, height: 0.17, top: 0.061 })
  b.beam(
    wood,
    [
      [0.55, 0.93, -0.21],
      [0.72, 1.42, -0.19],
    ],
    0.012,
  )
  b.post(wood, [-0.08, 0.41, -1.08], { radius: 0.34, height: 0.12 })
  for (let i = 0; i < 4; i++)
    b.post(wood, [0.23 * Math.cos(i * 1.57), 0.23, -1.08 + 0.23 * Math.sin(i * 1.57)], {
      radius: 0.033,
      height: 0.46,
    })
  for (const s of [-1, 1]) {
    b.beam(
      wood,
      [
        [s * 1.53, 4, 0],
        [s * 1.53, 2.47, 0],
      ],
      0.014,
    )
    b.glow(0xffcf76, [s * 1.53, 2.25, 0], [0.32, 0.49, 0.32])
    for (const dy of [-0.26, 0.26])
      b.post(wood, [s * 1.53, 2.25 + dy, 0], { radius: 0.28, height: 0.066 })
  }
  b.block(0x583d2b, [-2.61, 0.58, -1.62], { size: [1.67, 1.15, 0.84] })
  for (let j = 0; j < 3; j++) {
    b.block(0x936846, [-2.61, 0.219 + j * 0.358, -1.176], { size: [1.56, 0.307, 0.083] })
    for (const s of [-1, 1])
      b.stone(brass, [-2.61 + s * 0.43, 0.219 + j * 0.358, -1.113], {
        size: [0.048, 0.048, 0.049],
        detail: 1,
      })
  }
  for (let j = 0; j < 3; j++)
    b.post(palette[j], [-3 + j * 0.38, 1.34, -1.52], { radius: 0.152, height: 0.39, top: 0.1 })
  b.mount(p, 'Lukso · intérieur familial')
  actor(p, 4, -1.99, 0.23, 1.36, 0.048)
  actor(p, 5, -0.35, -1.92, 0.98, 0.048)
  actor(p, 0, 1.29, -1.01, -0.73, 0.048)
}
export function hideout(p: T.Object3D, includeNovel = true, bare = false) {
  const b = new SetBuilder()
  b.block(0x776451, [0, -0.14, 0], { size: [24, 0.27, 24] })
  for (let k = 0; k < 6; k++)
    for (let j = -6; j <= 6; j++) {
      const a = j * 0.262,
        r = 3.72 + b.rand() * 0.42
      b.stone(
        [0x544d42, 0x766c57, 0x615849, 0x857960][Math.floor(b.rand() * 4)],
        [r * Math.sin(a), r * Math.cos(a) * 0.78, 1.44 - k * 1.42],
        { size: [1.37, 0.93, 1.18], detail: 1 },
      )
    }
  for (let j = 0; j < 20; j++)
    b.stone(0x464a40, [(b.rand() - 0.5) * 8, b.rand() * 3.05, -6.47], {
      size: [1.55, 1.4, 1.28],
      detail: 1,
    })
  for (let i = 0; i < 14; i++)
    addTree(
      b,
      { x: b.rand() * 17 - 8.5, z: 5 + b.rand() * 5, radius: 0.35, height: 8, seed: i * 7 },
      () => 0,
    )
  for (let i = 0; i < 250; i++) grassTuft(b, [b.rand() * 14 - 7, 0, 2.6 + b.rand() * 5], i)
  if (bare) {
    b.mount(p, 'Grotte de Lukso')
    return
  }
  b.block(0x9d573f, [0, 0.012, -1.56], { size: [3.5, 0.053, 2.29] })
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      b.block(i % 2 ? ink : brass, [0, 0.041, -1.56 + s * (0.89 + i * 0.08)], {
        size: [3.49, 0.008, 0.052],
      })
    for (let i = 0; i < 25; i++)
      b.block(linen, [s * 1.8, 0.032, -2.64 + 0.09 * i], { size: [0.16, 0.017, 0.024] })
  }
  openBook(b, 0, 0.095, -1.4)
  if (includeNovel) book(b, [0.718, 0.05, -1.63], { colour: pine, yaw: 0.25 })
  b.post(wood, [-0.91, 0.094, -1.44], { radius: 0.2, height: 0.08 })
  b.glow(0xffd385, [-0.91, 0.323, -1.44], [0.22, 0.393, 0.22])
  b.post(ink, [-0.91, 0.581, -1.44], { radius: 0.207, height: 0.14, top: 0.071 })
  for (let i = 0; i < 4; i++)
    b.post(
      ink,
      [-0.91 + 0.15 * Math.cos(i * 1.57 + 0.785), 0.333, -1.44 + 0.15 * Math.sin(i * 1.57 + 0.785)],
      { radius: 0.013, height: 0.42 },
    )
  b.post(pine, [1.29, 0.201, -1.9], { radius: 0.13, height: 0.367, top: 0.085 })
  b.mount(p, 'Abri · tapis et dictionnaire')
  const light = new T.PointLight(0xffaf55, 5, 5)
  light.position.set(-0.91, 0.66, -1.4)
  p.add(light)
}
export function cliff(p: T.Object3D) {
  const b = new SetBuilder()
  b.block(0x52554a, [0, -11, 0], { size: [95, 0.3, 95] })
  for (let i = -14; i <= 14; i++) {
    const x = i * 1.2,
      z = 0.6 * Math.sin(i * 0.72)
    b.block(0x737642, [x, -0.18, z - 8], { size: [1.22, 0.36, 16] })
    for (let j = 0; j < 5; j++)
      b.stone(
        [0x64594b, 0x827561, 0x665f50, 0x91806a][(j + Math.abs(i)) % 4],
        [x, -1.65 - j * 2.15 + 0.48 * b.rand(), z + 0.16 * j + 0.33 * b.rand()],
        {
          size: [1.08 + b.rand() * 0.64, 1.45 + b.rand() * 0.56, 0.94 + b.rand() * 0.81],
          detail: j % 3 === 0 ? 1 : 0,
        },
      )
    for (let n = 0; n < 11; n++) {
      const u = x + b.rand() - 0.5,
        v = z + 0.51 + b.rand() * 0.4
      b.stone(n % 2 ? 0x536343 : 0x807d54, [u, -0.25 - b.rand() * 0.44, v], {
        size: [0.45, 0.34, 0.45],
      })
      if (n % 4 === 0) {
        const len = 0.9 + b.rand() * 3.43
        b.beam(
          0x465138,
          [
            [u, -0.36, v],
            [u + 0.21, -len, v + 0.75],
          ],
          0.026,
        )
        for (let l = 0.3; l < len - 0.43; l += 0.17)
          b.stone(0x657944, [u + (0.21 * l) / len, -0.36 - l, v + (0.75 * l) / len], {
            size: [0.129, 0.19, 0.12],
          })
      }
    }
    for (let k = 0; k < 17; k++) grassTuft(b, [x + b.rand() - 0.5, 0, z - b.rand() * 4], k + 58 * i)
  }
  for (let j = 0; j < 40; j++)
    addTree(
      b,
      {
        x: b.rand() * 27 - 13,
        z: -4 - b.rand() * 11,
        height: 8 + b.rand() * 6,
        radius: 0.23 + b.rand() * 0.47,
        seed: j * 73,
      },
      () => 0,
    )
  addTree(b, { x: -2.1, z: -1.64, height: 11, radius: 0.83, seed: 53 }, () => 0)
  for (let i = 0; i < 65; i++)
    addTree(
      b,
      {
        x: b.rand() * 38 - 19,
        z: 5 + b.rand() * 23,
        height: 4 + b.rand() * 5,
        radius: 0.23 + b.rand() * 0.31,
        seed: 41 * i,
      },
      () => -10.83,
    )
  for (let i = 0; i < 80; i++)
    b.stone(0x686758, [b.rand() * 28 - 14, -10.48, b.rand() * 4], { size: [1.62, 0.65, 1.12] })
  b.mount(p, 'Ravin · corniche et fond de vallée')
}
export function night(p: T.Object3D) {
  const b = new SetBuilder()
  b.block(0x505c45, [0, -0.114, 0], { size: [60, 0.2, 76] })
  for (let i = -33; i < 16; i++) {
    const x = 1.27 * Math.sin(i * 0.23)
    b.block(0xbaa17a, [x, -0.043, i], { size: [3.4, 0.1, 1.06] })
    for (const s of [-1, 1]) {
      if (i % 2 === 0)
        addTree(
          b,
          {
            x: x + s * (3 + b.rand() * 4),
            z: i,
            radius: 0.34 + b.rand() * 0.38,
            height: 7 + b.rand() * 4,
            seed: i * 7 + s,
          },
          () => 0,
        )
      for (let j = 0; j < 18; j++)
        grassTuft(b, [x + s * (1.56 + b.rand() * 4), 0.01, i + b.rand()], j * i)
    }
  }
  for (let i = 0; i < 80; i++) {
    const side = i % 2 ? 1 : -1,
      z = b.rand() * 22 - 18
    b.glow(
      0xfde596,
      [side * (1.9 + b.rand() * 2.2), b.rand() * 1.06 + 0.21, z],
      [0.022, 0.021, 0.022],
    )
    b.stone(0x52654d, [side * (3 + b.rand() * 6), 0.21, z], { size: [0.88, 0.77, 0.91], detail: 1 })
  }
  for (let i = 0; i < 180; i++)
    b.glow(0xc5ddf9, [b.rand() * 44 - 22, 3 + b.rand() * 17, -34], [0.042, 0.042, 0.042])
  b.add(new T.SphereGeometry(1.46, 30, 20), { at: [0.11, 6.1, -28], colour: 0xf9eac5, glow: true })
  b.mount(p, 'Chemin forestier · nuit')
}

export function farewell(p: T.Object3D) {
  terrain(p, false)
  castGroup(p, 0, [
    [1, -2.61, -2.08, 0.44],
    [2, 2.52, -2.62, -0.54],
    [6, -1.62, -2.97, 0.45],
    [9, 1.66, -1.79, -0.67],
    [11, 1.03, -3.15, -0.13],
  ])
  actor(p, 4, -0.92, -1.91, 0.37)
  actor(p, 5, -0.06, -2.07, 0.22)
  const friend = actor(p, 1, 0.65, -0.84, 0.19)
  const hand = friend.getObjectByName('shoulder-right')!
  hand.rotation.z = 2.58
  friend.getObjectByName('elbow-right')!.rotation.x = -0.24
  mount(p, true, -1.92, 1.41, 0.84)
  actor(p, 0, -0.17, 1.07, 2.78)
}

export function rescue(p: T.Object3D) {
  cliff(p)
  const top = new T.Group()
  p.add(top)
  const pairo = actor(top, 1, 0, 0)
  top.rotation.x = 1.54
  top.position.set(0, 0.19, 0.68)
  const joint = (o: T.Object3D, name: string) => o.getObjectByName(name)!
  joint(pairo, 'shoulder-right').rotation.set(-1.68, 0, 0.22)
  joint(pairo, 'elbow-right').rotation.x = 0.12
  joint(pairo, 'shoulder-left').rotation.set(-1.77, 0, -1.14)
  const kura = actor(p, 0, 0, 0, Math.PI - 0.42)
  joint(kura, 'shoulder-right').rotation.set(-2.87, 0, 0.24)
  joint(kura, 'shoulder-left').rotation.set(-0.48, 0, -1.21)
  joint(kura, 'hip-left').rotation.x = -0.57
  joint(kura, 'knee-left').rotation.x = 1.16
  joint(kura, 'hip-right').rotation.x = 0.23
  const hand = (o: T.Object3D) => joint(o, 'hand-right').getWorldPosition(new T.Vector3())
  kura.position.add(hand(pairo).sub(hand(kura)))
  const b = new SetBuilder()
  b.stone(0x756953, [-0.15, -0.68, 1.04], { size: [0.92, 0.82, 0.86], detail: 2 })
  b.stone(0x69713d, [-0.14, -0.095, 1.02], { size: [0.87, 0.235, 0.77], detail: 2 })
  b.stone(0x756953, [-0.21, -1.25, 1.07], { size: [1.04, 1.09, 0.86], detail: 1 })
  for (let j = 0; j < 20; j++) {
    const x = (j % 2 ? 1 : -1) * (1.05 + b.rand() * 1.97),
      z = 1.34 + 0.42 * Math.sin(x),
      r = 0.12 + b.rand() * 0.14
    let prev: [number, number, number] = [x, -0.32, z]
    for (let k = 0; k <= 20; k++) {
      const a = k * 0.32,
        rad = r * (1 - k / 24)
      const next: [number, number, number] = [
        x + rad * Math.sin(a),
        0.12 + rad * Math.cos(a),
        z + (0.11 * k) / 20,
      ]
      b.beam(0x688041, [prev, next], 0.024)
      prev = next
    }
  }
  b.mount(p, 'Crosses de fougères')
}
export function exam(p: T.Object3D, revision = false) {
  hall(p)
  const b = new SetBuilder()
  b.block(wood, [0, 1.98, -3.39], { size: [3.98, 1.94, 0.13] })
  b.block(0x244643, [0, 1.98, -3.29], { size: [3.83, 1.8, 0.08] })
  for (let i = 0; i < 5; i++) {
    b.block(linen, [-1.47, 2.52 - i * 0.26, -3.23], {
      size: [0.09, 0.09, 0.012],
      rotation: [0, 0, 0.785],
    })
    for (let j = 0; j < 11; j++)
      b.block(linen, [-1.23 + 0.216 * j, 2.52 - i * 0.26, -3.23], {
        size: [0.06 + b.rand() * 0.13, 0.018, 0.012],
      })
  }
  castGroup(p, 0, [[0, 0.61, -2.36, -0.16]])
  for (let j = 0; j < 4; j++) {
    const x = j % 2 ? 1.13 : -1.13,
      z = j < 2 ? -0.89 : 1.04,
      y = j === 3 ? 0.79 : 0.94
    b.block(0x935f38, [x, y, z], { size: [1.56, 0.09, 0.79] })
    b.block(wood, [x, y - 0.16, z - 0.28], { size: [1.47, 0.28, 0.09] })
    if (!revision || j !== 3) {
      b.block(linen, [x, y + 0.05, z], { size: [0.41, 0.01, 0.5] })
      for (let k = 0; k < 8; k++)
        b.block(ink, [x, y + 0.057, z - 0.18 + k * 0.04], { size: [0.29, 0.003, 0.006] })
      b.post(ink, [x + 0.52, y + 0.065, z], {
        radius: 0.016,
        height: 0.32,
        top: 0.016,
        rotation: [1.57, 0, 0.17],
      })
    }
    b.block(wood, [x, y - 0.29, z + 0.64], { size: [0.7, 0.08, 0.54] })
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        b.post(wood, [x + s * 0.68, y / 2, z + t * 0.31], { radius: 0.047, height: y })
        b.post(wood, [x + s * 0.29, (y - 0.3) / 2, z + 0.64 + t * 0.22], {
          radius: 0.042,
          height: y - 0.3,
        })
      }
    if (j === 3) actor(p, 0, x, z + 0.63, Math.PI)
    else castGroup(p, 0, [[j + 1, x, z + 0.63, Math.PI]])
    const student = p.children[p.children.length - 1]
    student.position.y -= j === 3 ? 0.19 : 0.24
    for (const s of ['left', 'right']) {
      student.getObjectByName('hip-' + s)!.rotation.x = -1.52
      student.getObjectByName('knee-' + s)!.rotation.x = 1.52
      student.getObjectByName('shoulder-' + s)!.rotation.x = -0.57
      student.getObjectByName('elbow-' + s)!.rotation.x = -1
    }
  }
  b.mount(p, 'Épreuve écrite · pupitres, copies et tableau')
}
