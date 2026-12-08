import * as T from 'three'
import { settleOn } from '../../../succession-opening/onirique/contact'
import { box, group, oval } from '../models/geometry'
import { cleaners, makeCleaner } from '../models/heroes'
import { makeMangaGrafino, makeMinions } from '../models/manga-villains'
import { canyonX, makeCliffSet } from './cleaners-cliff-set'
import { makeBarrage } from './graffino-v4-barrage'
import { cleanerTool } from './tour-manga-fusion'
import { part, preserveRig } from './tour-pose'
import { glowTexture, impact, suitEffects } from './graffino-v2-action-effects'
import { drawCoda, drawMelee, enemyInsert } from './graffino-v2-action-melee'

export const { smoothstep: ease, lerp } = T.MathUtils

export const colors = ['pink', 'green', 'blue', 'yellow', 'purple', 'orange', 'red'] as const

const starts = [137, 139.5, 142, 145.75, 148.25, 150.75, 153.25]

export const mark = (id: string) => cleaners.find((item) => item.id === id)!

type Point = T.Vector3Tuple

export const blocking = [
  { x: -0.98, z: 1.1, yaw: -0.38, lift: -0.87, sweep: -0.68, angle: 0.13, height: 1.58 },
  { x: -3.1, z: -0.04, yaw: -0.23, lift: -1.51, sweep: -0.15, angle: -0.35, height: 0.45 },
  { x: 2.24, z: 0.48, yaw: -0.92, lift: -0.71, sweep: 0.25, angle: 0.72, height: 1.1 },
  { x: -2.05, z: 0.58, yaw: -0.3, lift: -0.43, sweep: 0.7, angle: -0.32, height: 2.9 },
  { x: 3.27, z: -0.12, yaw: 0.35, lift: -1.05, sweep: 0.65, angle: 0.4, height: 1.7 },
  { x: 1.2, z: 1.08, yaw: -0.55, lift: -0.76, sweep: -0.77, angle: -0.58, height: 0.85 },
  { x: 0, z: 1.39, yaw: 0.16, lift: -1.34, sweep: 0.12, angle: -0.17, height: 1.44 },
]

function rig(parent: T.Group, id: string, armor: boolean) {
  const { root } = makeCleaner(mark(id), armor)
  parent.add(root)
  const tool = cleanerTool(root, id)
  const limbs = (name: string) => ['left', 'right'].map((side) => part(root, name + '-' + side)!)
  const head = part(root, 'head')!
  const feet = limbs('foot')
  const core = {
    arm: limbs('shoulder'),
    elbow: limbs('elbow'),
    hip: limbs('hip'),
    knee: limbs('knee'),
  }
  return { root, tool, head, feet, ...core, reset: preserveRig(root) }
}

type Rig = ReturnType<typeof rig>

type Move = {
  x: number
  z: number
  turn: number
  phase: number
  power: number
  bend: number
  stride?: number
  height?: number
}

export function pose(actor: Rig, style: (typeof blocking)[number], move: Move) {
  actor.reset()
  const step = (move.stride ?? 0) * Math.sin(move.phase * 13)
  actor.root.position.set(move.x, 0, move.z)
  actor.root.rotation.y = move.turn
  actor.head.rotation.y += 0.1 * Math.sin(move.phase * 2.4) + 0.17 * style.sweep * move.power
  actor.head.rotation.x += 0.15 * move.bend
  actor.arm[0].rotation.x += -0.23 + style.lift * move.power - step * 0.47
  actor.arm[1].rotation.x += -0.27 - 0.7 * move.power + step * 0.47
  actor.arm[0].rotation.z += -0.15 - style.sweep * move.power
  actor.arm[1].rotation.z += 0.14 + style.sweep * 0.73 * move.power
  actor.elbow[0].rotation.x -= 0.23 + move.power * 0.74
  actor.elbow[1].rotation.x -= 0.31 + move.power * 0.53
  actor.hip[0].rotation.x += step * 0.65 - move.bend * 0.3
  actor.hip[1].rotation.x -= step * 0.65 + move.bend * 0.3
  actor.knee[0].rotation.x += Math.max(step, 0) * 0.68 + move.bend * 0.58
  actor.knee[1].rotation.x += Math.max(-step, 0) * 0.68 + move.bend * 0.58
  actor.tool.rotation.set(0.05, 0, style.sweep * (0.33 + move.power * 0.6))
  settleOn(actor.root, actor.feet)
  actor.root.position.y += move.height ?? 0
}

