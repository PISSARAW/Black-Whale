import * as T from 'three'
import { createVisitHatsuModel } from '../../../../../web/src/lib/fighting/visitHatsuModel'
import { paint, solid, windowBetween, type EffectBuilder } from './effectParts'

export const battleSpear: EffectBuilder = ({ group }) => {
  const spear = new T.Group()
  group.add(spear)
  solid(spear, new T.CylinderGeometry(0.019, 0.023, 1.15, 10), paint(0x5e4930)).position.y = 0.36
  solid(spear, new T.ConeGeometry(0.071, 0.23, 4), paint(0xcdc0a3)).position.y = 1.02
  return ({ right, lift, action, progress }) => {
    spear.visible = progress >= 0.42 && lift > 0.1
    spear.position.copy(right)
    spear.rotation.set(0.32 + action * 1.12, 0.1, 0.12)
  }
}

export const battlePlanet: EffectBuilder = ({ group }) => {
  const planet = createVisitHatsuModel(T, { model: 'jupiter', figureOwned: true })
  planet.fit({ height: 1.08 })
  group.add(planet.root)
  return ({ progress, center }) => {
    const descent = windowBetween(progress, 0.52, 0.83)
    planet.root.visible = progress >= 0.52 && progress < 0.95
    planet.root.position.copy(center)
    planet.root.position.x += descent * 0.6
    planet.root.position.y += (1 - descent) * 0.74
    planet.root.position.z += 0.22 + descent * 0.49
    planet.root.rotation.y = Math.PI * descent
  }
}

export const listeningDoll: EffectBuilder = ({ group }) => {
  const doll = createVisitHatsuModel(T, { model: 'paper-doll', figureOwned: true })
  doll.fit({ height: 0.25, width: 0.2 })
  group.add(doll.root)
  return ({ left, lift, progress }) => {
    doll.root.position.copy(left)
    doll.root.position.y += 0.1
    doll.root.position.z += 0.08
    doll.root.visible = progress > 0.28 && lift > 0.12
  }
}
