import { holdPhone } from './handset'
import * as T from 'three'
import { actor } from './cast'
import { castGroup } from './crowd'
import { part, pos, reach, traveller, elder, gang, loaded, women } from './returnCast'
import { terrain } from '../../src/lib/scenery/kurta/terrain'
import { place } from './places'
import { group } from '../../src/lib/scenery/kurta/forms'
import { night, exam } from './lukso'
import { street } from './returnRoad'
import { shop } from './nancha'
import {
  SetBuilder as B,
  wood,
  brass,
  ink,
  pine,
  linen,
  red,
} from '../../src/lib/scenery/kurta/scenery'
import { type O, pi, removeCast, sit, recline, flask, novel, scarlet, jar } from './sequenceSets'
export function store(p: O, mode: number) {
  shop(p)
  removeCast(p)
  const k = traveller(p, 0, 0.04, 1.63, -2.98),
    f = traveller(p, 1, 0.46, -0.32, 0.29)
  if (mode === 0) {
    k.position.set(-0.04, k.position.y, 1.13)
    k.rotation.y = 2.94
    f.position.set(0.03, f.position.y, 0.19)
    f.rotation.y = 0.06
    jar(p, 0.077, 0.91, 0.66)
    for (const o of [k, f])
      reach(o, 'right', new T.Vector3(o === k ? -0.028 : 0.16, 0.98, 0.66), [0, -1, 0])
    return
  }
  if (mode === 1) {
    const b = new B()
    b.block(wood, [0, 1.32, -1], { size: [1.45, 2.55, 0.16] })
    b.block(0x91aeae, [0, 1.32, -0.9], { size: [1.29, 2.39, 0.05] })
    for (const s of [-1, 1])
      b.block(brass, [s * 0.638, 1.32, -0.855], { size: [0.032, 2.41, 0.03] })
    b.mount(p, 'Psyché du rayon des jouets')
    k.position.x = 0.49
    k.position.z = 0.42
    k.rotation.y = -2.87
    const mirror = group(p, 'Reflet de Kurapika')
    const reflection = k.clone(true)
    delete reflection.userData.role
    mirror.add(reflection)
    mirror.scale.z = -0.035
    mirror.position.set(-0.48, 0, -0.806)
    reflection.traverse((m) => {
      if (m instanceof T.Mesh && m.material.color) {
        m.material = m.material.clone()
        m.material.color.lerp(new T.Color(0x84a4ad), 0.31)
      }
    })
    f.position.setX(-1.42)
    f.position.z = -3.6
    castGroup(p, 1, [
      [3, 1.55, -2.06, -0.32],
      [4, -1.44, -1.22, 0.19],
      [10, 1.22, -4.25, 0.25],
    ])
    return
  }
  if (mode === 5) {
    gang(p, 1.08, -3.96).forEach((o) => {
      o.rotation.y = pi
      part(o, 'hip-right').rotation.x = -0.19
    })
    women(p, 1.51, -1.47)
    castGroup(p, 1, [
      [3, -1.47, -1.26, 0.46],
      [4, -1.38, -2.36, 0.41],
    ])
    return
  }
  if (mode !== 4) {
    const trio = gang(p, 1.07, -1.97)
    women(p, 1.48, -0.72)
    if (mode === 2) {
      recline(f, 0.013)
      k.rotation.y = pi
    } else {
      jar(p, 0.14, 1.3, -1.29)
      reach(trio[1], 'right', new T.Vector3(0.23, 1.43, -1.29), [1, 0, 0])
    }
  } else {
    castGroup(p, 3, [
      [0, -1.52, 1.81, 1.47],
      [1, 1.4, 1.3, -1.5],
      [2, -1.26, -1.08, 1.36],
      [3, 1.42, -0.8, -1.44],
    ])
    women(p, 0.17, -2.35)
    sit(k, 0.15)
    sit(f, 0.16)
    for (const o of p.children.filter((c) => c.userData.role?.startsWith('aide-'))) {
      o.rotation.x = 0.27
      o.position.y += 0.05
      part(o, 'shoulder-right').rotation.x = -0.82
      part(o, 'elbow-right').rotation.x = -0.42
    }
  }
  if (mode >= 3) {
    const b = new B()
    for (let i = 0; i < 46; i++)
      b.post(
        i % 3 ? brass : 0xe5b14c,
        [
          0.18 + b.rand() * 1.16 - 0.58,
          i < 17 && mode === 3 ? 1.24 - i * 0.069 : 0.015,
          -1.09 + b.rand() * (mode === 3 ? 1.11 : 2.86),
        ],
        { radius: 0.047, height: 0.015, top: 0.047, rotation: [mode === 3 ? i * 0.42 : 0, 0, 0] },
      )
    b.mount(p, 'Monnaie dispersée')
  }
}
export function phone(o: O) {
  const b = new B()
  b.block(ink, [0, 0, 0], { size: [0.108, 0.238, 0.048] })
  b.block(0x9fc6b5, [0, 0.051, 0.026], { size: [0.087, 0.086, 0.009] })
  for (let i = 0; i < 12; i++)
    b.block(linen, [((i % 3) - 1) * 0.031, -0.018 - Math.floor(i / 3) * 0.025, 0.028], {
      size: [0.019, 0.012, 0.008],
    })
  b.post(ink, [-0.037, 0.154, 0], { radius: 0.009, height: 0.074 })
  b.block(0x485057, [0, -0.015, -0.025], { size: [0.092, 0.171, 0.005] })
  b.block(0x242f35, [0, 0.063, -0.029], { size: [0.041, 0.008, 0.003] })
  for (const x of [-0.032, 0.032])
    b.block(0x818b87, [x, 0.096, -0.025], { size: [0.006, 0.006, 0.003] })
  for (let i = -2; i <= 2; i++)
    b.block(0x61706e, [0.009 * i, 0.106, 0.025], { size: [0.005, 0.006, 0.003] })
  b.block(0x64726c, [0, -0.109, 0.025], { size: [0.017, 0.004, 0.003] })
  const h = part(o, 'manga-face').parent!
  const g = b.mount(h, 'Téléphone')
  holdPhone(o, g)
}
export function toll(p: O, mode: number) {
  street(p)
  const trio = gang(p, 1.38, -1.62)
  const k = traveller(p, 0, -0.66, 0.84, 2.77),
    f = traveller(p, 1, 0.62, 0.95, -2.62)
  for (const s of [-1, 1]) loaded(p, s * 3.48, 4.75, pi - 0.39 * s)
  castGroup(p, 3, [
    [4, -3.39, -3.55, 0.61],
    [5, 3.8, -3.84, -0.81],
  ])
  if (mode === 0) phone(f)
  if (mode === 1) {
    recline(f, 0.02)
    sit(k, 0.21)
    part(k, 'torso').rotation.x = 0.32
  }
  if (mode === 2) {
    scarlet(k)
    k.position.z = -1.04
    k.position.x = -0.3
    reach(k, 'right', pos(part(trio[1], 'torso')), [0, -1, 0])
    part(trio[1], 'torso').rotation.x = 0.45
  }
  if (mode === 3 || mode === 4) {
    for (const i of [0, 2]) {
      trio[i].position.x = (i - 1) * 1.98
      recline(trio[i], 0.01)
    }
    sit(trio[1], 0.22)
    if (mode === 3) {
      k.position.x = -0.36
      f.position.x = 0.32
      scarlet(k)
      reach(f, 'left', pos(part(k, 'shoulder-right')), [0, -1, 0])
    }
    if (mode === 4) phone(trio[1])
  }
  if (mode === 5)
    for (const o of trio) {
      o.rotation.x = 0.43
      o.position.y += 0.078
      part(o, 'manga-face').parent!.rotation.x = 0.39
    }
}
export function trek(p: O) {
  terrain(p, false)
  traveller(p, 0, -0.59, 0.77, 0.13)
  traveller(p, 1, 0.71, 0.64, -0.21)
  loaded(p, -0.64, -1.47, 0.17)
  loaded(p, 1.09, -2.83, -0.11)
}
export function gallery(p: O) {
  const b = new B()
  b.block(0x4b514a, [0, -0.088, 0], { size: [8.71, 0.17, 2] })
  b.mount(p, 'Estrade')
  castGroup(
    p,
    3,
    Array.from({ length: 7 }, (_, i) => [i, (i - 3) * 1.18, 0, 0]),
    true,
  )
}
export function path(p: O, alone = false) {
  terrain(p, false)
  if (!alone) {
    const o = actor(p, 0, 0.36, 0.78, -0.22)
    part(o, 'hip-left').rotation.x = -0.76
    part(o, 'knee-left').rotation.x = 0.72
    part(o, 'hip-right').rotation.x = 0.48
    part(o, 'shoulder-left').rotation.x = 0.77
    part(o, 'shoulder-right').rotation.x = -0.91
  }
}
export function deliberation(p: O) {
  exam(p)
  elder(p, -0.63, -2.37, 1.14)
  const b = new B()
  b.block(linen, [0, 0.013, 0], { size: [0.42, 0.023, 0.55] })
  for (let i = 0; i < 9; i++)
    b.block(ink, [0.02, 0.026, -0.17 + i * 0.041], { size: [0.24, 0.005, 0.006] })
  b.post(red, [0.13, 0.027, 0.194], { radius: 0.044, height: 0.008 })
  b.mount(p, 'Copie corrigée', { at: [0.58, 1.092, -2.03] })
}
export function offering(p: O) {
  place(p, 1)
  removeCast(p)
  const a = actor(p, 2, -4.61, -3.37, 0.57)
  sit(a, 0.22)
  const v = new T.Vector3(-4.33, 0.81, -2.91)
  novel(p, v.x, v.y, v.z)
  reach(a, 'right', v, [1, -1, 0])
  flask(p, -5, 0.01, -3.25)
  actor(p, 0, -3.62, -2.99, -1.49)
  actor(p, 1, -4.21, -2.11, -2.93)
}
export function alone(p: O) {
  place(p, 1)
  removeCast(p)
  recline(actor(p, 1, -3.17, -0.05, -0.28), 0)
}
export function stars(p: O) {
  night(p)
}
export function promise(p: O) {
  terrain(p, false)
  const a = actor(p, 0, 0.59, 0.19, -1.25),
    f = actor(p, 1, -0.61, 0.12, 1.27)
  part(f, 'shoulder-right').rotation.x = -1.01
  part(f, 'elbow-right').rotation.x = -1.52
  part(a, 'manga-face').parent!.rotation.y = 0.22
  loaded(p, 1.62, -2.78, 0.76)
  actor(p, 4, -1.34, -3, 0.41)
  actor(p, 5, -0.51, -3.23, 0.32)
}
export function homecoming(p: O) {
  place(p, 0)
  for (const o of p.children)
    if (['kurapika', 'pairo'].includes(o.userData.role)) {
      const s = o.userData.role === 'pairo' ? 'right' : 'left'
      part(o, 'shoulder-' + s).rotation.z = s === 'right' ? 2.97 : -2.97
      part(o, 'elbow-' + s).rotation.x = -0.24
    }
}
export function lobby(p: O) {
  const b = new B()
  for (let i = -9; i <= 9; i++)
    for (let j = -9; j <= 9; j++)
      b.block((i + j) % 2 ? 0xc2bbb0 : 0xe7ddc6, [i * 0.69, -0.04, j * 0.69], {
        size: [0.682, 0.08, 0.682],
      })
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const x = s * (0.76 + 1.52 * k)
      b.block(pine, [x, 2.22, -4.29], { size: [1.52, 4.44, 0.16] })
      b.glow(0xb7d8d6, [x, 1.97, -4.18], [1.39, 3.41, 0.065])
      b.block(brass, [x, 1.23, -4.07], { size: [1.47, 0.062, 0.1] })
      b.block(wood, [x, 3.81, -4.08], { size: [1.5, 0.18, 0.16] })
      b.glow(0xffecc9, [x, 4.08, -4.16], [1.33, 0.39, 0.11])
    }
    for (let z = -2; z < 6; z += 3) {
      b.post(0xbfa886, [s * 3.13, 2.31, z], { radius: 0.29, height: 4.62 })
      for (const y of [0.12, 0.42, 3.87, 4.26])
        b.post(pine, [s * 3.13, y, z], { radius: 0.356, height: 0.16 })
      b.glow(0xffe6bc, [s * 1.72, 4.28, z], [0.44, 0.07, 2.4])
    }
    b.block(wood, [s * 4.68, 0.54, 0.23], { size: [1.71, 1.08, 4.12] })
    b.block(pine, [s * 4.68, 1.14, 0.23], { size: [1.8, 0.14, 4.21] })
    for (let j = 0; j < 20; j++)
      b.block(
        [brass, red, linen, pine][j % 4],
        [s * (4.08 + 0.39 * (j % 4)), 1.39, 0.74 * Math.floor(j / 4) - 1.21],
        { size: [0.36, 0.38, 0.54] },
      )
  }
  b.block(0xab997f, [0, 4.62, 0], { size: [13, 0.18, 13] })
  b.block(0x823c39, [0, 0.012, -1.42], { size: [3.44, 0.022, 5.51] })
  for (const s of [-1, 1]) b.block(brass, [s * 1.58, 0.026, -1.42], { size: [0.054, 0.012, 5.48] })
  b.mount(p, 'Grand magasin · vestibule et comptoirs')
  traveller(p, 0, -0.71, -0.79, 0.87)
  traveller(p, 1, 0.62, -0.54, -0.74)
  castGroup(p, 1, [
    [3, -2.16, -2.85, 0.23],
    [2, 2.31, -2.04, -0.43],
    [10, 3.52, 1.54, 1.54],
    [11, -3.04, 1.21, -0.79],
  ])
}
export function fork(p: O) {
  street(p)
  loaded(p, 0, -1.1, 0.05)
  for (const i of [0, 1]) {
    const o = traveller(p, i, i ? -0.81 : 0.84, 0.69, i ? 0.23 : -0.23)
    const s = i ? 'left' : 'right'
    part(o, 'shoulder-' + s).rotation.set(0, 0, i ? -1.54 : 1.54)
    part(o, 'elbow-' + s).rotation.x = -0.06
  }
}
