import * as T from 'three'
import {
  beam,
  block,
  orb,
  paint,
  ring,
  solid,
  windowBetween,
  word,
  type EffectBuilder,
} from './effectParts'

const forward = new T.Vector3(0.17, 0.09, 0.77)

export const impact: EffectBuilder = ({ group, colour }) => {
  const light = paint(colour, 0)
  const halo = paint(colour, 0)
  const fist = orb(group, 0.17, light)
  const wave = ring(group, 0.29, halo)
  return ({ right, lift, action, progress }) => {
    fist.position.copy(right)
    fist.scale.setScalar(0.33 + lift * 0.8)
    light.opacity = lift * 0.9 * (1 - action)
    wave.position.copy(right).addScaledVector(forward, 0.2 + action * 0.3)
    wave.scale.setScalar(0.35 + action * 1.65)
    halo.opacity = Math.sin(Math.PI * action) * (progress > 0.39 ? 0.85 : 0)
  }
}

export function projectile(shape: 'aura' | 'ball' | 'fist' | 'memory'): EffectBuilder {
  return ({ group, colour }) => {
    const shadow = paint(colour, 0)
    const core = paint(shape === 'ball' ? 0xbb7047 : colour, 0)
    const ball =
      shape === 'fist'
        ? block(group, [0.2, 0.16, 0.22], core)
        : orb(group, shape === 'ball' ? 0.14 : 0.1, core)
    const trace = orb(group, 0.16, shadow)
    trace.scale.set(0.6, 0.65, 1.4)
    return ({ right, lift, action }) => {
      ball.position.copy(right).addScaledVector(forward, action * 1.03)
      ball.rotation.x = action * 5
      trace.position.copy(ball.position).addScaledVector(forward, -action * 0.19)
      core.opacity = lift * (1 - action ** 4)
      shadow.opacity = action * (1 - action) * 1.5
    }
  }
}

export const blade: EffectBuilder = ({ group, colour }) => {
  const material = paint(colour, 0)
  const edge = solid(group, new T.ConeGeometry(0.093, 0.72, 4), material)
  return ({ right, lift, action }) => {
    edge.position.copy(right).addScaledVector(forward, 0.36)
    edge.rotation.set(1.02, 0, 0.48 - action * 1.7)
    edge.scale.set(0.52, Math.max(lift, 0.01), 0.48)
    material.opacity = lift * (1 - action ** 2)
  }
}

export const lightning: EffectBuilder = ({ group, colour }) => {
  const material = paint(colour, 0)
  const links = Array.from({ length: 8 }, () => beam(group, 0.012, material))
  const a = new T.Vector3()
  const b = new T.Vector3()
  return ({ right, progress, action }) => {
    a.copy(right)
    material.opacity = Math.sin(action * Math.PI) * 0.9
    for (const [index, link] of links.entries()) {
      b.copy(right).addScaledVector(forward, (index + 1) / links.length)
      b.y += Math.sin(index * 2.45 + progress * 21) * 0.16
      b.x += Math.cos(index * 3.9 + progress * 18) * 0.18
      link(a, b)
      a.copy(b)
    }
  }
}

