import * as T from 'three'
import { settleOn } from '../../../succession-opening/onirique/contact'
import { box, group, oval, torus } from '../models/geometry'
import { cleaners, makeCleaner } from '../models/heroes'
import { makeMangaGrafino, makeMinions } from '../models/manga-villains'
import { canyonX, makeCliffSet } from './cleaners-cliff-set'
import { barrageCamera, makeBarrage } from './graffino-v4-barrage'
import { cleanerTool } from './tour-manga-fusion'
import { part, preserveRig } from './tour-pose'

const { smoothstep: ease, lerp } = T.MathUtils
const colors = ['pink', 'green', 'blue', 'yellow', 'purple', 'orange', 'red'] as const
const starts = [137, 139.5, 142, 145.75, 148.25, 150.75, 153.25]
const mark = (id: string) => cleaners.find((item) => item.id === id)!
type Point = T.Vector3Tuple

const blocking = [
  { x: -.98, z: 1.10, yaw: -.38, lift: -.87, sweep: -.68, angle: .13, height: 1.58 },
  { x: -3.1, z: -.04, yaw: -.23, lift: -1.51, sweep: -.15, angle: -.35, height: .45 },
  { x: 2.24, z: .48, yaw: -.92, lift: -.71, sweep: .25, angle: .72, height: 1.10 },
  { x: -2.05, z: .58, yaw: -.30, lift: -.43, sweep: .70, angle: -.32, height: 2.9 },
  { x: 3.27, z: -.12, yaw: .35, lift: -1.05, sweep: .65, angle: .40, height: 1.70 },
  { x: 1.20, z: 1.08, yaw: -.55, lift: -.76, sweep: -.77, angle: -.58, height: .85 },
  { x: 0, z: 1.39, yaw: .16, lift: -1.34, sweep: .12, angle: -.17, height: 1.44 },
]

function rig(parent: T.Group, id: string, armor: boolean) {
  const { root } = makeCleaner(mark(id), armor)
  parent.add(root)
  const tool = cleanerTool(root, id)
  const limbs = (name: string) => ['left', 'right'].map((side) => part(root, name + '-' + side)!)
  const head = part(root, 'head')!
  const feet = limbs('foot')
  const core = { arm: limbs('shoulder'), elbow: limbs('elbow'), hip: limbs('hip'), knee: limbs('knee') }
  return { root, tool, head, feet, ...core, reset: preserveRig(root) }
}

type Rig = ReturnType<typeof rig>
type Move = { x: number; z: number; turn: number; phase: number; power: number; bend: number; stride?: number; height?: number }

function pose(actor: Rig, style: typeof blocking[number], move: Move) {
  actor.reset()
  const step = (move.stride ?? 0) * Math.sin(move.phase * 13)
  actor.root.position.set(move.x, 0, move.z)
  actor.root.rotation.y = move.turn
  actor.head.rotation.y += .10 * Math.sin(move.phase * 2.4) + .17 * style.sweep * move.power
  actor.head.rotation.x += .15 * move.bend
  actor.arm[0].rotation.x += -.23 + style.lift * move.power - step * .47
  actor.arm[1].rotation.x += -.27 - .70 * move.power + step * .47
  actor.arm[0].rotation.z += -.15 - style.sweep * move.power
  actor.arm[1].rotation.z += .14 + style.sweep * .73 * move.power
  actor.elbow[0].rotation.x -= .23 + move.power * .74
  actor.elbow[1].rotation.x -= .31 + move.power * .53
  actor.hip[0].rotation.x += step * .65 - move.bend * .3
  actor.hip[1].rotation.x -= step * .65 + move.bend * .3
  actor.knee[0].rotation.x += Math.max(step, 0) * .68 + move.bend * .58
  actor.knee[1].rotation.x += Math.max(-step, 0) * .68 + move.bend * .58
  actor.tool.rotation.set(.05, 0, style.sweep * (.33 + move.power * .6))
  settleOn(actor.root, actor.feet)
  actor.root.position.y += move.height ?? 0
}

