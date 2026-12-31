import * as T from 'three'
import { buildCrossGameCard } from '@black-whale/scene-kit/tour/crossGameCardModel'
import { part, reach } from './encounters'
import type { Actor } from './performances'

const ease = T.MathUtils.smoothstep
const V = T.Vector3
const tau = Math.PI * 2

export function paperDance(scene: T.Scene, a: Actor) {
  const original = a.figure.getObjectByName('signature-fan')
  if (original) original.visible = false
  const fan = new T.Group()
  fan.name = 'paper-fan'
  scene.add(fan)
  const folds = Array.from({ length: 15 }, (_, i) => {
    const rib = new T.Group()
    fan.add(rib)
    const sheet = part(
      rib,
      new T.RingGeometry(0.084, 0.264, 3, 1, Math.PI / 2 - 0.09, 0.18),
      i % 2 ? 0xf9eedc : 0xed97ae,
    )
    sheet.material.side = T.DoubleSide
    part(rib, new T.BoxGeometry(0.005, 0.26, 0.004), 0x381d36).position.y = 0.127
    return rib
  })
  const paper = Array.from({ length: 55 }, (_, i) =>
    part(scene, new T.BoxGeometry(0.037, 0.021, 0.002), [0xfffaf0, 0xdd235f, 0x54294f][i % 3]),
  )
  return (t: number, p: number) => {
    const sweep = ease(t, 0.27, 0.87) * (1 - ease(t, 1.71, 2.4))
    a.pose(-0.28 + 0.58 * sweep, 0.6, 0.48)
    reach(a, 0, new V(-0.33 + 0.53 * sweep, -0.38 + 0.11 * Math.sin(sweep * Math.PI), 0.32))
    a.hand.getWorldPosition(fan.position)
    fan.rotation.z = 0.87 - 1.42 * sweep
    folds.forEach((f, i) => (f.rotation.z = (i - 7) * (0.006 + 0.162 * p)))
    paper.forEach((bit, i) => {
      const q = (t * 0.86 + i * 0.618) % 1
      const angle = 8 * q + i * 0.21
      bit.position.set(
        0.49 * Math.cos(angle),
        -0.38 + 0.58 * q + 0.12 * Math.sin(angle),
        0.37 * Math.sin(angle),
      )
      bit.rotation.set(9 * q, i + q * 7, angle)
      bit.scale.setScalar(Math.sin(Math.PI * q) * p)
    })
  }
}

export function barrage(scene: T.Scene, a: Actor) {
  const hands = a.rig.joints!.hands
  const barrels = hands.map((hand, index) => {
    const bank = new T.Group()
    bank.name = 'finger-barrels-' + index
    scene.add(bank)
    const ports = Array.from({ length: 5 }, (_, i) => {
      const port = part(bank, new T.CylinderGeometry(0.017, 0.018, 0.076, 12), 0x62556b)
      port.rotation.x = Math.PI / 2
      port.position.set((i - 2) * 0.036, 0.022 - 0.008 * Math.abs(i - 2), 0.036)
      const bore = part(port, new T.CircleGeometry(0.012, 12), 0x130e20)
      bore.rotation.x = -Math.PI / 2
      bore.position.y = 0.039
      const shot = part(scene, new T.OctahedronGeometry(1), i % 2 ? 0xfff9ba : 0xfffbec)
      return { port, shot }
    })
    return { bank, ports, hand }
  })
  return (t: number, p: number) => {
    a.pose(0.08 * Math.sin(t * 7), 0.4, 0)
    barrels.forEach(({ hand, bank, ports }, j) => {
      const side = j ? 1 : -1
      reach(
        a,
        j,
        new V(side * (0.235 - 0.034 * p), -0.47 + 0.255 * p + 0.014 * Math.sin(t * 42 + j), 0.39),
      )
      hand.getWorldPosition(bank.position)
      bank.position.z += 0.044
      bank.rotation.z = side * 0.16
      ports.forEach(({ port, shot }, i) => {
        const q = (t * 4.8 + i * 0.23 + j * 0.5) % 1
        port.getWorldPosition(shot.position)
        shot.position.x += side * (0.29 + 0.07 * i) * q
        shot.position.y += q * (0.15 - 0.11 * i)
        shot.position.z += 0.05 + 0.81 * q
        shot.rotation.z = side * (1.15 + 0.21 * i)
        shot.scale.set(0.014, 0.074, 0.016).multiplyScalar(Math.sin(q * Math.PI) * p)
      })
    })
  }
}

export function projection(a: Actor, copy: Actor) {
  copy.figure.name = 'hanzo-projection'
  copy.figure.traverse((n) => {
    if (!(n instanceof T.Mesh)) return
    n.material = n.material.clone()
    n.material.color?.lerp(new T.Color(0x89eaff), 0.24)
    n.material.transparent = true
    n.material.opacity = 0.78
    n.material.depthWrite = true
  })
  return (t: number, p: number) => {
    a.pose(-0.25, 0.1, 0.35)
    a.head.rotation.x = 0.45 * p
    a.eyes.forEach((eye) => (eye.scale.y = 1 - 0.96 * p))
    a.figure.position.set(-0.158 * p, -a.head.position.y - 0.235 * p, 0)
    copy.figure.visible = p > 0.015
    copy.figure.position.set(
      p * 0.185,
      -copy.head.position.y + p * (0.07 + 0.034 * Math.sin(t * 6)),
      -0.12,
    )
    copy.pose(0.32 * p, 0.72 * p, -0.05)
    copy.head.rotation.y = -0.43 * p
  }
}

export function crossGame(scene: T.Scene, a: Actor) {
  const cards = [0, 1, 2].map((index) => {
    const card = buildCrossGameCard(T, {
      size: 0.126,
      index,
      glow: (color) => new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    })
    const border = part(card, new T.BoxGeometry(0.138, 0.201, 0.008), 0x19151e)
    border.position.z = -0.006
    scene.add(card)
    return card
  })
  const cage = new T.Group()
  cage.name = 'cross-game-restraint'
  scene.add(cage)
  for (const side of [-1, 1]) {
    part(cage, new T.BoxGeometry(0.012, 0.735, 0.012), 0xffec6b).position.x = 0.32 * side
    part(cage, new T.BoxGeometry(0.65, 0.012, 0.012), 0xffec6b).position.y = 0.362 * side
  }
  cage.position.set(0, -0.106, 0.58)
  return (t: number, p: number) => {
    a.pose(0.29 - 0.48 * p, 0.65, 0.16)
    const flip = ease(t, 0.61, 0.92) * (1 - ease(t, 1.83, 2.28))
    const grip = new V(-0.235, -0.396 + 0.265 * p, 0.301)
    reach(a, 0, grip)
    cards.forEach((card, i) => {
      const offset = i - 1
      a.hand.getWorldPosition(card.position)
      card.position.x += offset * 0.079 * p
      card.position.y += 0.078 + (i === 1 ? 0.1 * flip : 0)
      card.position.z += i === 1 ? 0.124 : 0.058
      card.rotation.set(0, i === 1 ? flip * tau : 0, -offset * 0.52 * p)
    })
    cage.scale.setScalar(ease(flip, 0.75, 1))
  }
}