export function cameraView(
  camera: T.PerspectiveCamera,
  view: { at: Point; look: Point; fov: number },
) {
  camera.up.set(0, 1, 0)
  camera.position.set(canyonX + view.at[0], view.at[1], view.at[2])
  camera.lookAt(canyonX + view.look[0], view.look[1], view.look[2])
  camera.fov = view.fov
  camera.updateProjectionMatrix()
}

function buildAction(scene: T.Scene) {
  const set = makeCliffSet(scene)
  set.visible = true
  const pairs = colors.map((id) => ({ civil: rig(set, id, false), armor: rig(set, id, true) }))
  const minions = makeMinions(set)
  const fx = suitEffects(set)
  const burst = impact(set, glowTexture())
  const monster = makeMangaGrafino()
  set.add(monster.root)
  monster.root.position.set(0.1, 7.24, -7.52)
  monster.root.rotation.y = 0.26
  const ramp = box(set, 'passerelle de service', {
    size: [1.35, 0.19, 10.9],
    at: [4.1, 3.35, -3.25],
    color: 0x695a63,
  })
  ramp.rotation.x = 0.635
  for (const x of [3.39, 4.81]) {
    const railing = box(set, 'garde-corps', {
      size: [0.055, 0.061, 10.9],
      at: [x, 3.73, -3.25],
      color: 0xb9a596,
    })
    railing.rotation.x = 0.635
  }
  const cover = oval(set, 'roc de couverture', {
    radii: [1.43, 0.47, 0.55],
    at: [-4.3, 0.11, -0.96],
    color: 0x956a62,
  })
  cover.rotation.set(0.23, 0.42, -0.14)
  const ink = group('coulée de la vanne', set, [0, 0.023, 0.2])
  const inkDrops = Array.from({ length: 19 }, (_, i) => {
    const z = i * 0.12 - 1.12
    const width = 0.2 + 0.29 * Math.sin(i * 1.93) ** 2 + 0.18 * (z + 1.12)
    return oval(ink, 'nappe d’encre', {
      radii: [width, 0.018, 0.31],
      at: [Math.sin(i * 0.49) * 0.32, 0.013 + i * 0.0007, z],
      color: 0x58317a,
      metal: 0.32,
    })
  })
  const flecks = Array.from({ length: 17 }, (_, i) =>
    box(set, 'débris de la coulée', {
      size: [0.09, 0.029, 0.15],
      at: [0, 0, 0],
      color: [0xe1b383, 0xa06068, 0x778985][i % 3],
    }),
  )
  const paper = box(set, 'papier froissé', {
    size: [0.2, 0.026, 0.18],
    at: [0.18, 0.07, 2.2],
    color: 0xffe4ae,
  })
  const bin = group('bac de récupération', set, [0.97, 0, 2.38])
  box(bin, 'bac', { size: [0.52, 0.66, 0.52], at: [0, 0.34, 0], color: 0x44796c })
  box(bin, 'couvercle', { size: [0.62, 0.081, 0.61], at: [0, 0.69, 0], color: 0x579f87 })
  box(bin, 'fente', { size: [0.36, 0.025, 0.24], at: [0, 0.736, 0.02], color: 0x224b47 })
  const shell = oval(set, 'projectile de peinture', {
    radii: [0.13, 0.1, 0.23],
    at: [0, 0, 0],
    color: 0xf1a458,
    metal: 0.22,
  })
  const barrage = makeBarrage(set)
  barrage.root.visible = false
  const debris = Array.from({ length: 10 }, (_, i) =>
    oval(set, 'éclat de couverture', {
      radii: [0.22, 0.17, 0.15],
      at: [-4.3, 0.11, -0.96],
      color: i % 2 ? 0x80625b : 0x98776a,
    }),
  )
  debris.forEach((stone) => {
    stone.visible = false
  })
  return {
    pairs,
    minions,
    fx,
    burst,
    monster,
    ink,
    inkDrops,
    flecks,
    paper,
    bin,
    shell,
    cover,
    barrage,
    debris,
  }
}

