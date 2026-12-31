import { Vector3 } from 'three'
import { createCreatureModel } from '../../bestiary/models'
import { castById } from '@black-whale/island-kit/cast/catalogue'
import { applyOvaCreatureWardrobe } from '../ovaCreatureWardrobe'
import { buildCastHuman } from '@black-whale/island-kit/cast/tourModel'
import { beam, orb, paint, windowBetween, type EffectBuilder } from './effectParts'

export const goreinuSwapDistance = 0.73
export const goreinuSwapMoment = 0.52

export function goreinuSwap(kind: 'whiteGorilla' | 'blackGorilla'): EffectBuilder {
  return ({ group, version }) => {
    const gorilla = createCreatureModel(kind)
    if (version === 1) applyOvaCreatureWardrobe(gorilla, 'whiteGorilla')
    gorilla.scale.setScalar(0.76)
    group.add(gorilla)

    const razor = castById.get('razor')
    const target =
      kind === 'blackGorilla' && razor
        ? buildCastHuman({ character: razor, mode: 'clash', version })
        : undefined
    if (target) group.add(target.root)

    const ball = orb(group, 0.11, paint(0xb3623c))
    const distance = goreinuSwapDistance
    return ({ progress, lift, right }) => {
      const swapped = progress >= goreinuSwapMoment
      gorilla.visible = lift > 0.16
      gorilla.position.set(
        kind === 'whiteGorilla' ? (swapped ? 0 : distance) : swapped ? distance : -distance,
        0,
        0,
      )
      if (target) {
        target.root.visible = gorilla.visible
        target.root.position.x = swapped ? -distance : distance
        target.figure.animate(progress * 3, 'guard')
      }

      // White takes Goreinu's place in the path of the incoming ball. Black moves Razor into it.
      const flight = windowBetween(progress, 0.29, 0.61)
      ball.visible = flight > 0 && flight < 1
      if (target) {
        ball.position.set(-distance, 1.61, 0.13)
        ball.position.lerp(right, 1 - flight)
      } else {
        ball.position.set(0, 1.45, 1.36 - flight * 1.53)
      }
    }
  }
}

export function electricDischarge(style: 'palm' | 'bolt'): EffectBuilder {
  return ({ group, colour }) => {
    const material = paint(colour, 0)
    const links = Array.from({ length: 7 }, () => beam(group, 0.013, material))
    const from = new Vector3()
    const to = new Vector3()
    const origin = new Vector3()
    const tip = new Vector3()
    const palmReach = new Vector3(0.08, 0.07, 0.36)
    return ({ right, lift, progress, action }) => {
      const palm = style === 'palm'
      const contact = windowBetween(action, 0.12, 0.3) * (1 - windowBetween(action, 0.48, 0.74))
      material.opacity = lift * contact * 0.93
      if (palm) {
        origin.copy(right)
        tip.copy(right).add(palmReach)
      } else {
        origin.set(0.62, 2.45, 0.32)
        tip.set(0.62, 0.3, 0.32)
      }
      from.copy(origin)
      links.forEach((place, index) => {
        const ratio = (index + 1) / links.length
        const fork = Math.sin(ratio * Math.PI) * (palm ? 0.11 : 0.23)
        to.copy(origin).lerp(tip, ratio)
        to.x += Math.sin(index * 2.7 + progress * 56) * fork
        to.z += Math.cos(index * 2.1 + progress * 52) * fork
        place(from, to)
        from.copy(to)
      })
    }
  }
}
