import * as T from 'three'
import { block, paint, solid, type EffectBuilder } from './effectParts'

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