type Action = ReturnType<typeof buildAction>

export type Context = {
  camera: T.PerspectiveCamera
  action: Action
  defend: boolean
  finish: boolean
}

function drawTransform(context: Context, t: number, index: number) {
  const { action, camera } = context
  const style = blocking[index]
  if (context.defend) drawRelays(action, t, index)
  const p = (t - starts[index]) / 2.5
  const locked = p >= 0.69
  const shove = context.finish ? ease(p, 0.68, 0.99) : 0
  const power = ease(p, 0.04, 0.33) * (1 - 0.3 * ease(p, 0.77, 1))
  const body = locked ? action.pairs[index].armor : action.pairs[index].civil
  body.root.visible = true
  body.tool.visible = p >= 0.24 && index !== 3
  pose(body, style, {
    x: style.x + shove * 0.13,
    z: style.z - shove * 0.61,
    turn: style.yaw + style.sweep * Math.sin(Math.PI * p) * 0.43,
    phase: t,
    power,
    bend: index === 3 || index === 5 ? 0.58 * Math.sin(Math.PI * p) : 0.22 * power,
    height: index === 3 ? 0.13 * Math.sin(Math.PI * p) : 0,
  })
  const profile = context.finish ? [0.52, -0.24, 0.93, -0.46, 0.1, -0.91, 0.29][index] : style.angle
  const angle = lerp(profile, style.angle * 0.27, ease(p, 0.22, 0.95))
  const openingHeight = context.finish
    ? [1.32, 0.19, 1.03, 0.32, 1.46, 0.36, 1.44][index]
    : style.height
  if (context.finish) relayContact(context, { index, p, shove })
  action.fx.update({
    index,
    p,
    x: style.x,
    z: style.z,
    flash: Math.exp(-(((p - 0.69) / 0.064) ** 2)),
  })
  cameraView(camera, {
    at: [
      style.x + Math.sin(angle) * 3.6,
      lerp(openingHeight, context.finish && index === 1 ? 1.09 : 1.4, p),
      style.z + Math.cos(angle) * lerp(4, 2.94, p),
    ],
    look: [
      style.x,
      (context.finish && (index === 1 || index === 3 || index === 5)
        ? lerp(0.45, 1.03, ease(p, 0.12, 0.53))
        : 0.96) +
        0.2 * ease(p, 0.66, 0.93),
      style.z - 0.4 * shove,
    ],
    fov: context.finish ? lerp(index === 2 ? 28 : 35, 44, ease(p, 0.35, 0.89)) : 34,
  })
}

function relayContact(context: Context, cue: { index: number; p: number; shove: number }) {
  const { action } = context
  const { index, p, shove } = cue
  const style = blocking[index]
  const enemy = action.minions[index]
  const crash = ease(p, 0.71, 0.86)
  enemy.visible = p > 0.33
  enemy.position.set(
    style.x + 0.5 + 0.62 * crash,
    0.13 + 0.28 * Math.sin(crash * Math.PI),
    style.z - lerp(1.94, 0.8, ease(p, 0.36, 0.72)) - 0.88 * crash,
  )
  enemy.rotation.set(0.24 + crash * 0.92, 0.4, 0.11 + 0.66 * crash)
  if (index === 0 || index === 3 || index === 5) {
    for (const [i, fleck] of action.flecks.entries()) {
      fleck.visible = shove > 0.04
      fleck.position.set(
        style.x + 0.19 + Math.sin(i * 3.2) * shove * 0.57,
        0.12 + 0.44 * Math.sin(shove * Math.PI) + i * 0.023,
        style.z - 0.22 - shove * (1.2 + i * 0.022),
      )
    }
  }
}