export function strands(style: 'gum' | 'thread' | 'chain' | 'barrage'): EffectBuilder {
  return ({ group, colour }) => {
    const material = paint(colour, 0)
    const count = { gum: 2, thread: 5, chain: 12, barrage: 10 }[style]
    const links = Array.from({ length: count }, () =>
      style === 'chain'
        ? ring(group, 0.046, material)
        : beam(group, style === 'gum' ? 0.028 : 0.009, material),
    )
    const point = new T.Vector3()
    const tip = new T.Vector3()
    return ({ left, right, lift, action, progress }) => {
      material.opacity = lift * (style === 'barrage' ? 0.87 * Math.sin(action * Math.PI) : 0.78)
      links.forEach((link, index) => {
        const t = (index + 1) / count
        point.copy(style === 'barrage' && index % 2 ? left : right)
        if (typeof link !== 'function') {
          link.position.copy(point).addScaledVector(forward, t * (0.25 + action * 0.77))
          link.position.y += Math.sin(t * 3.14) * (0.12 + action * 0.15)
          link.rotation.set(0.5, (index % 2) * 1.2, t)
          return
        }
        tip
          .copy(point)
          .addScaledVector(forward, style === 'gum' ? 0.88 - action * 0.55 : 0.42 + action * 0.75)
        tip.x += (t - 0.45) * (style === 'gum' ? 0.15 : 0.81)
        tip.y += (style === 'barrage' ? Math.sin(t * 5 + progress * 14) : Math.sin(t * 3.14)) * 0.15
        if (style === 'barrage') point.lerp(tip, (progress * 24 + index * 0.33) % 0.76)
        link(point, tip)
      })
    }
  }
}

export function field(style: 'radar' | 'music' | 'sun' | 'scarlet' | 'grip'): EffectBuilder {
  const solar = style === 'sun'
  const byHand = style === 'grip'
  const byHead = solar || style === 'scarlet'
  return ({ group, colour }) => {
    const material = paint(colour, 0)
    const wheels = Array.from({ length: 3 }, () => ring(group, 0.28, material))
    const core = orb(group, solar ? 0.22 : 0.1, material)
    core.visible = solar || byHand
    const point = new T.Vector3()
    return ({ right, head, center, lift, progress, action }) => {
      point.copy(byHead ? head : byHand ? right : center)
      point.y += solar ? 0.32 : 0
      if (style === 'radar') point.y *= 0.28
      material.opacity = (byHand ? Math.sin(Math.PI * action) : lift) * 0.82
      core.position.copy(point)
      core.scale.setScalar(0.4 + (solar ? lift : action) * 0.95)
      wheels.forEach((wheel, index) => {
        const ripple = (progress * 1.8 + index / 3) % 1
        wheel.position.copy(point)
        wheel.rotation.x = style === 'radar' ? -Math.PI / 2 : 0.18 * index
        wheel.scale.setScalar(0.32 + ripple * (style === 'grip' ? 1.1 : 2.25))
      })
    }
  }
}

export function timer(collective: boolean): EffectBuilder {
  return ({ group, colour }) => {
    const marks = ['600', '599', '598', '000'].map((value) => word(group, value, colour))
    const groupMarks = collective ? [-1, 1].map(() => word(group, '000', colour)) : []
    const ripple = ring(group, 0.22, paint(colour, 0.6))
    return ({ right, progress, action, lift }) => {
      const index = collective && action > 0.28 ? 3 : Math.min(2, Math.floor(action * 3))
      for (const [n, mark] of marks.entries()) {
        mark.position.copy(right).addScaledVector(forward, 0.47)
        mark.visible = index === n && lift > 0.3
      }
      groupMarks.forEach((mark, n) => {
        mark.visible = index === 3 && lift > 0.4
        mark.position.copy(marks[3].position)
        mark.position.x += (n ? 1 : -1) * 0.6
      })
      ripple.position.copy(marks[index].position)
      ripple.visible = progress > 0.36 && lift > 0.12
      ripple.scale.setScalar(0.32 + action * 2.45)
    }
  }
}

export const spheres: EffectBuilder = ({ group, colour }) => {
  const material = paint(colour, 0)
  const stones = [orb(group, 0.17, material), orb(group, 0.17, material)]
  return ({ left, right, lift, action }) => {
    material.opacity = lift * (1 - action ** 3)
    stones.forEach((stone, index) => {
      stone.position.copy(index ? right : left).addScaledVector(forward, 0.24 + action * 0.9)
      stone.scale.setScalar(0.35 + lift * 0.7 + windowBetween(action, 0.65, 0.95) * 0.55)
    })
  }
}
