import { dinoHunter } from './memories'
import * as T from 'three'
import { actor } from './cast'
import { castGroup } from './crowd'
import { part, pos, reach, traveller, elder, gang, women } from './returnCast'
import { terrain } from '../../src/lib/scenery/kurta/terrain'
import { mount } from './mounts'
import { home, study, place } from './places'
import { group, batch } from '../../src/lib/scenery/kurta/forms'
import { hideout, cliff, night } from './lukso'
import { shop } from './nancha'
import { archive } from '../../src/lib/scenery/kurta/dressing'
import {
  SetBuilder as B,
  wood,
  brass,
  ink,
  pine,
  linen,
  red,
} from '../../src/lib/scenery/kurta/scenery'
export type O = T.Object3D
export const pi = Math.PI
export function removeCast(p: O) {
  for (const c of [...p.children]) if (c.userData.role) p.remove(c)
}
export function sit(o: O, height: number, riding = false) {
  for (const [i, s] of ['left', 'right'].entries()) {
    const hip = part(o, 'hip-' + s),
      knee = part(o, 'knee-' + s)
    hip.rotation.set(-1.41, 0, (i ? 1 : -1) * (riding ? 1.07 : 0.26))
    knee.rotation.x = riding ? 1.33 : 0.37
    if (riding) knee.rotation.z = (i ? -1 : 1) * 0.7
    part(o, 'shoulder-' + s).rotation.x = -0.65
    part(o, 'elbow-' + s).rotation.x = -0.64
  }
  o.position.y += height - pos(part(o, 'hip-left')).y
}
export function recline(o: O, y: number) {
  const pivot = group(o.parent!, 'Appui au sol', [o.position.x, y + 0.235, o.position.z])
  pivot.rotation.y = o.rotation.y
  pivot.add(o)
  o.rotation.y = 0
  o.position.set(0, -0.8, 0)
  pivot.rotation.x = -1.52
  part(o, 'hip-right').rotation.x = -0.58
  part(o, 'knee-right').rotation.x = 1.04
  part(o, 'shoulder-left').rotation.z = -0.94
  part(o, 'elbow-left').rotation.x = -0.25
}
export function water(p: O, fallen: boolean) {
  place(p, 1)
  removeCast(p)
  if (!fallen) {
    actor(p, 0, -2.61, 0.64, 1.46)
    actor(p, 1, -2.74, -0.43, 1.26)
    return
  }
  const a = actor(p, 2, -4.47, -2.85, 0.94)
  recline(a, 0)
  actor(p, 0, -4.81, -3.99, 0.18)
  actor(p, 1, -3.89, -4.03, -0.21)
  flask(p, -3.48, 0.01, -2.54)
}
export function flask(...[p, x, y, z]: [p: O, x: number, y: number, z: number]) {
  const b = new B()
  b.post(0x577669, [0, 0.147, 0], { radius: 0.106, height: 0.29, top: 0.118 })
  b.post(brass, [0, 0.303, 0], { radius: 0.12, height: 0.059, top: 0.055 })
  b.post(wood, [0, 0.358, 0], { radius: 0.048, height: 0.067 })
  for (const h of [0.043, 0.241]) b.post(wood, [0, h, 0], { radius: 0.119, height: 0.022 })
  b.beam(
    wood,
    [
      [0, 0.28, 0],
      [0.26, 0.013, 0.124],
    ],
    0.012,
  )
  b.mount(p, 'Gourde de Sheila', { at: [x, y, z] })
}
export function novel(...[p, x, y, z]: [p: O, x: number, y: number, z: number]) {
  const novel = new T.Group()
  novel.name = 'Roman de Sheila · D Hunter'
  novel.position.set(x, y, z)
  novel.add(dinoHunter())
  p.add(novel)
}
export function refuge(p: O, empty: boolean) {
  hideout(p, false)
  const b = new B()
  for (let j = 0; j < 5; j++)
    b.block(j % 2 ? 0x766a50 : 0x827456, [0, 0.055, -0.24 - j * 0.18], {
      size: [2.52, 0.083, 0.192],
    })
  b.post(0x9b704d, [-1.69, 0.211, -0.64], { radius: 0.188, height: 0.397, top: 0.165 })
  b.post(wood, [-1.69, 0.418, -0.64], { radius: 0.174, height: 0.057 })
  if (empty) {
    b.block(linen, [0, 0.118, -0.58], { size: [0.48, 0.012, 0.27] })
    for (let j = 0; j < 5; j++)
      b.block(ink, [0, 0.127, -0.66 + j * 0.035], { size: [0.27, 0.005, 0.006] })
  } else {
    const sheila = actor(p, 2, 0, -0.4, pi)
    sit(sheila, 0.247)
    part(sheila, 'shoulder-right').rotation.x = -1.1
  }
  b.mount(p, 'Paillasse, provisions et correspondance')
  novel(p, 0.93, 0.062, -1.14)
  flask(p, -1.27, 0.064, -1.7)
  for (let i = 0; i < 2; i++) {
    const o = actor(p, i, i ? 1.17 : -1.17, -2.04, i ? -0.91 : 0.91)
    sit(o, 0.181)
  }
}
export function porch(p: O, mode: number) {
  terrain(p, false)
  const g = group(p, 'Parvis')
  home(g, [0, -3.69], { size: 1, yaw: 0, roof: 0x366260 })
  batch(g)
  if (mode === 0) {
    actor(p, 1, 0.87, -0.25, -0.76)
    return
  }
  const e = elder(p, -0.47, -0.09, 0.86),
    k = actor(p, 0, 0.6, 0.52, -1.97)
  if (mode === 1) {
    castGroup(p, 0, [
      [4, -1.89, 1.18, 1.52],
      [5, -2.06, 2.2, 1.99],
      [6, 2.14, 0.91, -1.49],
      [7, 2.43, 1.89, -2.11],
      [11, -1.16, 0.19, 1.12],
      [10, 1.38, 1.51, -2.37],
    ])
    actor(p, 4, -1.03, 2.73, 2.8)
    actor(p, 5, 1.03, 2.91, -2.74)
  } else {
    const b = new B()
    b.block(linen, [0, 0.01, 0], { size: [0.39, 0.024, 0.237] })
    for (const s of [-1, 1])
      b.beam(
        wood,
        [
          [s * 0.19, 0.024, -0.115],
          [0, 0.024, 0.03],
        ],
        0.0025,
      )
    b.post(red, [0, 0.032, 0.018], { radius: 0.034, height: 0.011 })
    const envelope = b.mount(p, 'Enveloppe · dossier médical', {
      at: [0.04, 1.08, 0.24],
      yaw: 0.31,
    })
    reach(e, 'right', envelope.localToWorld(new T.Vector3(-0.175, 0.003, 0.055)), [0, -1, 1])
    reach(k, 'left', envelope.localToWorld(new T.Vector3(0.175, 0.003, -0.04)), [0, -1, 1])
  }
}
export function drops(...[p, x, y, z]: [p: O, x: number, y: number, z: number]) {
  const b = new B()
  b.post(0x82b9b8, [0, 0.072, 0], { radius: 0.057, height: 0.142 })
  b.post(linen, [0, 0.079, 0], { radius: 0.059, height: 0.068 })
  b.post(pine, [0, 0.17, 0], { radius: 0.048, height: 0.062 })
  b.post(linen, [0, 0.221, 0], { radius: 0.024, height: 0.052, top: 0.009 })
  return b.mount(p, 'Collyre', { at: [x, y, z] })
}
export function office(p: O, mode: number) {
  const g = group(p, 'Cabinet du doyen')
  study(g)
  batch(g)
  archive(p)
  const e = elder(p, 0, -1.98, 0.08)
  e.position.y += 0.078
  const k = actor(p, 0, 0.44, 0.72, -2.87, 0.08)
  if (mode === 0) {
    novel(p, 0.45, 0.902, -0.64)
    return
  }
  if (mode === 1) {
    castGroup(p, 0, [
      [0, -1.17, -1.94, 0.37, 0.08],
      [1, 2.13, -1.45, -1.3, 0.08],
      [2, 2.25, -0.47, -1.51, 0.08],
      [3, 2.29, 0.49, -1.85, 0.08],
      [6, -2.2, -0.77, 1.24, 0.08],
      [11, -2.09, 0.14, 1.5, 0.08],
    ])
    actor(p, 4, -1.51, 1.17, 2.56, 0.08)
    actor(p, 5, -0.88, 1.63, 2.86, 0.08)
    actor(p, 1, 1.01, 2.44, -2.93, 0.08)
    part(e, 'shoulder-left').rotation.x = -1.12
    part(e, 'elbow-left').rotation.x = -1.37
    drops(p, -0.3, 1.455, -1.56)
    const b = new B()
    for (const s of [-1, 1])
      b.block(wood, [3.54, 1.46, 1.34 + s * 1.04], { size: [0.18, 2.92, 0.17] })
    b.block(wood, [3.54, 2.91, 1.34], { size: [0.23, 0.17, 2.29] })
    b.block(0x87613e, [3.09, 1.38, 1.69], { size: [0.13, 2.78, 1.57], rotation: [0, 0.61, 0] })
    b.mount(p, 'Porte entrouverte')
  } else {
    const f = actor(p, 1, -0.82, 0.48, 0.76, 0.08)
    if (mode === 2) {
      sit(f, 0.235)
      part(f, 'torso').rotation.x = 0.4
      drops(p, -0.42, 0.141, 0.32).rotation.z = 1.57
      reach(f, 'right', new T.Vector3(-0.57, 0.14, 0.33), [-1, 0, 0])
    }
    if (mode === 3)
      for (const o of [k, f]) {
        const h = pos(part(o, 'manga-face')),
          v = h.clone().add(new T.Vector3(0.04, 0.18, o === k ? -0.16 : 0.15))
        drops(p, v.x, v.y, v.z).rotation.x = pi
        reach(o, 'right', v, [1, 0, 0])
        part(o, 'manga-face').parent!.rotation.x = -0.47
      }
    if (mode === 4) {
      k.position.x = 0.071
      k.position.z = 0.63
      k.rotation.y = -1.69
      f.position.x = -0.69
      f.rotation.y = 1.43
      const v = new T.Vector3(-0.31, 1.01, 0.59)
      reach(k, 'right', v, [0, -1, 1])
      reach(f, 'left', v, [0, -1, -1])
      f.position.add(
        pos(part(k, 'hand-right'))
          .sub(pos(part(f, 'hand-left')))
          .multiplyScalar(0.77),
      )
    }
  }
}
export function ravine(p: O) {
  cliff(p)
  const b = new B()
  for (let j = 0; j < 50; j++)
    b.stone(j % 2 ? 0x777e47 : 0x666d42, [b.rand() * 6 - 3, -10.04, 2.92 + b.rand() * 3.43], {
      size: [0.67, 0.26, 0.54],
      detail: 1,
    })
  b.mount(p, 'Talus du ravin')
  recline(actor(p, 0, -0.66, 4.14, 0.44), -9.85)
  recline(actor(p, 1, 0.63, 4.61, -0.58), -9.85)
}
export function mirror(p: O) {
  const b = new B()
  b.post(brass, [0, 0, 0], { radius: 0.15, height: 0.04, top: 0.15, rotation: [pi / 2, 0, 0] })
  for (const s of [-1, 1]) {
    b.post(0xbde2de, [0, 0, s * 0.023], {
      radius: 0.133,
      height: 0.009,
      top: 0.133,
      rotation: [pi / 2, 0, 0],
    })
    b.block(0xe4faf6, [-0.042, 0.037, s * 0.029], {
      size: [0.023, 0.146, 0.002],
      rotation: [0, 0, -0.52],
    })
    b.block(0xe4faf6, [-0.006, 0.032, s * 0.029], {
      size: [0.008, 0.148, 0.002],
      rotation: [0, 0, -0.52],
    })
  }
  b.post(wood, [0, -0.232, 0], { radius: 0.026, height: 0.24 })
  for (const y of [-0.157, -0.328, -0.351])
    b.post(brass, [0, y, 0], { radius: 0.031, height: 0.015 })
  return b.mount(p, 'Miroir de poche')
}
export function riders(p: O, mode: number) {
  if (mode === 2 || mode === 3) night(p)
  else terrain(p, false)
  const bird = mount(p, false, 0, 0, 0.46)
  const k = actor(p, 0, 0, 0),
    f = mode === 4 ? null : actor(p, 1, 0, 0)
  for (const [i, o] of [k, f].entries())
    if (o) {
      const v = pos(part(bird, i ? 'Assise arrière' : 'Assise avant'))
      o.position.x = v.x
      o.position.z = v.z
      o.rotation.y = 0.46
      sit(o, v.y + 0.079, true)
      if (i === 1 && mode === 2) {
        part(o, 'torso').rotation.x = 0.34
        part(o, 'manga-face').parent!.rotation.x = 0.58
      }
    }
  if (mode === 0) elder(p, -1.84, 0.92, 1.74)
  if (mode === 1) {
    const b = new B()
    b.block(linen, [0, 0, 0], { size: [0.51, 0.015, 0.32] })
    for (let i = 0; i < 8; i++)
      b.block(wood, [-0.113, 0.011, -0.11 + 0.03 * i], { size: [0.164, 0.004, 0.004] })
    for (let i = 0; i < 7; i++)
      b.block(red, [0.104 + 0.031 * Math.sin(i), 0.012, -0.11 + 0.03 * i], {
        size: [0.017, 0.007, 0.033],
      })
    b.mount(p, 'Itinéraire', { at: [0.42, 2.4, 0.41], yaw: 0.42 }).rotation.x = -0.62
    reach(k, 'right', new T.Vector3(0.55, 2.41, 0.36), [1, -1, -1])
  }
  if (mode === 3 && f) {
    reach(k, 'right', new T.Vector3(0.57, 2.43, 0.32), [1, -1, 0])
    const grip = pos(part(k, 'hand-right'))
    const glass = mirror(p)
    glass.position.copy(grip)
    glass.position.y += 0.243
    glass.rotation.y = 1.36
    part(k, 'manga-face').parent!.rotation.y = 0.94
    // The panel controls the colour before and after the mirror reveal.
  }
  if (mode === 4) {
    part(k, 'manga-face').parent!.rotation.y = -1.26
    const friend = actor(p, 1, -1.51, -3.37, 0.17)
    part(friend, 'shoulder-left').rotation.z = -2.72
  }
}
export function scarlet(o: O) {
  o.traverse((m) => {
    if (m instanceof T.Mesh && ['Iris', 'eye-pupil'].includes(m.name))
      m.material = new T.MeshBasicMaterial({ color: 0xd01928 })
  })
}
export function jar(...[p, x, y, z]: [p: O, x: number, y: number, z: number]) {
  const b = new B()
  b.post(brass, [0, 0.011, 0], { radius: 0.137, height: 0.022 })
  const pile = new B()
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 6; i++)
      pile.post(
        k % 2 ? brass : 0xe9c579,
        [0.071 * Math.sin((i * pi) / 3), 0.038 + k * 0.027, 0.071 * Math.cos((i * pi) / 3)],
        { radius: 0.044, height: 0.023 },
      )
  const g = b.mount(p, 'Bocal de pièces', { at: [x, y, z] })
  pile.mount(g, 'Monnaie dans le bocal')
  const lid = new B()
  lid.post(wood, [0, 0.268, 0], { radius: 0.116, height: 0.044 })
  lid.post(brass, [0, 0.296, 0], { radius: 0.122, height: 0.016 })
  lid.mount(g, 'Couvercle du bocal')
  const glass = new T.Mesh(
    new T.CylinderGeometry(0.124, 0.139, 0.256, 32),
    new T.MeshStandardMaterial({
      color: 0xb5e0dc,
      opacity: 0.26,
      transparent: true,
      roughness: 0.2,
      depthWrite: false,
    }),
  )
  glass.position.y = 0.134
  glass.name = 'Verre'
  g.add(glass)
}
export function nanchaRetake(p: O, openDoor = false) {
  shop(p, true, openDoor)
  removeCast(p)
  traveller(p, 0, -0.94, 1.56, 3.14)
  traveller(p, 1, 0.3, 1.6, -1.5)
  gang(p, 1.08, -1.97)
  women(p, 1.48, -0.72)
  castGroup(p, 3, [
    [0, -1.6, -3, 0],
    [1, -1.6, -1, 0],
    [2, 1.5, 2, 0],
    [3, -1.4, 2.4, 0],
  ])
  jar(p, 0, 0, 0)
}