function coverFragments(action: Action, t: number) {
  const age = t - 163.96
  const flight = ease(age, 0, 0.6)
  action.cover.visible = age < 0.31
  action.cover.scale.set(1.43 * (1 - 0.28 * flight), 0.47 * (1 - 0.46 * flight), 0.55)
  for (const [i, stone] of action.debris.entries()) {
    const n = Math.min(1.53, Math.max(0, age - i * 0.007))
    stone.visible = age >= 0
    stone.position.set(
      -4.3 + Math.sin(i * 6.05) * n * 1.24,
      Math.max(0.105, 0.13 + n * (2.1 + (i % 5) * 0.27) - 2.4 * n * n),
      -0.96 + Math.cos(i * 3.2) * n * 1.73,
    )
    stone.rotation.set(0.5 + n * (2 + i * 0.13), n * i, 0.23 + n * 1.5)
  }
}

function drawRelays(action: Action, t: number, arrival: number) {
  for (const [i, pair] of action.pairs.entries()) {
    if (i === arrival) continue
    const style = blocking[i]
    const backup = i < arrival
    const actor = backup ? pair.armor : pair.civil
    const ward = ease(t, starts[i] + 1.7, starts[i] + 3.6)
    actor.root.visible = true
    actor.tool.visible = backup
    pose(actor, style, {
      x: style.x - 0.37 * ward,
      z: style.z - 0.78 - 0.61 * ward,
      turn: backup ? Math.PI - 0.28 : -0.26,
      phase: t,
      power: 0.18 + 0.52 * ward,
      bend: 0.21,
    })
  }
  for (const [i, minion] of action.minions.entries()) {
    const rush = ease(t, 137.1 + i * 0.12, 157)
    minion.visible = true
    minion.position.set(
      (i - 4.5) * 0.96,
      0.14 + 1.25 * (1 - rush) + 0.11 * Math.abs(Math.sin(t * 11 + i)),
      lerp(-4.4, -0.94 - (i % 3) * 0.48, rush),
    )
    minion.rotation.set(0.26, 0.12 * Math.sin(i * 6), 0.2 * Math.sin(t * 11 + i))
  }
}

function drawLineup(context: Context, t: number) {
  const { action, camera } = context
  const names = ease(t, 157, 162)
  const settle = 1 - ease(t, 163.62, 163.82)
  for (const [i, pair] of action.pairs.entries()) {
    const style = blocking[i]
    const armor = pair.armor
    const call = 1 - ease(Math.abs(t - (157.18 + 0.52 * i)), 0.12, 0.48)
    armor.root.visible = true
    armor.tool.visible = true
    pose(armor, style, {
      x: style.x,
      z: lerp(style.z, 1.64 - Math.abs(style.x) * 0.53, names),
      turn: style.yaw * 0.45,
      phase: t,
      power: 0.46 + 0.25 * names + 0.28 * call,
      bend: 0.04 + 0.15 * settle,
      height: 0.04 * call,
    })
  }
  const move = ease(t, 157, 161.98)
  if (context.finish && !camera.userData.graffinoV5 && t < 160.65) {
    const i = Math.max(0, Math.min(6, Math.floor((t - 157) / 0.52)))
    const style = blocking[i]
    cameraView(camera, {
      at: [style.x + 0.74, 1.33, 5.26],
      look: [style.x, 1.14, style.z],
      fov: 37,
    })
  } else if (t < 162) {
    cameraView(camera, {
      at: [lerp(-4.75, 4.5, move), 1.06, 6.7],
      look: [lerp(-1.88, 1.68, move), 1.1, 0.48],
      fov: 37,
    })
  } else {
    cameraView(camera, {
      at: [0, lerp(0.69, 0.79, ease(t, 162, 166)), 8.1],
      look: [0, 1.16, 0.5],
      fov: 41,
    })
  }
  action.shell.visible = t >= (context.finish ? 163.51 : 163.7) && t < 163.95
  const projectile = ease(t, context.finish ? 163.51 : 163.7, 163.95)
  action.shell.position.set(
    lerp(-3.2, 0.12, projectile),
    lerp(3.42, 1.08, projectile),
    lerp(3.7, -3.15, projectile),
  )
}

