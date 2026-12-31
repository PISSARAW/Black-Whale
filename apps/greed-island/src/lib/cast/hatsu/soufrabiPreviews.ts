import * as T from 'three'
import { buildEmittedFist } from '@black-whale/scene-kit/tour/emittedFistModel'
import { castById } from '@black-whale/island-kit/cast/catalogue'
import { buildCastHuman } from '@black-whale/island-kit/cast/tourModel'
import { block, orb, paint, ring, solid, windowBetween, type EffectBuilder } from './effectParts'

const numerals = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc']
const segments = [
  ['a', 0, 0.065, true],
  ['b', 0.031, 0.035, false],
  ['c', 0.031, -0.035, false],
  ['d', 0, -0.065, true],
  ['e', -0.031, -0.035, false],
  ['f', -0.031, 0.035, false],
  ['g', 0, 0, true],
] as const

function addNumber(parent: T.Group, number: number, material: T.Material) {
  const digits = String(number).split('').map(Number)
  digits.forEach((value, index) => {
    const offset = (index - (digits.length - 1) / 2) * 0.082
    for (const [letter, x, y, horizontal] of segments) {
      if (!numerals[value].includes(letter)) continue
      block(
        parent,
        horizontal ? [0.049, 0.012, 0.008] : [0.012, 0.048, 0.008],
        material,
      ).position.set(x + offset, y, 0)
    }
  })
}

export function makeDevil(group: T.Group, number: number, ova: boolean) {
  const devil = new T.Group()
  devil.name = `razor-devil-${number}`
  group.add(devil)
  const fused = number === 13
  const hood = paint(ova ? 0x242a43 : 0x293049)
  const uniform = paint(ova ? 0x31394f : 0xe9e9df)
  const bead = paint(ova ? 0xe1e7eb : 0xedca56)
  const body = orb(devil, 0.26, uniform)
  body.position.y = 0.78
  body.scale.set(1, 1.15, 0.62)
  const mask = orb(devil, 0.17, hood)
  mask.position.y = 1.11
  mask.scale.set(fused ? 1.3 : 1, fused ? 1.18 : 1, 0.9)
  appendDevilLimbs(devil, { uniform, hood, bead }, fused)
  const badge = new T.Group()
  badge.position.set(0, ova ? 1.1 : 0.83, ova ? 0.155 : 0.161)
  addNumber(badge, number, ova ? bead : hood)
  devil.add(badge)
  return devil
}

function appendDevilLimbs(
  devil: T.Group,
  { uniform, hood, bead }: { uniform: T.Material; hood: T.Material; bead: T.Material },
  fused: boolean,
) {
  for (const side of [-1, 1]) {
    const arm = solid(devil, new T.CapsuleGeometry(0.067, 0.28, 4, 8), uniform)
    arm.position.set(side * 0.238, 0.73, fused ? 0.145 : 0.015)
    arm.rotation.z = side * 0.31
    if (fused) arm.rotation.x = -0.8
    orb(devil, 0.058, hood).position.set(side * 0.3, fused ? 0.61 : 0.52, fused ? 0.295 : 0.015)
    solid(devil, new T.CapsuleGeometry(0.083, 0.29, 4, 8), uniform).position.set(
      side * 0.11,
      0.43,
      0,
    )
    const foot = orb(devil, 0.09, hood)
    foot.position.set(side * 0.11, 0.18, 0.04)
    foot.scale.z = 1.42
    orb(devil, 0.028, bead).position.set(side * 0.096, 1.218, 0.108)
    if (fused) orb(devil, 0.036, bead).position.set(side * 0.16, 1.278, 0.058)
  }
}

