import { holdPhone } from './handset'
import { dinoHunter } from './memories'
import * as T from 'three'
import { actor } from './cast'
import { castGroup } from './crowd'
import { part, pos, reach, traveller, elder, gang, loaded, women } from './returnCast'
import { terrain } from './terrain'
import { mount } from './mounts'
import { home, study, place } from './places'
import { group, batch, type XYZ } from './forms'
import { hideout, cliff, night, exam } from './lukso'
import { street } from './returnRoad'
import { shop } from './nancha'
import { archive } from './dressing'
import { SetBuilder as B, wood, brass, ink, pine, linen, red } from './scenery'
type O = T.Object3D
const pi = Math.PI
function removeCast(p: O) {
  for (const c of [...p.children]) if (c.userData.role) p.remove(c)
}
function sit(o: O, height: number, riding = false) {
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
function recline(o: O, y: number) {
  const pivot = group(o.parent!, 'Appui au sol', o.position.x, y + 0.235, o.position.z)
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
function water(p: O, fallen: boolean) {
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
function flask(p: O, x: number, y: number, z: number) {
  const b = new B()
  b.post(0x577669, 0, 0.147, 0, 0.106, 0.29, 0.118)
  b.post(brass, 0, 0.303, 0, 0.12, 0.059, 0.055)
  b.post(wood, 0, 0.358, 0, 0.048, 0.067)
  for (const h of [0.043, 0.241]) b.post(wood, 0, h, 0, 0.119, 0.022)
  b.beam(wood, [0, 0.28, 0], [0.26, 0.013, 0.124], 0.012)
  b.mount(p, 'Gourde de Sheila', x, y, z)
}
function novel(p: O, x: number, y: number, z: number) {
  const novel = new T.Group()
  novel.name = 'Roman de Sheila · D Hunter'
  novel.position.set(x, y, z)
  novel.add(dinoHunter())
  p.add(novel)
}
function refuge(p: O, empty: boolean) {
  hideout(p, false)
  const b = new B()
  for (let j = 0; j < 5; j++)
    b.block(j % 2 ? 0x766a50 : 0x827456, 0, 0.055, -0.24 - j * 0.18, 2.52, 0.083, 0.192)
  b.post(0x9b704d, -1.69, 0.211, -0.64, 0.188, 0.397, 0.165)
  b.post(wood, -1.69, 0.418, -0.64, 0.174, 0.057)
  if (empty) {
    b.block(linen, 0, 0.118, -0.58, 0.48, 0.012, 0.27)
    for (let j = 0; j < 5; j++) b.block(ink, 0, 0.127, -0.66 + j * 0.035, 0.27, 0.005, 0.006)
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
function porch(p: O, mode: number) {
  terrain(p, false)
  const g = group(p, 'Parvis')
  home(g, 0, -3.69, 1, 0, 0x366260)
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
    b.block(linen, 0, 0.01, 0, 0.39, 0.024, 0.237)
    for (const s of [-1, 1]) b.beam(wood, [s * 0.19, 0.024, -0.115], [0, 0.024, 0.03], 0.0025)
    b.post(red, 0, 0.032, 0.018, 0.034, 0.011)
    const envelope = b.mount(p, 'Enveloppe · dossier médical', 0.04, 1.08, 0.24, 0.31)
    reach(e, 'right', envelope.localToWorld(new T.Vector3(-0.175, 0.003, 0.055)), [0, -1, 1])
    reach(k, 'left', envelope.localToWorld(new T.Vector3(0.175, 0.003, -0.04)), [0, -1, 1])
  }
}
export function drops(p: O, x: number, y: number, z: number) {
  const b = new B()
  b.post(0x82b9b8, 0, 0.072, 0, 0.057, 0.142)
  b.post(linen, 0, 0.079, 0, 0.059, 0.068)
  b.post(pine, 0, 0.17, 0, 0.048, 0.062)
  b.post(linen, 0, 0.221, 0, 0.024, 0.052, 0.009)
  return b.mount(p, 'Collyre', x, y, z)
}
function office(p: O, mode: number) {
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
    for (const s of [-1, 1]) b.block(wood, 3.54, 1.46, 1.34 + s * 1.04, 0.18, 2.92, 0.17)
    b.block(wood, 3.54, 2.91, 1.34, 0.23, 0.17, 2.29)
    b.block(0x87613e, 3.09, 1.38, 1.69, 0.13, 2.78, 1.57, [0, 0.61, 0])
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
function ravine(p: O) {
  cliff(p)
  const b = new B()
  for (let j = 0; j < 50; j++)
    b.stone(
      j % 2 ? 0x777e47 : 0x666d42,
      b.rand() * 6 - 3,
      -10.04,
      2.92 + b.rand() * 3.43,
      0.67,
      0.26,
      0.54,
      1,
    )
  b.mount(p, 'Talus du ravin')
  recline(actor(p, 0, -0.66, 4.14, 0.44), -9.85)
  recline(actor(p, 1, 0.63, 4.61, -0.58), -9.85)
}
export function mirror(p: O) {
  const b = new B()
  b.post(brass, 0, 0, 0, 0.15, 0.04, 0.15, [pi / 2, 0, 0])
  for (const s of [-1, 1]) {
    b.post(0xbde2de, 0, 0, s * 0.023, 0.133, 0.009, 0.133, [pi / 2, 0, 0])
    b.block(0xe4faf6, -0.042, 0.037, s * 0.029, 0.023, 0.146, 0.002, [0, 0, -0.52])
    b.block(0xe4faf6, -0.006, 0.032, s * 0.029, 0.008, 0.148, 0.002, [0, 0, -0.52])
  }
  b.post(wood, 0, -0.232, 0, 0.026, 0.24)
  for (const y of [-0.157, -0.328, -0.351]) b.post(brass, 0, y, 0, 0.031, 0.015)
  return b.mount(p, 'Miroir de poche')
}
function riders(p: O, mode: number) {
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
    b.block(linen, 0, 0, 0, 0.51, 0.015, 0.32)
    for (let i = 0; i < 8; i++) b.block(wood, -0.113, 0.011, -0.11 + 0.03 * i, 0.164, 0.004, 0.004)
    for (let i = 0; i < 7; i++)
      b.block(red, 0.104 + 0.031 * Math.sin(i), 0.012, -0.11 + 0.03 * i, 0.017, 0.007, 0.033)
    b.mount(p, 'Itinéraire', 0.42, 2.4, 0.41, 0.42).rotation.x = -0.62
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
function scarlet(o: O) {
  o.traverse((m) => {
    if (m instanceof T.Mesh && ['Iris', 'eye-pupil'].includes(m.name))
      m.material = new T.MeshBasicMaterial({ color: 0xd01928 })
  })
}
export function jar(p: O, x: number, y: number, z: number) {
  const b = new B()
  b.post(brass, 0, 0.011, 0, 0.137, 0.022)
  const pile = new B()
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 6; i++)
      pile.post(
        k % 2 ? brass : 0xe9c579,
        0.071 * Math.sin((i * pi) / 3),
        0.038 + k * 0.027,
        0.071 * Math.cos((i * pi) / 3),
        0.044,
        0.023,
      )
  const g = b.mount(p, 'Bocal de pièces', x, y, z)
  pile.mount(g, 'Monnaie dans le bocal')
  const lid = new B()
  lid.post(wood, 0, 0.268, 0, 0.116, 0.044)
  lid.post(brass, 0, 0.296, 0, 0.122, 0.016)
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
  shop(p,true,openDoor)
  removeCast(p)
  traveller(p,0,-.94,1.56,3.14)
  traveller(p,1,.3,1.6,-1.5)
  gang(p,1.08,-1.97)
  women(p,1.48,-.72)
  castGroup(p,3,[[0,-1.6,-3,0],[1,-1.6,-1,0],[2,1.5,2,0],[3,-1.4,2.4,0]])
  jar(p,0,0,0)
}
function store(p: O, mode: number) {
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
    b.block(wood, 0, 1.32, -1, 1.45, 2.55, 0.16)
    b.block(0x91aeae, 0, 1.32, -0.9, 1.29, 2.39, 0.05)
    for (const s of [-1, 1]) b.block(brass, s * 0.638, 1.32, -0.855, 0.032, 2.41, 0.03)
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
        0.18 + b.rand() * 1.16 - 0.58,
        i < 17 && mode === 3 ? 1.24 - i * 0.069 : 0.015,
        -1.09 + b.rand() * (mode === 3 ? 1.11 : 2.86),
        0.047,
        0.015,
        0.047,
        [mode === 3 ? i * 0.42 : 0, 0, 0],
      )
    b.mount(p, 'Monnaie dispersée')
  }
}
export function phone(o: O) {
  const b = new B()
  b.block(ink, 0, 0, 0, 0.108, 0.238, 0.048)
  b.block(0x9fc6b5, 0, 0.051, 0.026, 0.087, 0.086, 0.009)
  for (let i = 0; i < 12; i++)
    b.block(
      linen,
      ((i % 3) - 1) * 0.031,
      -0.018 - Math.floor(i / 3) * 0.025,
      0.028,
      0.019,
      0.012,
      0.008,
    )
  b.post(ink, -0.037, 0.154, 0, 0.009, 0.074)
  b.block(0x485057, 0, -0.015, -0.025, 0.092, 0.171, 0.005)
  b.block(0x242f35, 0, 0.063, -0.029, 0.041, 0.008, 0.003)
  for (const x of [-0.032, 0.032]) b.block(0x818b87, x, 0.096, -0.025, 0.006, 0.006, 0.003)
  for (let i = -2; i <= 2; i++) b.block(0x61706e, 0.009 * i, 0.106, 0.025, 0.005, 0.006, 0.003)
  b.block(0x64726c, 0, -0.109, 0.025, 0.017, 0.004, 0.003)
  const h = part(o, 'manga-face').parent!
  const g = b.mount(h, 'Téléphone')
  holdPhone(o, g)
}
function toll(p: O, mode: number) {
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
function trek(p: O) {
  terrain(p, false)
  traveller(p, 0, -0.59, 0.77, 0.13)
  traveller(p, 1, 0.71, 0.64, -0.21)
  loaded(p, -0.64, -1.47, 0.17)
  loaded(p, 1.09, -2.83, -0.11)
}
function gallery(p: O) {
  const b = new B()
  b.block(0x4b514a, 0, -0.088, 0, 8.71, 0.17, 2)
  b.mount(p, 'Estrade')
  castGroup(
    p,
    3,
    Array.from({ length: 7 }, (_, i) => [i, (i - 3) * 1.18, 0, 0]),
    true,
  )
}
function path(p: O, alone = false) {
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
function deliberation(p: O) {
  exam(p)
  elder(p, -0.63, -2.37, 1.14)
  const b = new B()
  b.block(linen, 0, 0.013, 0, 0.42, 0.023, 0.55)
  for (let i = 0; i < 9; i++) b.block(ink, 0.02, 0.026, -0.17 + i * 0.041, 0.24, 0.005, 0.006)
  b.post(red, 0.13, 0.027, 0.194, 0.044, 0.008)
  b.mount(p, 'Copie corrigée', 0.58, 1.092, -2.03)
}
function offering(p: O) {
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
function alone(p: O) {
  place(p, 1)
  removeCast(p)
  recline(actor(p, 1, -3.17, -0.05, -0.28), 0)
}
function stars(p: O) {
  night(p)
}
function promise(p: O) {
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
function homecoming(p: O) {
  place(p, 0)
  for (const o of p.children)
    if (['kurapika', 'pairo'].includes(o.userData.role)) {
      const s = o.userData.role === 'pairo' ? 'right' : 'left'
      part(o, 'shoulder-' + s).rotation.z = s === 'right' ? 2.97 : -2.97
      part(o, 'elbow-' + s).rotation.x = -0.24
    }
}
function lobby(p: O) {
  const b = new B()
  for (let i = -9; i <= 9; i++)
    for (let j = -9; j <= 9; j++)
      b.block((i + j) % 2 ? 0xc2bbb0 : 0xe7ddc6, i * 0.69, -0.04, j * 0.69, 0.682, 0.08, 0.682)
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const x = s * (0.76 + 1.52 * k)
      b.block(pine, x, 2.22, -4.29, 1.52, 4.44, 0.16)
      b.glow(0xb7d8d6, x, 1.97, -4.18, 1.39, 3.41, 0.065)
      b.block(brass, x, 1.23, -4.07, 1.47, 0.062, 0.1)
      b.block(wood, x, 3.81, -4.08, 1.5, 0.18, 0.16)
      b.glow(0xffecc9, x, 4.08, -4.16, 1.33, 0.39, 0.11)
    }
    for (let z = -2; z < 6; z += 3) {
      b.post(0xbfa886, s * 3.13, 2.31, z, 0.29, 4.62)
      for (const y of [0.12, 0.42, 3.87, 4.26]) b.post(pine, s * 3.13, y, z, 0.356, 0.16)
      b.glow(0xffe6bc, s * 1.72, 4.28, z, 0.44, 0.07, 2.4)
    }
    b.block(wood, s * 4.68, 0.54, 0.23, 1.71, 1.08, 4.12)
    b.block(pine, s * 4.68, 1.14, 0.23, 1.8, 0.14, 4.21)
    for (let j = 0; j < 20; j++)
      b.block(
        [brass, red, linen, pine][j % 4],
        s * (4.08 + 0.39 * (j % 4)),
        1.39,
        0.74 * Math.floor(j / 4) - 1.21,
        0.36,
        0.38,
        0.54,
      )
  }
  b.block(0xab997f, 0, 4.62, 0, 13, 0.18, 13)
  b.block(0x823c39, 0, 0.012, -1.42, 3.44, 0.022, 5.51)
  for (const s of [-1, 1]) b.block(brass, s * 1.58, 0.026, -1.42, 0.054, 0.012, 5.48)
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
function fork(p: O) {
  street(p)
  loaded(p, 0, -1.1, 0.05)
  for (const i of [0, 1]) {
    const o = traveller(p, i, i ? -0.81 : 0.84, 0.69, i ? 0.23 : -0.23)
    const s = i ? 'left' : 'right'
    part(o, 'shoulder-' + s).rotation.set(0, 0, i ? -1.54 : 1.54)
    part(o, 'elbow-' + s).rotation.x = -0.06
  }
}
export type Shot = [string, string, string, XYZ, XYZ, number, (p: O) => void]
export const additions: Shot[] = [
  [
    'bureau',
    'Bureau',
    'P01 · La demande',
    [2.39, 1.59, 3.32],
    [0.03, 1.29, -0.77],
    39,
    (p) => office(p, 0),
  ],
  [
    'attente',
    'Seuil',
    'P14 · Pairo sur le seuil',
    [2.1, 1.42, 4.41],
    [0.36, 1.26, -0.38],
    45,
    (p) => porch(p, 0),
  ],
  [
    'berge',
    'Berge',
    'P05 · Le bord de l’eau',
    [0.73, 1.35, 2.4],
    [-2.4, 1, -0.26],
    43,
    (p) => water(p, false),
  ],
  [
    'sentier',
    'Sentier',
    'P07 · À travers les troncs',
    [-1.42, 2.61, 5.75],
    [0.12, 1.01, -0.88],
    43,
    (p) => path(p),
  ],
  [
    'sheila-sol',
    'Sheila',
    'P08 · La découverte',
    [-2.73, 2.13, 0.22],
    [-4.34, 0.73, -3.18],
    42,
    (p) => water(p, true),
  ],
  [
    'lecture',
    'Lecture',
    'P10 · Le dictionnaire et le roman',
    [1.74, 1.36, -4.61],
    [0, 0.68, -1.09],
    48,
    (p) => refuge(p, false),
  ],
  [
    'lettre',
    'Lettre',
    'P11 · Après le départ de Sheila',
    [0.46, 2.55, -4.33],
    [0, 0.43, -1.16],
    48,
    (p) => refuge(p, true),
  ],
  [
    'assemblee',
    'Parvis',
    'P17 · Devant la maison',
    [0.4, 3.18, 7.29],
    [0, 1.31, 0.53],
    44,
    (p) => porch(p, 1),
  ],
  [
    'correction',
    'Correction',
    'P18 · Délibération des adultes',
    [1.78, 2.33, 2.79],
    [0, 1.32, -1.34],
    45,
    deliberation,
  ],
  [
    'epreuve',
    'Candidats',
    'P21 · Le choix du compagnon',
    [0.43, 2.07, 5.11],
    [0, 1.34, -0.34],
    49,
    (p) => office(p, 1),
  ],
  [
    'accord',
    'Accord',
    'P23 · La main tendue',
    [-0.22, 1.41, 3.21],
    [-0.26, 1.06, 0.53],
    39,
    (p) => office(p, 4),
  ],
  [
    'collyre',
    'Flacon',
    'P24 · Au pied du bureau',
    [0.46, 0.74, 2.22],
    [-0.54, 0.56, 0.26],
    42,
    (p) => office(p, 2),
  ],
  [
    'gouttes',
    'Gouttes',
    'P24 · Les deux garçons',
    [1.49, 2.52, 2.81],
    [-0.18, 1.42, 0.51],
    36,
    (p) => office(p, 3),
  ],
  [
    'selle-duo',
    'Départ',
    'P25 · Le dernier avertissement',
    [-3.72, 2.24, 5.48],
    [-0.32, 1.57, 0.14],
    42,
    (p) => riders(p, 0),
  ],
  [
    'carte',
    'Itinéraire',
    'P26 · La route de Nancha',
    [1.93, 4.07, -0.41],
    [0.26, 2.43, 0.17],
    37,
    (p) => riders(p, 1),
  ],
  [
    'sommeil',
    'Sommeil',
    'P26 · Sur la selle de nuit',
    [-2.74, 2.72, 2.94],
    [0, 2.36, 0.1],
    35,
    (p) => riders(p, 2),
  ],
  [
    'fond-ravin',
    'Ravin',
    'P27 · Au pied de la paroi',
    [2.02, -6.38, 6.42],
    [0, -9.66, 4.23],
    47,
    ravine,
  ],
  [
    'bocal',
    'Économies',
    'P31 · Le bocal de pièces',
    [1.94, 1.29, 0.82],
    [0.04, 1.08, 0.69],
    38,
    (p) => store(p, 0),
  ],
  [
    'psyche',
    'Psyché',
    'P32 · Le miroir du rayon',
    [-1.03, 1.52, 2.32],
    [0.1, 1.27, -0.53],
    44,
    (p) => store(p, 1),
  ],
  [
    'chariot',
    'Chariot',
    'P33 · L’incident dans le rayon',
    [1.73, 2.58, 3.98],
    [0, 0.89, -0.62],
    51,
    (p) => store(p, 2),
  ],
  [
    'monnaie',
    'Pièces',
    'P35 · La monnaie renversée',
    [1.86, 1.62, 1.28],
    [0.11, 1.04, -1.01],
    49,
    (p) => store(p, 3),
  ],
  [
    'entraide',
    'Entraide',
    'P37 · Les quatre clients',
    [0.49, 3.13, 4.23],
    [0.16, 0.71, 0.06],
    51,
    (p) => store(p, 4),
  ],
  [
    'appel',
    'Appel',
    'P41 · Le téléphone de Pairo',
    [-2.22, 1.57, -0.39],
    [0.21, 1.24, 0.76],
    48,
    (p) => toll(p, 0),
  ],
  [
    'chute',
    'Chute',
    'P42 · Le croc-en-jambe',
    [2.39, 1.74, 2.95],
    [0.03, 0.64, 0.36],
    46,
    (p) => toll(p, 1),
  ],
  [
    'pivot',
    'Pivot',
    'P44 · Le face-à-face',
    [2.19, 1.76, -0.62],
    [0, 1.31, -0.85],
    46,
    (p) => toll(p, 2),
  ],
  [
    'intervention',
    'Intervention',
    'P48 · Pairo intervient',
    [1.82, 3.54, 4.31],
    [0, 0.89, -0.54],
    47,
    (p) => toll(p, 3),
  ],
  [
    'compte-rendu',
    'Téléphone',
    'P51 · Le meneur au téléphone',
    [2.21, 1.82, 1.36],
    [0, 0.91, -0.76],
    43,
    (p) => toll(p, 4),
  ],
  [
    'excuses',
    'Excuses',
    'P51 · Les trois hommes s’inclinent',
    [0.38, 1.79, 4.16],
    [0, 1, -0.64],
    46,
    (p) => toll(p, 5),
  ],
  [
    'retour-bois',
    'Retour',
    'P53 · Le retour sous les arbres',
    [1.74, 1.91, 6],
    [0, 1.57, -1.2],
    45,
    trek,
  ],
  [
    'reflet',
    'Reflet',
    'P55 · Le miroir de poche',
    [2.41, 3.35, -0.65],
    [0.23, 2.56, 0.11],
    33,
    (p) => riders(p, 3),
  ],
  [
    'dossier',
    'Dossier',
    'P57 · L’enveloppe du doyen',
    [1.35, 1.44, 3.02],
    [0, 1.18, 0.13],
    37,
    (p) => porch(p, 2),
  ],
  [
    'dernier-galop',
    'Dernier départ',
    'P61 · Le salut de Pairo',
    [-2.67, 2.39, 4.78],
    [-0.38, 1.65, -0.44],
    44,
    (p) => riders(p, 4),
  ],
  [
    'renforts',
    'Autres rôles',
    'Clients, riverains et voyageuse du rapport',
    [0, 1.51, 8.71],
    [0, 0.98, 0],
    34,
    gallery,
  ],
  [
    'chemin-vide',
    'Chemin vide',
    'P11 · La lettre de départ',
    [0.21, 1.31, 5.91],
    [0, 1.41, -5],
    44,
    (p) => path(p, true),
  ],
  [
    'don',
    'Roman',
    'P09 · Le don du livre',
    [-2.21, 1.27, -1.07],
    [-4.31, 0.91, -3.01],
    44,
    offering,
  ],
  [
    'repos',
    'Repos',
    'P06 · Pairo sur la berge',
    [-0.7, 2.44, 1.47],
    [-3.07, 0.2, -0.08],
    39,
    alone,
  ],
  ['etoiles', 'Étoiles', 'P54 · La trouée étoilée', [0.37, 1.87, 3.7], [0.11, 7, -24], 41, stars],
  [
    'promesse',
    'Promesse',
    'P59 · Le dernier échange',
    [0.31, 1.39, 2.86],
    [0, 1.09, 0.1],
    39,
    promise,
  ],
  [
    'reussite',
    'Réussite',
    'P56 · Retour au village',
    [0.28, 1.16, 4.45],
    [0.25, 1.43, 0.53],
    43,
    homecoming,
  ],
  [
    'vestibule',
    'Vestibule',
    'P31 · Le hall du grand magasin',
    [1.37, 1.95, 5],
    [0, 1.46, -1.57],
    51,
    lobby,
  ],
  [
    'directions',
    'Directions',
    'P38 · Deux chemins possibles',
    [0.16, 1.69, 5.19],
    [0, 1.41, -0.49],
    44,
    fork,
  ],
  [
    'traversee',
    'Traversée',
    'P26 · La forêt de Lukso',
    [-2.23, 5.54, 10.1],
    [0, 2.12, -0.86],
    47,
    (p) => riders(p, 1),
  ],
  [
    'insert-roman',
    'Livre',
    'P09.02 · Le roman de Sheila',
    [0.38, 0.69, 0.44],
    [0, 0.04, 0],
    29,
    (p) => novel(p, 0, 0, 0),
  ],
  [
    'insert-collyre',
    'Collyre',
    'P20.05 · Le collyre',
    [0.27, 0.23, 0.55],
    [0, 0.121, 0],
    33,
    (p) => drops(p, 0, 0, 0),
  ],
  [
    'insert-miroir',
    'Miroir',
    'P55.04 · Le miroir de poche',
    [0.42, 0.09, 0.96],
    [0, -0.094, 0],
    35,
    (p) => mirror(p),
  ],
  [
    'eloignement',
    'Rayons',
    'P37.01 · Les trois hommes s’éloignent',
    [0.84, 1.92, 4.76],
    [0, 1.23, -1.79],
    43,
    (p) => store(p, 5),
  ],
]
