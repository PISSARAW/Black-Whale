import * as T from 'three'
import forest from './pairo-path.jpg'
import { arm, curl, ease, hand, joint, part, pos, sides, skinHands, vec } from './coverHands'
import { box, coverStage, createHall } from './coverStage'

async function init() {
  const { r, s, cam, bg, K, P, A } = await coverStage(forest)
  for (const who of [K, P, A]) {
    skinHands(who, { color: who === A ? 0xe9c2a6 : 0xe8b797, roughness: 0.88 })
  }
  const hall = createHall(s)
  const initial = A.position.clone()
  const eye = part(A, 'face-eye-left'),
    head = eye.parent!,
    torso = part(A, 'torso')
  const lids = sides.map((k) => part(A, 'face-eye-' + k))
  const rest = lids.map((l) => l.scale.y)
  const pupils: [pupil: T.Object3D, restX: number][] = []
  A.traverse((o) => {
    if (o.name.startsWith('eye-pupil')) pupils.push([o, o.position.x])
  })
  for (const panel of [...torso.parent!.children])
    if (/^(kurapika-(collar|shirt|tie|lapel)|garment-seams)/.test(panel.name)) torso.attach(panel)
  box(hall, { at: [0, 3.1, 0], size: [3.1, 0.08, 26] }, 0x0b1623)
  for (let j = -10; j <= 10; j += 2) {
    box(
      hall,
      { at: [0, 3.04, j], size: [1.56, 0.03, 0.13] },
      new T.MeshBasicMaterial({ color: 0xc2e8fa }),
    )
    box(hall, { at: [0, 0.001, j], size: [3, 0.004, 0.014] }, 0x435769)
    for (const i of [-1, 1]) box(hall, { at: [i * 1.48, 0.78, j], size: [0.05, 0.04, 2] }, 0xa18b55)
  }
  box(hall, { at: [0, 1.2, -10.8], size: [1.6, 2.4, 0.15] }, 0x33536c)
  box(hall, { at: [0, 1.2, -10.7], size: [0.02, 2.4, 0.02] }, 0x101a24)
  const pHead = part(P, 'face-eye-left').parent!
  const palm = hand(P, 'right')
  const originalP = P.position.clone()
  function childhood(n: number, t: number) {
    s.background = bg
    P.rotation.y = -0.07
    P.position.copy(originalP)
    const w = t - 5,
      b = ease(w, 0.98, 1.98)
    arm(P, { shoulder: -1.25 + 0.99 * b, elbow: -1.78 + 1.52 * b })
    joint(P, 'shoulder').rotation.z = 0.44 - 0.32 * b
    joint(P, 'elbow').rotation.z = 0.24 * Math.sin(w * 9) * (1 - b)
    palm.rotation.z = 0.19 * Math.sin(w * 9 + 0.5) * (1 - b)
    pHead.rotation.x = 0.02 + 0.095 * b
    for (const k of sides)
      part(P, 'face-eye-' + k).scale.y = 1 - 0.96 * Math.exp(-(((w - 1.42) / 0.07) ** 2))
    const aim = pos(pHead)
    cam.position.copy(aim).add(vec(0.015, -0.09, 2.63 - 0.48 * w))
    aim.y -= 0.17
    aim.x += 0.124 * (1 - b)
    cam.lookAt(aim)
    if (n >= 168) {
      const u = ease(n, 165, 216)
      for (const k of sides) part(P, 'face-eye-' + k).scale.y = 1 - 0.97 * ease(n, 196, 202)
      P.rotation.y = 0
      pHead.rotation.x = 0.07 - 0.055 * u
      const a = pos(pHead)
      cam.position.copy(a).add(vec(0, 0, 1.58 - 0.52 * u * u))
      cam.lookAt(a)
    }
  }

  function corridor(n: number, t: number) {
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
    for (const side of sides) {
      const f = Math.sin(phase) * (side === 'right' ? 1 : -1) * (1 - a + b)
      arm(A, { shoulder: 0.32 * f, elbow: -0.2 + 0.08 * f }, side)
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

  function frame(n: number) {
    const t = n / 24
    const child = n >= 120
    K.visible = false
    P.visible = child
    hall.visible = !child
    A.visible = !child && (n < 56 || n >= 77)
    cam.rotation.set(0, 0, 0)
    if (child) childhood(n, t)
    else corridor(n, t)
    r.render(s, cam)
  }
  Object.assign(window, { renderCover0: frame, done: true })
}
init()