function cameraView(camera: T.PerspectiveCamera, view: { at: Point; look: Point; fov: number }) {
  camera.up.set(0, 1, 0)
  camera.position.set(canyonX + view.at[0], view.at[1], view.at[2])
  camera.lookAt(canyonX + view.look[0], view.look[1], view.look[2])
  camera.fov = view.fov
  camera.updateProjectionMatrix()
}

function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const context = canvas.getContext('2d')!
  const fog = context.createRadialGradient(48, 48, 0, 48, 48, 47)
  fog.addColorStop(0, 'rgba(255,255,255,.92)')
  fog.addColorStop(.4, 'rgba(255,255,255,.58)')
  fog.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = fog
  context.fillRect(0, 0, 96, 96)
  return new T.CanvasTexture(canvas)
}

function impact(parent: T.Group, map: T.Texture) {
  const root = group('explosion arrière', parent, [.12, 1.22, -2.95])
  const light = new T.PointLight(0xffa44a, 0, 18)
  root.add(light)
  const puffs = Array.from({ length: 52 }, (_, i) => {
    const color = i < 25 ? [0xfff0a3, 0xff9a32, 0xfb5418][i % 3] : 0x896358
    const puff = new T.Sprite(new T.SpriteMaterial({ color, map, transparent: true, depthWrite: false }))
    root.add(puff)
    return puff
  })
  const core = new T.Sprite(new T.SpriteMaterial({
    map, color: 0xffa245, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  }))
  core.position.y = .87
  root.add(core)
  const sparks = new T.InstancedMesh(new T.SphereGeometry(.055, 5, 3), new T.MeshBasicMaterial({ color: 0xffb051 }), 110)
  sparks.frustumCulled = false
  root.add(sparks)
  const debris = new T.Object3D()
  return (age: number) => {
    root.visible = age >= 0 && age < 4.5
    if (!root.visible) return
    light.intensity = 265 * Math.exp(-age * 6.4)
    core.scale.set(3.2 + age * 5.2, 1.8 + age * 3.9, 1)
    core.material.opacity = .94 * Math.exp(-age * 3.5)
    puffs.forEach((puff, i) => {
      const spark = i < 25
      const delay = (i % 7) * .023 + (spark ? 0 : .12)
      const life = Math.max(0, age - delay)
      const dir = Math.sin(i * 5.217)
      puff.position.set(dir * (.56 + life * (spark ? 4.3 : 3.4)),
        .26 + (i % 7) * .31 + life * (3.4 + (i % 5) * .67) - life ** 2 * .31,
        -.1 - (i % 6) * .20 + life * Math.cos(i * 6.4) * .53)
      puff.scale.setScalar(.68 + (i % 5) * .25 + life * (spark ? 1.92 : 2.48))
      puff.material.opacity = age < delay ? 0 : (spark ? .92 : .66) * Math.exp(-life * (spark ? 1.95 : .53))
    })
    for (let i = 0; i < sparks.count; i++) {
      const launch = Math.min(1.8, age)
      debris.position.set(Math.sin(i * 8.67) * launch * (3 + i % 6),
        Math.max(0, .35 + launch * (4 + i % 5) - 3.65 * launch ** 2),
        Math.cos(i * 2.33) * launch * 3.6)
      debris.scale.set(.6, 2.7, .65).multiplyScalar(Math.max(0, 1 - age / (1.1 + (i % 6) * .1)))
      debris.rotation.z = Math.sin(i * 8.67) * .73
      debris.updateMatrix()
      sparks.setMatrixAt(i, debris.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
  }
}

function suitEffects(parent: T.Group) {
  const root = group('couronnes de transformation', parent)
  const rings = [0, 1, 2].map((i) => torus(root, 'ruban', .62 + .10 * i, .018 + .005 * i, [0, 0, 0], 0xffffe0, .22, 1.1))
  const light = new T.PointLight(0xffffff, 0, 4)
  root.add(light)
  const mote = new T.InstancedMesh(new T.IcosahedronGeometry(.025, 0), new T.MeshBasicMaterial({ color: 0xfff0cc }), 55)
  root.add(mote)
  mote.frustumCulled = false
  const matrix = new T.Object3D()
  function update(cue: { index: number; p: number; x: number; z: number; flash: number }) {
    const { index, p, x, z, flash } = cue
    const color = mark(colors[index]).light
    const spread = ease(p, .13, .33) * (1 - ease(p, .77, 1))
    root.visible = spread > .01
    if (!root.visible) return
    root.position.set(x, .12, z)
    light.position.set(.03, 1.15, .55)
    light.color.setHex(color)
    light.intensity = 3 * spread + 10 * flash
    rings.forEach((ring, i) => {
      const height = ease(p, .18 + .04 * i, .85 + .035 * i)
      ring.position.set(.20 * Math.sin(p * 7 + index), .15 + 1.50 * height, .03)
      const tilt = [1.32, .21, 1.55, .91, .54, 1.11, 1.40][index]
      const spin = [1.1, .14, 3.6, 8.6, .9, -4.1, .43][index]
      const width = [.94, .72, 1, .79, 1.19, 1.4, .94][index]
      const scale = (.38 + .61 * spread) * (1 + flash * .4)
      ring.rotation.set(tilt + .24 * Math.sin(p * 9 + i + index), i * spin * .17, p * spin)
      ring.scale.set(width * scale, scale / width, scale)
      ring.visible = index !== 1 || i !== 2
      const material = ring.material as T.MeshStandardMaterial
      material.color.setHex(color)
      material.emissive.setHex(color)
    })
    for (let i = 0; i < mote.count; i++) {
      const theta = i * 2.399 + p * (index % 2 ? -7 : 6)
      const r = (.44 + .44 * (i % 11) / 11) * (1.07 + flash)
      matrix.position.set(Math.cos(theta) * r, .16 + 1.56 * ease(p, .19, .87) + .28 * Math.sin(i * 1.83), Math.sin(theta) * r)
      matrix.scale.setScalar(spread * (.4 + (i % 7) * .19))
      matrix.updateMatrix()
      mote.setMatrixAt(i, matrix.matrix)
    }
    mote.instanceMatrix.needsUpdate = true
  }
  return { root, update }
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
  monster.root.position.set(.1, 7.24, -7.52)
  monster.root.rotation.y = .26
  const ramp = box(set, 'passerelle de service', [1.35, .19, 10.9], [4.1, 3.35, -3.25], 0x695a63)
  ramp.rotation.x = .635
  for (const x of [3.39, 4.81]) {
    const railing = box(set, 'garde-corps', [.055, .061, 10.9], [x, 3.73, -3.25], 0xb9a596)
    railing.rotation.x = .635
  }
  const cover = oval(set, 'roc de couverture', [1.43, .47, .55], [-4.3, .11, -.96], 0x956a62)
  cover.rotation.set(.23, .42, -.14)
  const ink = group('coulée de la vanne', set, [0, .023, .2])
  const inkDrops = Array.from({ length: 19 }, (_, i) => {
    const z = i * .12 - 1.12
    const width = .20 + .29 * Math.sin(i * 1.93) ** 2 + .18 * (z + 1.12)
    return oval(ink, 'nappe d’encre', [width, .018, .31], [Math.sin(i * .49) * .32, .013 + i * .0007, z], 0x58317a, .32)
  })
  const flecks = Array.from({ length: 17 }, (_, i) => box(set, 'débris de la coulée', [.09, .029, .15],
    [0, 0, 0], [0xe1b383, 0xa06068, 0x778985][i % 3]))
  const paper = box(set, 'papier froissé', [.20, .026, .18], [.18, .07, 2.2], 0xffe4ae)
  const bin = group('bac de récupération', set, [.97, 0, 2.38])
  box(bin, 'bac', [.52, .66, .52], [0, .34, 0], 0x44796c)
  box(bin, 'couvercle', [.62, .081, .61], [0, .69, 0], 0x579f87)
  box(bin, 'fente', [.36, .025, .24], [0, .736, .02], 0x224b47)
  const shell = oval(set, 'projectile de peinture', [.13, .10, .23], [0, 0, 0], 0xf1a458, .22)
  const barrage = makeBarrage(set)
  barrage.root.visible = false
  const debris = Array.from({ length: 10 }, (_, i) =>
    oval(set, 'éclat de couverture', [.22, .17, .15], [-4.3, .11, -.96], i % 2 ? 0x80625b : 0x98776a))
  debris.forEach((stone) => { stone.visible = false })
  return { pairs, minions, fx, burst, monster, ink, inkDrops, flecks, paper, bin, shell, cover, barrage, debris }
}

type Action = ReturnType<typeof buildAction>
type Context = { camera: T.PerspectiveCamera; action: Action; defend: boolean; finish: boolean }

function drawTransform(context: Context, t: number, index: number) {
  const { action, camera } = context
  const style = blocking[index]
  if (context.defend) drawRelays(action, t, index)
  const p = (t - starts[index]) / 2.5
  const locked = p >= .69
  const shove = context.finish ? ease(p, .68, .99) : 0
  const power = ease(p, .04, .33) * (1 - .30 * ease(p, .77, 1))
  const body = locked ? action.pairs[index].armor : action.pairs[index].civil
  body.root.visible = true
  body.tool.visible = p >= .24 && index !== 3
  pose(body, style, { x: style.x + shove * .13, z: style.z - shove * .61, turn: style.yaw + style.sweep * Math.sin(Math.PI * p) * .43,
    phase: t, power, bend: index === 3 || index === 5 ? .58 * Math.sin(Math.PI * p) : .22 * power,
    height: index === 3 ? .13 * Math.sin(Math.PI * p) : 0 })
  const profile = context.finish ? [.52, -.24, .93, -.46, .10, -.91, .29][index] : style.angle
  const angle = lerp(profile, style.angle * .27, ease(p, .22, .95))
  const openingHeight = context.finish ? [1.32, .19, 1.03, .32, 1.46, .36, 1.44][index] : style.height
  if (context.finish) relayContact(context, { index, p, shove })
  action.fx.update({ index, p, x: style.x, z: style.z, flash: Math.exp(-(((p - .69) / .064) ** 2)) })
  cameraView(camera, {
    at: [style.x + Math.sin(angle) * 3.6, lerp(openingHeight, context.finish && index === 1 ? 1.09 : 1.40, p), style.z + Math.cos(angle) * lerp(4, 2.94, p)],
    look: [style.x, (context.finish && (index === 1 || index === 3 || index === 5) ? lerp(.45, 1.03, ease(p, .12, .53)) : .96)
      + .20 * ease(p, .66, .93), style.z - .40 * shove],
    fov: context.finish ? lerp(index === 2 ? 28 : 35, 44, ease(p, .35, .89)) : 34,
  })
}


function relayContact(context: Context, cue: { index: number; p: number; shove: number }) {
  const { action } = context
  const { index, p, shove } = cue
  const style = blocking[index]
  const enemy = action.minions[index]
  const crash = ease(p, .71, .86)
  enemy.visible = p > .33
  enemy.position.set(style.x + .50 + .62 * crash, .13 + .28 * Math.sin(crash * Math.PI),
    style.z - lerp(1.94, .80, ease(p, .36, .72)) - .88 * crash)
  enemy.rotation.set(.24 + crash * .92, .4, .11 + .66 * crash)
  if (index === 0 || index === 3 || index === 5) {
    for (const [i, fleck] of action.flecks.entries()) {
      fleck.visible = shove > .04
      fleck.position.set(style.x + .19 + Math.sin(i * 3.2) * shove * .57,
        .12 + .44 * Math.sin(shove * Math.PI) + i * .023, style.z - .22 - shove * (1.2 + i * .022))
    }
  }
}

function coverFragments(action: Action, t: number) {
  const age = t - 163.96
  const flight = ease(age, 0, .60)
  action.cover.visible = age < .31
  action.cover.scale.set(1.43 * (1 - .28 * flight), .47 * (1 - .46 * flight), .55)
  for (const [i, stone] of action.debris.entries()) {
    const n = Math.min(1.53, Math.max(0, age - i * .007))
    stone.visible = age >= 0
    stone.position.set(-4.3 + Math.sin(i * 6.05) * n * 1.24, Math.max(.105, .13 + n * (2.1 + (i % 5) * .27) - 2.4 * n * n),
      -.96 + Math.cos(i * 3.2) * n * 1.73)
    stone.rotation.set(.5 + n * (2 + i * .13), n * i, .23 + n * 1.5)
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
    pose(actor, style, { x: style.x - .37 * ward, z: style.z - .78 - .61 * ward,
      turn: backup ? Math.PI - .28 : -.26, phase: t, power: .18 + .52 * ward, bend: .21 })
  }
  for (const [i, minion] of action.minions.entries()) {
    const rush = ease(t, 137.1 + i * .12, 157)
    minion.visible = true
    minion.position.set((i - 4.5) * .96, .14 + 1.25 * (1 - rush) + .11 * Math.abs(Math.sin(t * 11 + i)),
      lerp(-4.4, -.94 - (i % 3) * .48, rush))
    minion.rotation.set(.26, .12 * Math.sin(i * 6), .20 * Math.sin(t * 11 + i))
  }
}

function drawLineup(context: Context, t: number) {
  const { action, camera } = context
  const names = ease(t, 157, 162)
  const settle = 1 - ease(t, 163.62, 163.82)
  for (const [i, pair] of action.pairs.entries()) {
    const style = blocking[i]
    const armor = pair.armor
    const call = 1 - ease(Math.abs(t - (157.18 + .52 * i)), .12, .48)
    armor.root.visible = true
    armor.tool.visible = true
    pose(armor, style, { x: style.x, z: lerp(style.z, 1.64 - Math.abs(style.x) * .53, names), turn: style.yaw * .45, phase: t,
      power: .46 + .25 * names + .28 * call, bend: .04 + .15 * settle, height: .04 * call })
  }
  const move = ease(t, 157, 161.98)
  if (context.finish && !camera.userData.graffinoV5 && t < 160.65) {
    const i = Math.max(0, Math.min(6, Math.floor((t - 157) / .52)))
    const style = blocking[i]
    cameraView(camera, { at: [style.x + .74, 1.33, 5.26], look: [style.x, 1.14, style.z], fov: 37 })
  } else if (t < 162) {
    cameraView(camera, { at: [lerp(-4.75, 4.5, move), 1.06, 6.7], look: [lerp(-1.88, 1.68, move), 1.10, .48], fov: 37 })
  } else {
    cameraView(camera, { at: [0, lerp(.69, .79, ease(t, 162, 166)), 8.1], look: [0, 1.16, .5], fov: 41 })
  }
  action.shell.visible = t >= (context.finish ? 163.51 : 163.70) && t < 163.95
  const projectile = ease(t, context.finish ? 163.51 : 163.70, 163.95)
  action.shell.position.set(lerp(-3.2, .12, projectile), lerp(3.42, 1.08, projectile), lerp(3.7, -3.15, projectile))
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
  pose(pink, blocking[0], { x: lerp(4.05, 1.11, landing), z: lerp(lerp(-4.89, .78, slide), 1.45, landing),
    turn: lerp(-.5, .82, reach), phase: t, stride: 1 - landing, power: .21 + .45 * reach,
    bend: .66 * Math.sin(Math.PI * landing), height: lerp(4.62, .39, slide) * (1 - landing) })
  pose(purple, blocking[4], { x: .30, z: 1.34, turn: .94, phase: t, power: .45 * reach, bend: .11 })
  const memory = !context.finish && t > 134.08 && t < 134.67
  action.ink.visible = memory
  if (context.finish && t >= 134.69) {
    action.barrage.root.visible = true
    action.barrage.update({ time: t, strike: 300, cable: Boolean(camera.userData.graffinoV5 && t > 135.42) })
    cameraView(camera, { at: [2.83, 1.78, 4.42], look: [.84, .83, .25], fov: 43 })
  } else if (memory) {
    action.ink.position.set(0, .03, -.34)
    action.ink.scale.set(2.4, 1, 3.3)
    cameraView(camera, { at: [0, 5.2, 1.28], look: [.03, .03, -1.05], fov: 41 })
  } else {
    cameraView(camera, { at: [6.9 - reach * 3.55, 2.8 - reach * 1.21, 6.4 - reach * 3.3],
      look: [lerp(2.9, .74, landing), lerp(2.2, 1.15, landing), .56], fov: 40 })
  }
}

function enemyInsert(context: Context, t: number) {
  const { action, camera } = context
  const early = t < 146
  action.monster.root.visible = false
  for (const [i, actor] of action.minions.entries()) {
    const p = ease(t, early ? 142 : 153.7, early ? 146 : 158)
    actor.position.set((i - 4.5) * .84, lerp(6.4, (early ? 4.5 : .12), p) + Math.abs(Math.sin(t * 11 + i)) * .2,
      lerp(-7.12, early ? -5.76 : -2.52, p) + (i % 3) * .25)
    actor.rotation.set(.27, 0, .13 * Math.sin(t * 14 + i))
    actor.visible = true
  }
  cameraView(camera, { at: early ? [-3.6, 1.75, 4.4] : [5.64, .75, .1],
    look: early ? [.5, 5.31, -6.07] : [1.75, .96, -2.62], fov: early ? 37 : 45 })
}

const fight = [
  { i: 1, t: 169.6, x: -1.85, lane: .42, bend: .28 },
  { i: 2, t: 175.8, x: .38, lane: .42, bend: .24 },
  { i: 3, t: 179.56, x: -1.23, lane: -.20, bend: .73 },
  { i: 4, t: 182.10, x: .92, lane: .44, bend: .27 },
  { i: 5, t: 185.4, x: 1.24, lane: .62, bend: .52 },
  { i: 0, t: 188.58, x: -.58, lane: .56, bend: .40 },
  { i: 6, t: 190.13, x: .46, lane: .98, bend: .18 },
]

function drawMelee(context: Context, t: number) {
  const { action, camera } = context
  const beat = [...fight].reverse().find((cue) => t >= cue.t - 1.35) ?? fight[0]
  const entry = ease(t, beat.t - 1.3, beat.t)
  const hit = ease(t, beat.t, beat.t + .24) * (1 - ease(t, beat.t + .6, beat.t + 1.5))
  const turn = lerp(-1.1, .94, ease(t, 167.6, 190))
  for (const [i, pair] of action.pairs.entries()) {
    const style = blocking[i]
    const active = beat.i === i
    pair.armor.root.visible = true
    pair.armor.tool.visible = true
    pose(pair.armor, style, { x: active ? lerp(style.x, beat.x, entry) : style.x,
      z: active ? lerp(style.z, beat.lane, entry) : style.z + .45,
      turn: active ? (indexDirection(i) + Math.PI * .74 * hit) : -.34 + .17 * i,
      phase: t, power: active ? .24 + .76 * entry : .26, bend: active ? beat.bend * entry : .09,
      stride: active ? 1 - ease(t, beat.t - .6, beat.t + .1) : .08 })
    if (i === 2 && active && hit < .1) pair.armor.tool.rotation.x = (t - 173.15) * 12
  }
  action.ink.visible = true
  action.ink.position.set(hit * beat.x, .03, lerp(-.62, .92, ease(t, 168, 187)) - hit * .91)
  action.ink.scale.set(1 + .42 * hit, 1, 1 + .89 * hit)
  for (const drop of action.inkDrops) {
    drop.material.color.setHex(t >= 179.90 && t <= 181.80 ? 0xbe8a5c : 0x58317a)
  }
  for (const [i, fleck] of action.flecks.entries()) {
    const drift = ((t - 166 + i * .31) * .4) % 1
    fleck.visible = true
    fleck.position.set(.13 * (i % 5 - 2) + hit * Math.sin(i * 4.1),
      .04 + hit * Math.sin(drift * Math.PI) * (.2 + i * .042), lerp(-2.2, 1.53, drift) - hit * .7)
    fleck.rotation.set(hit * i * .53, t * 1.1 + i * .9, hit * .6)
  }
  for (const [i, actor] of action.minions.entries()) {
    const stagger = hit * (i % 3 === 0 ? 1 : .24)
    actor.visible = true
    actor.position.set((i - 4.5) * .86 + stagger * (i < 5 ? -1.5 : 1.5),
      .10 + .14 * Math.abs(Math.sin(t * 12 + i)) + stagger,
      -1.54 - (i % 4) * .57 + .57 * Math.sin(t * 3 + i) - 1.26 * stagger)
    actor.rotation.set(.31 + stagger, .14 * Math.sin(i * 6), stagger * (i < 5 ? .64 : -.64))
  }
  if (context.finish) {
    action.barrage.root.visible = true
    action.barrage.update({ time: t, strike: 300, push: hit, cable: t >= 174 })
    const shot = t < 168.35 ? 0 : t < 173.7 ? 1 : t < 178.6 ? 2 : t < 185.1 ? 3 : 4
    barrageCamera(camera, { time: t, hit, beat: shot })
    return
  }
  const radius = t < 168.35 ? 9.5 : 6.9
  cameraView(camera, { at: [Math.sin(turn) * radius, t < 168.35 ? 2.19 : 1.29 + .48 * hit, Math.cos(turn) * radius],
    look: [beat.x * .27, 1.02, .04], fov: t < 168.35 ? 49 : 42 })
}

function indexDirection(index: number) {
  return index % 2 ? -.43 : .71
}

function drawCoda(context: Context, t: number) {
  const { action, camera } = context
  const flight = ease(t, 216.05, 217.36)
  const close = t < 217.55
  action.paper.visible = action.bin.visible = close
  action.paper.position.set(lerp(.18, .97, flight),
    .08 + 1.06 * Math.sin(Math.PI * flight) + .67 * flight, lerp(2.2, 2.40, flight))
  action.paper.rotation.set(.3 + t * 5.3, t * 3, .56)
  action.paper.visible = close && flight < .99
  for (const [i, pair] of action.pairs.entries()) {
    const style = blocking[i]
    pair.armor.root.visible = !close || i === 0 || i === 5
    const tap = i === 0 ? ease(t, 215.7, 216.55) * (1 - ease(t, 216.57, 217.14)) : .18
    pair.armor.tool.visible = false
    const x = close && i === 0 ? -.38 : style.x
    pose(pair.armor, style, { x, z: style.z + .48, turn: close ? .58 : style.yaw * .3, phase: t, power: tap, bend: .16 })
  }
  cameraView(camera, close ? { at: [2.83, 1.10, 4.44], look: [.49, .85, 1.82], fov: 41 }
    : { at: [lerp(.27, -.30, ease(t, 217.55, 220)), 1.22, 7.7], look: [0, 1.20, .60], fov: 41 })
}

export function prepareGraffinoAction(camera: T.PerspectiveCamera, defend = false, finish = false) {
  const scene = new T.Scene()
  scene.background = new T.Color(0xe9b89d)
  scene.fog = new T.Fog(0xe9b89d, 15, 41)
  scene.add(new T.HemisphereLight(0xffeacb, 0x927491, 2.20))
  const key = new T.DirectionalLight(0xffdcaf, 2.2)
  key.position.set(canyonX - 3, 6, 4)
  scene.add(key)
  const action = buildAction(scene)
  const context = { action, camera, defend, finish }
  function update(t: number) {
    for (const pair of action.pairs) pair.armor.root.visible = pair.civil.root.visible = false
    for (const minion of action.minions) minion.visible = false
    for (const fleck of action.flecks) fleck.visible = false
    action.fx.root.visible = action.ink.visible = action.paper.visible = action.bin.visible = action.shell.visible = false
    action.monster.root.visible = t < 137
    action.burst(t - 163.95)
    action.barrage.root.visible = false
    if (finish) coverFragments(action, t)
    else if (defend) {
      action.cover.scale.setScalar(1 - .8 * ease(t, 164.10, 164.65))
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