export const razorDevils: EffectBuilder = ({ group, version }) => {
  const ova = version === 1
  const players = Array.from({ length: 8 }, (_, number) => makeDevil(group, number, ova))
  const thirteen = makeDevil(group, 13, ova)
  const ball = orb(group, 0.092, paint(0xb9743c))
  ball.name = 'razor-devil-catch'
  const merge = new T.Vector3(0.9, 0, 0.12)
  const field = [
    [-1.22, -0.77],
    [-0.88, -0.89],
    [-0.49, -1.03],
    [0.03, -1.13],
    [0.53, -0.9],
    [1.01, -0.75],
    [0.55, 0.12],
    [1.24, 0.12],
  ] as const
  return ({ progress, lift }) => {
    const gathering = windowBetween(progress, 0.39, 0.61)
    const joined = progress >= 0.61
    const shown = lift > 0.12
    players.forEach((devil, number) => {
      const [x, z] = field[number]
      devil.position.set(x, 0, z)
      if (number >= 6) devil.position.lerp(merge, gathering)
      devil.visible = shown && (number < 6 || !joined)
      devil.scale.setScalar(0.74 + number * 0.023)
    })
    thirteen.position.copy(merge)
    thirteen.scale.setScalar(1.31)
    thirteen.visible = shown && joined
    const flight = windowBetween(progress, 0.64, 0.84)
    ball.visible = shown && joined && progress > 0.64
    ball.position.set(0.9 - (1 - flight) * 1.72, 0.88 + (1 - flight) * 0.11, 0.53)
  }
}

export const razorAuraBall: EffectBuilder = ({ group, colour }) => {
  const aura = orb(group, 0.17, paint(colour, 0.68))
  aura.name = 'razor-emitted-aura'
  const core = orb(group, 0.102, paint(0xffe6d9))
  const launch = new T.Vector3()
  const offset = new T.Vector3(0.02, 0.07, 0.11)
  let hasLaunch = false
  return ({ right, lift, progress }) => {
    const flight = windowBetween(progress, 0.47, 0.77)
    if (!hasLaunch || progress <= 0.47) {
      launch.copy(right).add(offset)
      hasLaunch = true
    }
    aura.position.copy(launch)
    aura.position.z += flight * 1.87
    aura.position.x += flight * 0.73
    aura.position.y -= flight * 0.27
    aura.visible = lift > 0.2 && flight < 1
    aura.scale.setScalar(0.31 + windowBetween(progress, 0.2, 0.47) * 0.77)
    core.position.copy(aura.position)
    core.scale.copy(aura.scale)
    core.visible = aura.visible
  }
}

function inscribedCanvas(parent: T.Group) {
  const floor = new T.Group()
  floor.name = 'pirate-boxer-divine-script-ring'
  parent.add(floor)
  block(floor, [2.4, 0.027, 1.52], paint(0x596975)).position.set(0.28, -0.023, 0.12)
  const ink = paint(0xac9f87)
  for (const [x, z] of [
    [-0.77, -0.53],
    [1.29, -0.53],
    [-0.77, 0.76],
    [1.29, 0.76],
  ]) {
    const symbol = new T.Group()
    symbol.position.set(x, -0.006, z)
    floor.add(symbol)
    ring(symbol, 0.094, ink).rotation.x = -Math.PI / 2
    block(symbol, [0.125, 0.006, 0.012], ink).rotation.y = Math.PI / 4
    block(symbol, [0.125, 0.006, 0.012], ink).rotation.y = -Math.PI / 4
  }
  return floor
}

export const pirateBoxing: EffectBuilder = ({ group, version }) => {
  const canvas = inscribedCanvas(group)
  const opponent = castById.get('montreux')
  const target = opponent && buildCastHuman({ character: opponent, mode: 'clash', version })
  if (target) group.add(target.root)
  const fist = buildEmittedFist(T, paint(0xbb8b6b))
  fist.name = 'pirate-boxer-transferred-fist'
  fist.scale.setScalar(0.22)
  fist.rotation.set(0, -0.29, -Math.PI / 2)
  group.add(fist)
  return ({ lift, progress }) => {
    const impact = windowBetween(progress, 0.51, 0.62)
    canvas.visible = lift > 0.12
    fist.visible = progress >= 0.51 && progress < 0.67
    fist.position.set(0.65 + impact * 0.24, 1.23, 0.35 - impact * 0.15)
    if (!target) return
    target.root.visible = canvas.visible
    target.root.position.set(0.8 + impact * 0.17, 0, 0.2)
    target.root.rotation.set(0, -0.53, -impact * 0.14)
    target.figure.animate(progress * 3, 'guard')
  }
}
