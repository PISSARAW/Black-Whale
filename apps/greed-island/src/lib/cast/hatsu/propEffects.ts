import * as T from 'three'
import { beam, block, orb, paint, ring, solid, word, type EffectBuilder } from './effectParts'

const pale = 0xffefd8
const ink = 0x283348
const forward = new T.Vector3(0, 0, 1)

function booklet(parent: T.Group, colour: number) {
  const prop = new T.Group()
  parent.add(prop)
  block(prop, [0.27, 0.035, 0.34], paint(colour))
  block(prop, [0.25, 0.021, 0.31], paint(pale)).position.y = 0.018
  return prop
}

export function documents(style: 'book' | 'texture' | 'prophecy' | 'memory'): EffectBuilder {
  return ({ group, colour }) => {
    const prop = booklet(group, colour)
    const page = block(prop, [0.13, 0.008, 0.28], paint(pale))
    const marks = Array.from({ length: 4 }, (_, n) => {
      const row = block(prop, [0.14 - n * 0.014, 0.003, 0.011], paint(ink))
      row.position.set(0, 0.034, -0.084 + n * 0.053)
      return row
    })
    const reflected = block(group, [0.24, 0.27, 0.02], paint(colour))
    const pen = block(prop, [0.015, 0.14, 0.015], paint(ink))
    return ({ left, right, head, lift, action, progress }) => {
      prop.position.copy(style === 'book' ? left : right).addScaledVector(forward, 0.12)
      prop.visible = lift > 0.28
      prop.rotation.set(style === 'texture' ? 1.18 : -0.32, 0.2, 0.12)
      page.rotation.z = style === 'book' ? action * Math.PI * 0.9 : 0
      page.visible = style === 'book'
      pen.visible = style === 'prophecy'
      pen.position.set(Math.sin(progress * 28) * 0.066, 0.08, action * 0.17 - 0.09)
      marks.forEach((mark, index) => {
        mark.visible = style === 'book' || action > index * 0.18
        if (style === 'texture') mark.scale.x = 1 - action
      })
      reflected.visible = style === 'memory' && action > 0.15 && action < 0.94
      reflected.position.copy(head).addScaledVector(forward, 0.25 + action * 0.43)
      reflected.position.x += 0.32
      reflected.rotation.y = progress * 5
    }
  }
}

export const fakeCopy: EffectBuilder = ({ group, colour }) => {
  const original = booklet(group, 0x89715c)
  const copy = booklet(group, colour)
  const flash = ring(group, 0.24, paint(colour, 0.55))
  return ({ left, right, lift, action }) => {
    original.visible = lift > 0.16
    original.position.copy(left).addScaledVector(forward, 0.1)
    copy.visible = action > 0.16 && lift > 0.18
    copy.position.copy(original.position).lerp(right, action).addScaledVector(forward, 0.15)
    flash.visible = action > 0.16 && action < 0.65
    flash.position.copy(copy.position)
    flash.scale.setScalar(action * 1.6)
  }
}

export const scissors: EffectBuilder = ({ group, colour }) => {
  const tool = new T.Group()
  group.add(tool)
  const edge = paint(colour)
  const shears = [-1, 1].map((side) => {
    const piece = new T.Group()
    tool.add(piece)
    block(piece, [0.034, 0.21, 0.015], edge).position.y = 0.1
    ring(piece, 0.038, edge).position.set(side * 0.021, -0.055, 0)
    return piece
  })
  const hair = beam(group, 0.008, paint(0x9f755a))
  const a = new T.Vector3()
  const b = new T.Vector3()
  return ({ right, head, lift, action }) => {
    tool.visible = lift > 0.2
    tool.position
      .copy(right)
      .addScaledVector(forward, 0.12)
      .lerp(head, action ** 3 * 0.6)
    shears.forEach((piece, index) => {
      piece.rotation.z = (index ? 1 : -1) * (0.32 + Math.sin(action * Math.PI * 5) * 0.24)
    })
    a.copy(tool.position).addScaledVector(forward, 0.045)
    b.copy(a)
    b.y += 0.14 * lift
    hair(a, b)
  }
}

export function flyingPieces(style: 'paper' | 'needles' | 'vacuum'): EffectBuilder {
  return ({ group, colour }) => {
    const material = paint(colour, 0)
    const confetti = new T.BoxGeometry(
      style === 'needles' ? 0.02 : 0.073,
      style === 'needles' ? 0.18 : 0.105,
      0.012,
    )
    const shards = Array.from({ length: 14 }, () => solid(group, confetti, material))
    return ({ left, right, action, progress, lift }) => {
      material.opacity = lift * 0.88
      shards.forEach((piece, index) => {
        const theta = index * 2.4 + progress * 5
        const reach = style === 'vacuum' ? 1 - action : action
        piece.position.copy(style === 'vacuum' ? left : right)
        piece.position.x += Math.cos(theta) * reach * (style === 'paper' ? 0.75 : 0.35)
        piece.position.y += Math.sin(theta) * reach * 0.43
        piece.position.z += 0.19 + reach * (0.33 + index / 25)
        piece.rotation.set(theta, progress * 5 + index, theta * 0.65)
      })
    }
  }
}

export const phone: EffectBuilder = ({ group, colour }) => {
  const handset = new T.Group()
  group.add(handset)
  block(handset, [0.1, 0.2, 0.035], paint(ink))
  block(handset, [0.071, 0.06, 0.005], paint(colour)).position.set(0, 0.042, 0.02)
  const response = ring(group, 0.22, paint(colour, 0.6))
  const aerial = beam(group, 0.015, paint(0xfac86c))
  const point = new T.Vector3()
  const tip = new T.Vector3()
  return ({ left, right, lift, action }) => {
    handset.visible = lift > 0.25
    handset.position.copy(left)
    handset.position.z += 0.1
    handset.rotation.x = 0.42
    point.copy(right).addScaledVector(forward, 0.22 + action * 0.53)
    tip.copy(point)
    tip.y += 0.17 * lift
    aerial(point, tip)
    response.position.copy(point)
    response.visible = action > 0.25 && action < 0.9
    response.scale.setScalar(0.35 + action * 0.8)
  }
}

export const slots: EffectBuilder = ({ group, colour }) => {
  const dial = orb(group, 0.15, paint(0xe5cae3))
  const result = ['3', '2'].map((value) => word(group, value, colour))
  const staff = beam(group, 0.023, paint(ink))
  const blade = solid(group, new T.TorusGeometry(0.19, 0.035, 8, 24, 2.35), paint(colour))
  const endpoint = new T.Vector3()
  return ({ right, lift, action }) => {
    dial.position.copy(right).addScaledVector(forward, 0.26)
    dial.visible = lift > 0.22 && action < 0.5
    result.forEach((number, n) => {
      number.position.copy(dial.position).addScaledVector(forward, 0.18)
      number.visible = dial.visible && (action < 0.14 ? n === 0 : n === 1)
    })
    endpoint.copy(right)
    endpoint.y += action > 0.5 ? 0.72 * lift : 0
    staff(right, endpoint)
    blade.position.copy(endpoint)
    blade.visible = action > 0.5 && lift > 0.1
    blade.rotation.z = -action * 1.6
  }
}