function drawReturn(context: Context, t: number) {
  const { camera, action } = context
  const pink = action.pairs[0].civil
  const purple = action.pairs[4].civil
  pink.root.visible = purple.root.visible = true
  pink.tool.visible = purple.tool.visible = false
  const slide = ease(t, 131.82, 133.05)
  const landing = ease(t, 132.99, 133.89)
  const reach = ease(t, 133.57, 134.88)
  pose(pink, blocking[0], {
    x: lerp(4.05, 1.11, landing),
    z: lerp(lerp(-4.89, 0.78, slide), 1.45, landing),
    turn: lerp(-0.5, 0.82, reach),
    phase: t,
    stride: 1 - landing,
    power: 0.21 + 0.45 * reach,
    bend: 0.66 * Math.sin(Math.PI * landing),
    height: lerp(4.62, 0.39, slide) * (1 - landing),
  })
  pose(purple, blocking[4], {
    x: 0.3,
    z: 1.34,
    turn: 0.94,
    phase: t,
    power: 0.45 * reach,
    bend: 0.11,
  })
  const memory = !context.finish && t > 134.08 && t < 134.67
  action.ink.visible = memory
  if (context.finish && t >= 134.69) {
    action.barrage.root.visible = true
    action.barrage.update({
      time: t,
      strike: 300,
      cable: Boolean(camera.userData.graffinoV5 && t > 135.42),
    })
    cameraView(camera, { at: [2.83, 1.78, 4.42], look: [0.84, 0.83, 0.25], fov: 43 })
  } else if (memory) {
    action.ink.position.set(0, 0.03, -0.34)
    action.ink.scale.set(2.4, 1, 3.3)
    cameraView(camera, { at: [0, 5.2, 1.28], look: [0.03, 0.03, -1.05], fov: 41 })
  } else {
    cameraView(camera, {
      at: [6.9 - reach * 3.55, 2.8 - reach * 1.21, 6.4 - reach * 3.3],
      look: [lerp(2.9, 0.74, landing), lerp(2.2, 1.15, landing), 0.56],
      fov: 40,
    })
  }
}

export const fight = [
  { i: 1, t: 169.6, x: -1.85, lane: 0.42, bend: 0.28 },
  { i: 2, t: 175.8, x: 0.38, lane: 0.42, bend: 0.24 },
  { i: 3, t: 179.56, x: -1.23, lane: -0.2, bend: 0.73 },
  { i: 4, t: 182.1, x: 0.92, lane: 0.44, bend: 0.27 },
  { i: 5, t: 185.4, x: 1.24, lane: 0.62, bend: 0.52 },
  { i: 0, t: 188.58, x: -0.58, lane: 0.56, bend: 0.4 },
  { i: 6, t: 190.13, x: 0.46, lane: 0.98, bend: 0.18 },
]

export function prepareGraffinoAction(camera: T.PerspectiveCamera, defend = false, finish = false) {
  const scene = new T.Scene()
  scene.background = new T.Color(0xe9b89d)
  scene.fog = new T.Fog(0xe9b89d, 15, 41)
  scene.add(new T.HemisphereLight(0xffeacb, 0x927491, 2.2))
  const key = new T.DirectionalLight(0xffdcaf, 2.2)
  key.position.set(canyonX - 3, 6, 4)
  scene.add(key)
  const action = buildAction(scene)
  const context = { action, camera, defend, finish }
  function update(t: number) {
    for (const pair of action.pairs) pair.armor.root.visible = pair.civil.root.visible = false
    for (const minion of action.minions) minion.visible = false
    for (const fleck of action.flecks) fleck.visible = false
    action.fx.root.visible =
      action.ink.visible =
      action.paper.visible =
      action.bin.visible =
      action.shell.visible =
        false
    action.monster.root.visible = t < 137
    action.burst(t - 163.95)
    action.barrage.root.visible = false
    if (finish) coverFragments(action, t)
    else if (defend) {
      action.cover.scale.setScalar(1 - 0.8 * ease(t, 164.1, 164.65))
      action.cover.visible = t < 164.65
    }
    const i = starts.findIndex((start) => t >= start && t < start + 2.5)
    if (t < 137) drawReturn(context, t)
    else if (i !== -1) drawTransform(context, t, i)
    else if (t < 157) enemyInsert(context, t)
    else if (t < 166) drawLineup(context, t)
    else if (t < 192) drawMelee(context, t)
    else drawCoda(context, t)
  }
  return { scene, update }
}
