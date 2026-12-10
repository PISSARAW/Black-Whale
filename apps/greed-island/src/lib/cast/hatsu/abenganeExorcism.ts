import * as T from 'three'
import { createCreatureModel } from '../../bestiary/models'
import { createCreatureMotion } from '../../bestiary/motion'
import { countdownMark } from './bomberEffects'
import { beam, orb, paint, solid, windowBetween, type EffectBuilder } from './effectParts'

const firePoint = new T.Vector3(-0.49, 0.07, 0.48)
const wood = 0x997047

function effigy(group: T.Group) {
  const doll = new T.Group()
  doll.name = 'abengane-wooden-effigy'
  group.add(doll)
  const timber = paint(wood)
  const leaf = paint(0x577a46)
  const head = orb(doll, 0.045, timber)
  head.position.y = 0.14
  for (const [x, y] of [
    [-0.085, 0.05],
    [0.085, 0.05],
    [-0.047, -0.07],
    [0.047, -0.07],
  ]) {
    beam(doll, 0.013, timber)(new T.Vector3(0, 0.064, 0), new T.Vector3(x, y, 0))
  }
  for (let index = 0; index < 7; index++) {
    const sprig = orb(doll, 0.033, leaf)
    sprig.position.set(Math.sin(index * 2.4) * 0.031, index * 0.014, 0.012)
    sprig.scale.set(0.55, 1, 0.27)
  }
  return doll
}

function campfire(group: T.Group) {
  const pit = new T.Group()
  pit.name = 'abengane-campfire'
  pit.position.copy(firePoint)
  group.add(pit)
  const log = paint(0x583929)
  const flame = paint(0xff9a34, 0.75)
  const fuel = paint(0xffe6a1, 0.88)
  const tongues = Array.from({ length: 5 }, (_, index) => {
    const angle = index * Math.PI * 0.4
    beam(
      pit,
      0.025,
      log,
    )(
      new T.Vector3(0, 0.025, 0),
      new T.Vector3(Math.cos(angle) * 0.23, -0.021, Math.sin(angle) * 0.23),
    )
    const tongue = solid(pit, new T.ConeGeometry(0.062, 0.25, 8), index % 2 ? fuel : flame)
    tongue.position.set(Math.cos(angle) * 0.052, 0.13, Math.sin(angle) * 0.062)
    return tongue
  })
  const auraMaterial = paint(0xc3e2be, 0)
  const gathering = Array.from({ length: 8 }, () => orb(pit, 0.027, auraMaterial))
  return (progress: number) => {
    const call = windowBetween(progress, 0.17, 0.38) * (1 - windowBetween(progress, 0.44, 0.61))
    for (const [index, tongue] of tongues.entries()) {
      tongue.scale.y = 0.62 + call * 1.26 + Math.sin(progress * 84 + index * 2.4) * 0.12
      tongue.rotation.z = Math.cos(progress * 44 + index) * 0.21
    }
    auraMaterial.opacity = call * 0.7
    gathering.forEach((point, index) => {
      const direction = index * 2.4 + progress * 5
      const approach = 1 - windowBetween(progress, 0.24, 0.54)
      point.position.set(
        Math.cos(direction) * approach,
        0.22 + index * 0.05 * approach,
        Math.sin(direction) * approach,
      )
    })
  }
}

const forestPalette = new Map([
  [0x786783, 0x62503d],
  [0x9c768a, 0x8d7055],
  [0x392937, 0x34241e],
  [0xaaa18e, 0x89795e],
  [0x86b9aa, 0x8a6e53],
])

function exorcismBeast(group: T.Group) {
  const creature = createCreatureModel('exorcismBeast')
  group.add(creature)
  creature.traverse((node) => {
    if (!(node instanceof T.Mesh) || !(node.material instanceof T.MeshStandardMaterial)) return
    const colour = forestPalette.get(node.material.color.getHex())
    if (colour !== undefined) node.material.color.setHex(colour)
  })
  return {
    creature,
    bite: createCreatureMotion(creature, 'exorcismBeast').react({
      motion: 'lunge',
      action: 'exorcise',
    }),
  }
}

export const abenganeExorcism: EffectBuilder = ({ group }) => {
  const doll = effigy(group)
  const tendFire = campfire(group)
  const { creature, bite } = exorcismBeast(group)
  const bomb = countdownMark()
  group.add(bomb.root)
  const shoulder = new T.Vector3()
  const markOffset = new T.Vector3(0, -0.035, 0.085)
  const fallbackOffset = new T.Vector3(0.12, -0.27, 0.08)
  const mouth = creature.getObjectByName('jaw') ?? creature
  const mouthPosition = new T.Vector3()
  return ({ right, head, progress }) => {
    tendFire(progress)
    const throwDoll = windowBetween(progress, 0.18, 0.31)
    doll.visible = progress < 0.32
    doll.position.copy(right).lerp(firePoint, throwDoll)
    doll.position.y += Math.sin(throwDoll * Math.PI) * 0.22
    doll.rotation.x = throwDoll * 2
    const crawl = windowBetween(progress, 0.39, 0.67)
    const wearer = group.parent?.getObjectByName('shoulder-left')
    if (wearer) group.worldToLocal(wearer.localToWorld(shoulder.copy(markOffset)))
    else shoulder.copy(head).add(fallbackOffset)
    bomb.root.position.copy(shoulder)
    bomb.root.visible = progress < 0.67
    bomb.count(1741 - Math.floor(progress * 10))
    bite(windowBetween(progress, 0.38, 0.78))
    creature.visible = progress > 0.37
    creature.scale.multiplyScalar(0.23 + crawl * 0.27)
    creature.position.copy(firePoint)
    creature.rotation.y = -0.45
    group.worldToLocal(mouth.getWorldPosition(mouthPosition))
    // The bomb vanishes on contact with the jaw. The beast stays attached, carrying the curse.
    creature.position.addScaledVector(shoulder.sub(mouthPosition), crawl)
  }
}
