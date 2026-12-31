import _bookUrl from './raccord-page.png'
import * as T from 'three'
import { actor } from '../tome-0/cast'
import { tourHands } from '../tome-0/hands'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { flat, receiveLight } from '../succession-opening/stage'
import forest from './pairo-path.jpg'
const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  pos = (a: any) => a.getWorldPosition(vec()),
  get = (a: any, n: string) => a.getObjectByName(n)
const ease = (t: number, a = 0, b = 1) => T.MathUtils.smoothstep(t, a, b)
async function init() {
  const r = new T.WebGLRenderer({
    canvas: document.querySelector('canvas')!,
    antialias: true,
    preserveDrawingBuffer: true,
  })
  const s = new T.Scene(),
    cam = new T.PerspectiveCamera(33, 9 / 16, 0.005, 60)
  const bg = await new T.TextureLoader().loadAsync(forest)
  bg.colorSpace = T.SRGBColorSpace
  const sun = new T.DirectionalLight(0xffefd7, 2),
    rim = new T.DirectionalLight(0xbdeaff, 2)
  sun.position.set(3, 5, 4)
  rim.position.set(-4, 3, -2)
  s.add(sun, rim, new T.HemisphereLight(0xfffaff, 0xbfb9c9, 1.52))
  const K = actor(s, 0, 0, 0),
    P = actor(s, 1, 0, 0, Math.PI)
  const A = buildHumanFigure({
    THREE: T,
    glow: flat,
    seen: {
      id: 'kurapika',
      kind: 'avatar',
      spaceId: 'cover-0',
      tierId: 'cover',
      at: [0, 0],
      y: 0,
      size: 0.42,
      colour: 0xb11224,
      stage: 0,
      hidden: false,
      human: { identity: 'kurapika', role: 'witness', pose: 'idle', aura: 'none' },
    },
  }).root
  s.add(A)
  receiveLight(A)
  tourHands(A, { likeness: 'kurapika', frame: 'adult' } as any)
  const joint = (a: any, n: string, side = 'right') => get(a, n + '-' + side)
  const hand = (a: any, side = 'right') => joint(a, 'hand', side)
  function arm(...[a, x, y, side = 'right']: [a: any, x: number, y: number, side?: string]) {
    joint(a, 'shoulder', side).rotation.set(x, 0, 0)
    joint(a, 'elbow', side).rotation.set(y, 0, 0)
  }
  function curl(a: any, t: number) {
    const h = hand(a)
    for (let i = 0; i < 5; i++) {
      const u = ease(t, i === 4 ? 0.3 : 0.045 * (3 - i), i === 4 ? 1 : 0.82 + 0.055 * (3 - i))
      for (const [j, key] of ['proximal', 'middle', 'distal'].entries()) {
        const b = get(h, 'hand-right-' + (i === 4 ? 'thumb' : 'finger-' + i) + '-' + key)
        if (i === 4) {
          if (j === 0) {
            const axis = vec(0.52, -0.65, 0.56)
              .lerp(vec(0.07, -0.41, 0.97), u)
              .normalize()
            b.quaternion.setFromUnitVectors(vec(0, -1, 0), axis)
          } else b.rotation.set(-0.19 - 0.11 * u, 0.01, -0.05 - 0.9 * u)
        } else {
          b.rotation.x = -0.088 - [1.14, 1.31, 0.91][j] * u
          if (!j) {
            b.scale.y = [0.93, 1.03, 1.19, 1.42][i]
            b.rotation.z = (i - 1.5) * 0.064 * (1 - u)
          }
        }
      }
    }
  }
  for (const who of [K, P, A])
    for (const side of ['left', 'right']) {
      const skin = get(who, 'hand-skin-' + side)
      skin.material = new T.MeshStandardMaterial({
        color: who === A ? 0xe9c2a6 : 0xe8b797,
        roughness: 0.88,
      })
    }
  const hall = new T.Group()
  s.add(hall)
  function box(
    ...[o, x, y, z, w, h, d, c]: [
      o: any,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: number,
    ]
  ) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c }))
    o.add(m)
    m.position.set(x, y, z)
    return m
  }
  for (const i of [-1, 1]) {
    box(hall, i * 1.55, 1.65, 0, 0.1, 3.8, 28, 0x243849)
    for (let j = -10; j < 13; j += 2) {
      box(hall, i * 1.46, 1.65, j, 0.1, 3.8, 0.13, 0x102032)
      box(hall, i * 1.4, 1.9, j, 0.025, 1.8, 0.04, 0xb9edff)
    }
  }
  box(hall, 0, -0.055, 0, 4, 0.1, 28, 0x172737)
  box(hall, 0, 1.5, -11, 4, 4, 0.2, 0x122336)
  const initial = A.position.clone()
  const eye = get(A, 'face-eye-left'),
    head = eye.parent,
    torso = get(A, 'torso')
  const lids = ['left', 'right'].map((k) => get(A, 'face-eye-' + k))
  const rest = lids.map((l) => l.scale.y)
  const pupils: any[] = []
  A.traverse((o) => {
    if (o.name.startsWith('eye-pupil')) pupils.push([o, o.position.x])
  })
  for (const panel of [...torso.parent!.children])
    if (/^(kurapika-(collar|shirt|tie|lapel)|garment-seams)/.test(panel.name)) torso.attach(panel)
  box(hall, 0, 3.1, 0, 3.1, 0.08, 26, 0x0b1623)
  for (let j = -10; j <= 10; j += 2) {
    const m = box(hall, 0, 3.04, j, 1.56, 0.03, 0.13, 0xafddee)
    m.material = new T.MeshBasicMaterial({ color: 0xc2e8fa })
    box(hall, 0, 0.001, j, 3, 0.004, 0.014, 0x435769)
    for (const i of [-1, 1]) box(hall, i * 1.48, 0.78, j, 0.05, 0.04, 2, 0xa18b55)
  }
  const _door = box(hall, 0, 1.2, -10.8, 1.6, 2.4, 0.15, 0x33536c)
  box(hall, 0, 1.2, -10.7, 0.02, 2.4, 0.02, 0x101a24)
  const pHead = get(P, 'face-eye-left').parent
  const palm = hand(P, 'right')
  const originalP = P.position.clone()
  function frame(n: number) {
    const t = n / 24
    const child = n >= 120
    K.visible = false
    P.visible = child
    hall.visible = !child
    A.visible = !child && (n < 56 || n >= 77)
    cam.rotation.set(0, 0, 0)
    if (child) {
      s.background = bg
      P.rotation.y = -0.07
      P.position.copy(originalP)
      const w = t - 5,
        b = ease(w, 0.98, 1.98)
      arm(P, -1.25 + 0.99 * b, -1.78 + 1.52 * b)
      joint(P, 'shoulder').rotation.z = 0.44 - 0.32 * b
      joint(P, 'elbow').rotation.z = 0.24 * Math.sin(w * 9) * (1 - b)
      palm.rotation.z = 0.19 * Math.sin(w * 9 + 0.5) * (1 - b)
      pHead.rotation.x = 0.02 + 0.095 * b
      for (const k of ['left', 'right'])
        get(P, 'face-eye-' + k).scale.y = 1 - 0.96 * Math.exp(-(((w - 1.42) / 0.07) ** 2))
      const aim = pos(pHead)
      cam.position.copy(aim).add(vec(0.015, -0.09, 2.63 - 0.48 * w))
      aim.y -= 0.17
      aim.x += 0.124 * (1 - b)
      cam.lookAt(aim)
      if (n >= 168) {
        const u = ease(n, 165, 216)
        for (const k of ['left', 'right'])
          get(P, 'face-eye-' + k).scale.y = 1 - 0.97 * ease(n, 196, 202)
        P.rotation.y = 0
        pHead.rotation.x = 0.07 - 0.055 * u
        const a = pos(pHead)
        cam.position.copy(a).add(vec(0, 0, 1.58 - 0.52 * u * u))
        cam.lookAt(a)
      }
    } else {
      s.background = new T.Color(0x102436)
      const a = ease(t, 0.47, 1.18),
        b = ease(t, 3.47, 4.27),
        look = ease(t, 0.84, 1.81) * (1 - ease(t, 3.36, 4.27))
      const delta = t < 0.47 ? t : t < 1.18 ? 0.47 + (t - 0.47) * (1 - (t - 0.47) / 1.42) : 0.825
      const walk = delta + Math.max(0, t - 3.54) * b
      const phase = walk * 5.6
      A.position.copy(initial)
      A.position.z = walk * 1.1
      A.position.y += 0.018 * Math.cos(2 * phase) * (1 - a + b) + 0.005 * Math.sin(t * 4)
      A.rotation.y = 0.62 * look
      torso.rotation.y = 0.22 * look
      head.rotation.y = 0.92 * ease(t, 0.68, 1.66) * (1 - ease(t, 3.23, 4.06))
      head.rotation.x = 0.09 - 0.15 * look + 0.19 * ease(t, 3.56, 4.08) - 0.16 * ease(t, 4.08, 4.88)
      const blink = Math.max(...[0.84, 3.56, 4.31].map((k) => Math.exp(-(((t - k) / 0.061) ** 2))))
      lids.forEach((l, i) => (l.scale.y = rest[i] * (1 - 0.96 * blink)))
      for (const [p, x] of pupils)
        p.position.x = x + 0.007 * (ease(t, 0.54, 0.72) - ease(t, 1.1, 1.61))
      for (const side of ['left', 'right']) {
        const f = Math.sin(phase) * (side === 'right' ? 1 : -1) * (1 - a + b)
        arm(A, 0.32 * f, -0.2 + 0.08 * f, side)
        joint(A, 'hip', side).rotation.x = -0.44 * f
        joint(A, 'knee', side).rotation.x =
          0.1 + 0.4 * Math.max(0, Math.cos(phase) * (side === 'right' ? 1 : -1)) * (1 - a + b)
      }
      curl(A, 0.21)
      const z = A.position.z
      if (n >= 56 && n < 77) {
        cam.position.set(0.22, 1.55, 1.4)
        cam.lookAt(0.14 - 0.23 * (t - 2.33), 1.43, -8)
      } else {
        const dist = 2.49 - 0.98 * ease(t, 0, 2.3) + 0.29 * ease(t, 3.6, 5)
        const arc = 0.03 + 0.89 * ease(t, 1, 2.32) - 0.57 * ease(t, 3.45, 4.98)
        cam.position.set(Math.sin(arc) * dist, 1.51, z + Math.cos(arc) * dist)
        cam.lookAt(0.026, 1.32 + 0.19 * ease(t, 0, 2.2), z)
      }
    }
    r.render(s, cam)
  }
  Object.assign(window, { renderCover0: frame, done: true })
}
init()
