import * as THREE from 'three'
import { materialForm, type CardCue } from '../cards/effects/stage'
import type { MaterialMotion, MaterialPresentation } from '../cards/effects/materialPresentation'
import type { Point } from '../geography'
import { cardBook, figure, makeCardModel } from './cardModels'
import { disposeMeshes } from './disposeMeshes'
import { cardGold } from './cardMesh'
import { cuboid, faceted, iron, ivory, loop, oval, rod } from './materialGeometry'
import { wings } from './materialCreatures'
import { gestureFor } from './materialGestures'
import { inscription as drawInscription } from './cardStations'

type Frame = {
  now: number
  actor: THREE.Vector3
  camera: THREE.Camera
  sector?: string
  project: (point: Point) => THREE.Vector3
}
type Sequence = (p: number, frame: Frame) => void
type Shot = { root: THREE.Group; cue: CardCue; event: MaterialPresentation; id: string }
type Build = (shot: Shot) => Sequence

const durations: Partial<Record<MaterialMotion, number>> = {
  egg: 3000, machine: 2400,
}

function model(shot: Shot, form = materialForm(shot.id)) {
  const prop = {
    key: -1, id: shot.id, form, name: shot.event.subject || shot.id, size: 1,
    point: shot.cue.from.point, broken: shot.event.broken,
  }
  const mesh = makeCardModel(prop)
  shot.root.add(mesh)
  return mesh
}

function turnToCamera(root: THREE.Object3D, { camera }: Frame) {
  root.rotation.y = Math.atan2(camera.position.x - root.position.x, camera.position.z - root.position.z)
}

function droplets(root: THREE.Object3D, color: number, count = 18) {
  return Array.from({ length: count }, () => faceted(root, { at: [0, 0, 0], size: 0.057, color: color }))
}
function shower(pieces: THREE.Object3D[], p: number, height: number) {
  for (const [index, piece] of pieces.entries()) {
    const elapsed = (p * 1.8 + index * 0.119) % 1
    const a = index * 2.399963
    const r = 0.1 + (index % 7) * 0.052
    piece.position.set(Math.cos(a) * r * elapsed, 0.09 + height * (1 - elapsed ** 2), Math.sin(a) * r * elapsed)
    piece.scale.setScalar(Math.sin(elapsed * Math.PI))
  }
}

const outputs: Record<string, [number, 'grain' | 'bowl' | 'fish' | 'document']> = {
  gold: [cardGold, 'grain'], silver: [iron, 'grain'], pearl: [ivory, 'grain'],
  fruit: [0xd09a47, 'bowl'], fish: [0x77c8d6, 'fish'], water: [0x72cade, 'bowl'],
  food: [0xd6ac60, 'bowl'], meals: [0xc6ad76, 'document'], photos: [ivory, 'document'],
  letters: [ivory, 'document'], fuel: [0x8db58e, 'bowl'], earth: [0xa28265, 'grain'],
  blocks: [0xaa7665, 'grain'],
}

function yieldModel(root: THREE.Object3D, output: [string, number]) {
  const [color, shape] = outputs[output[0]] ?? [cardGold, 'grain']
  const result = new THREE.Group()
  root.add(result)
  if (shape === 'document') {
    cuboid(result, { at: [0, 0.12, 0], size: [0.47, 0.35, 0.03], color: color })
    cuboid(result, { at: [0, 0.12, 0.025], size: [0.34, 0.245, 0.017], color: 0x879a91 })
  } else if (shape === 'fish') {
    oval(result, { at: [0, 0.19, 0], size: [0.26, 0.13, 0.08], color: color })
    faceted(result, { at: [0.24, 0.18, 0], size: 0.12, color: color }).scale.z = 0.38
  } else if (shape === 'bowl') {
    oval(result, { at: [0, 0.09, 0], size: [0.26, 0.12, 0.26], color: ivory })
    oval(result, { at: [0, 0.15, 0], size: [0.235, 0.066, 0.235], color: color })
  } else {
    for (let n = 0; n < Math.min(7, output[1]); n++) {
      const grain = faceted(result, { at: [Math.cos(n * 2.4) * n * 0.04, 0.1, Math.sin(n * 2.4) * n * 0.035], size: 0.09, color: color })
      grain.rotation.z = n * 0.77
    }
  }
  return result
}

const liquid: Build = ({ root, id, event }) => {
  const color = id === '006' ? 0xb57868 : id === '14170' ? 0x8eb58c : 0x7ad4ee
  const pouring = droplets(root, color)
  const surface = loop(root, { at: [0, 0.095, 0], radius: 0.35, color: color })
  surface.rotation.x = -Math.PI / 2
  const output = event.output && yieldModel(root, event.output)
  return (p) => {
    shower(pouring, p, id === '003' ? 0.92 : 0.72)
    surface.scale.setScalar(0.7 + p * 1.7)
    if (output) output.position.set(0.46, 0.18 * Math.sin(Math.PI * p), 0.2)
  }
}

const harvest: Build = (shot) => {
  const { root, id, event } = shot
  const output = event.output ?? (event.phase === 'finish' && id === '052' ? ['pearl', 12] : undefined)
  if (!output) return growth(shot)
  const color = outputs[output[0]][0]
  const source = new THREE.Group()
  root.add(source)
  const grains = droplets(source, color, id === '052' ? 7 : 28)
  const container = yieldModel(root, output)
  container.position.x = id === '046' ? 0.86 : 0.35
  if (id === '046') source.position.set(0.86, 0.24, 0.35)
  return (p) => {
    shower(grains, p, id === '052' ? 0.4 : 1.14)
    container.position.y = Math.max(0, p - 0.38) * 0.65
    container.scale.setScalar(Math.min(1, p * 2.8))
  }
}

const egg: Build = ({ root, id, event, cue }) => {
  const colors = [0xe6b77a, 0xacbdd2, 0xcab191, 0x7ab9a8, 0x80a5c4, 0xb9a7cd, 0xbe8379, 0xe7abc1, 0xa6b486]
  const hue = colors[Number(id) - 37]
  const pieces = [-1, 1].map((side) => oval(root, { at: [side * 0.085, 0.59, 0], size: [0.19, 0.39, 0.27], color: hue }))
  const glow = loop(root, { at: [0, 0.33, 0], radius: 0.375, color: hue })
  glow.rotation.x = -Math.PI / 2
  return (p) => {
    if (event.phase !== 'finish') {
      glow.scale.setScalar(0.7 + 0.34 * Math.sin(p * 14))
      for (const shell of pieces) shell.rotation.z = Math.sin(p * 19) * 0.12
      return
    }
    const split = THREE.MathUtils.smoothstep(p, 0.18, 0.6)
    for (const [index, shell] of pieces.entries()) {
      const side = index * 2 - 1
      shell.position.x = side * (0.085 + split * 0.39)
      shell.position.y = 0.59 + Math.sin(split * Math.PI) * 0.41 - split * 0.39
      shell.rotation.z = side * -split * 1.25
    }
    glow.scale.setScalar(1 + split)
    glow.position.y = 0.4 + split * 0.8
    root.name = `Éclosion ${cue.id}`
  }
}

const growth: Build = (shot) => {
  const seeds = droplets(shot.root, shot.id === '007' ? iron : 0x94bb76, 11)
  const output = shot.event.output && yieldModel(shot.root, shot.event.output)
  return (p) => {
    for (const [index, seed] of seeds.entries()) {
      const a = index * 2.399963
      const scale = 0.26 + index * 0.05
      seed.position.set(Math.cos(a) * scale, p * (0.48 + scale) + 0.12, Math.sin(a) * scale)
      seed.scale.setScalar(Math.sin(p * Math.PI))
      seed.rotation.z = a + p
    }
    if (output) output.position.y = p * 0.66
  }
}

function readingBoard(shot: Shot) {
  const { root, id, event, cue } = shot
  const onScreen = ['024', '058', '056', '090', '12354'].includes(id)
  const board = new THREE.Group()
  board.position.set(0, 1.14, 0.18)
  root.add(board)
  if (onScreen) {
    cuboid(board, { at: [0, 0, 0], size: [1.32, 0.94, 0.08], color: 0x33474a })
    cuboid(board, { at: [0, 0, 0.055], size: [1.19, 0.81, 0.02], color: 0x6a938e })
  } else cardBook(board, false)
  if (onScreen && event.result)
    drawInscription(board, { key: -1, form: 'result', name: id, size: 1,
      point: cue.from.point, inscription: event.result })
  const inscription = board.getObjectByName('inscription')
  if (inscription) {
    board.add(inscription)
    inscription.position.set(0, 0, 0.095)
    inscription.scale.set(0.71, 0.88, 1)
  }
  return board
}

const apparatus: Build = (shot) => {
  if (shot.id === '011' || shot.id === '020' || shot.id === '12458') return instrument(shot)
  if (shot.id === '060') return dispatch(shot)
  const { root, event } = shot
  const board = readingBoard(shot)
  const line = cuboid(board, { at: [0, 0.3, 0.109], size: [1.06, 0.029, 0.016], color: 0x5da59a })
  const output = event.output && yieldModel(root, event.output)
  return (p, frame) => {
    turnToCamera(root, frame)
    line.position.y = 0.32 - 0.64 * (p * 1.8 % 1)
    board.scale.setScalar(Math.min(1, p * 6))
    if (output) output.position.set(0.55, p * 0.88, 0.34)
  }
}

function instrument({ root, id, event }: Shot): Sequence {
  const balance = id === '011'
  const center: [number, number, number] = [0, balance ? 0.77 : 0.56, 0.143]
  const pointer = new THREE.Group()
  pointer.position.set(...center)
  root.add(pointer)
  if (balance) {
    rod(pointer, { ends: [[-0.57, 0, 0], [0.57, 0, 0]], radius: 0.024, color: cardGold })
    for (const x of [-0.48, 0.48]) rod(pointer, { ends: [[x, 0, 0], [x, -0.3, 0]], radius: 0.014, color: cardGold })
  } else rod(pointer, { ends: [[0, 0, 0], [0, 0.22, 0]], radius: 0.023, color: 0xb65f51 })
  return (p, frame) => {
    turnToCamera(root, frame)
    pointer.rotation.z = balance ? Math.sin(p * 18) * (1 - p) * 0.25 : -p * Math.PI * 2
    if (event.phase === 'finish') pointer.scale.setScalar(1.09)
  }
}

function dispatch({ root, event }: Shot): Sequence {
  const parcel = cuboid(root, { at: [0, 0.36, 0], size: [0.66, 0.47, 0.54], color: 0xa0815f })
  const seal = cuboid(root, { at: [0, 0.604, 0], size: [0.2, 0.02, 0.52], color: ivory })
  return (p) => {
    const lift = event.phase === 'finish' ? (1 - p) ** 2 : p * 0.73
    parcel.position.y = 0.3 + lift
    seal.position.y = parcel.position.y + 0.244
    parcel.scale.setScalar(event.phase === 'finish' ? Math.min(1, (1 - p) * 4) : Math.min(1, p * 5))
    seal.scale.copy(parcel.scale)
  }
}

const apparition: Build = (shot) => {
  const { root, id } = shot
  if (id === '019' || id === '047' || id === '092') {
    const proxy = new THREE.Group()
    figure(proxy, id === '019' ? 0x95d3d5 : 0xc6ad96)
    root.add(proxy)
    return (p, frame) => {
      turnToCamera(root, frame)
      proxy.rotation.x = id === '047' ? -Math.PI / 2 : 0
      proxy.position.set(p * 0.66, id === '019' ? p * 1.36 : 0.14, 0)
      proxy.scale.setScalar(Math.min(0.82, p * 5))
    }
  }
  if (id === '054' || id === '053' || id === '585') return swarm(shot)
  const rings = [0, 1, 2].map((index) => loop(root, { at: [0, 0.62, 0], radius: 0.17 + index * 0.11, color: 0xbadad0 }))
  return (p, frame) => {
    turnToCamera(root, frame)
    for (const [index, ring] of rings.entries()) {
      ring.position.y = 0.62 + (p * 1.6 + index * 0.17) % 0.78
      ring.scale.setScalar(Math.sin(p * Math.PI) * (1 + p))
    }
  }
}

function swarm(shot: Shot): Sequence {
  const { root, id } = shot
  const group = new THREE.Group()
  root.add(group)
  if (id === '054') wings(group, 0.05, [0xe8a841, 0x68a1bc])
  const insects = droplets(group, id === '053' ? ivory : 0x9bd3db, id === '054' ? 1 : 24)
  return (p, frame) => {
    turnToCamera(root, frame)
    group.position.y = id === '054' ? 0.6 + 1.75 * p : 0.27
    group.position.x = id === '054' ? 1.25 * p : 0
    group.children[0].rotation.y = Math.sin(p * 90)
    for (const [index, insect] of insects.entries()) {
      const spread = id === '054' ? 0 : (0.6 + p) * (0.15 + (index % 6) * 0.13)
      insect.position.set(Math.cos(index * 2.4 + p * 7) * spread, p * (index % 3) * 0.22, Math.sin(index * 2.4 + p * 7) * spread)
    }
  }
}

const dose: Build = ({ root, id }) => {
  const scent = id === '048' || id === '071'
  const color = scent ? 0xcc9fc6 : 0xcecf91
  const mist = droplets(root, color, scent ? 18 : 6)
  return (p, { actor }) => {
    const shift = actor.clone().sub(root.position)
    for (const [index, drop] of mist.entries()) {
      const traveled = Math.min(1, (p * 1.5 + index * 0.032))
      const a = index * 2.4 + p * 5
      const radius = scent ? traveled * 0.7 : Math.sin(traveled * Math.PI) * 0.09
      drop.position.set(shift.x * traveled + Math.cos(a) * radius, 0.64 + traveled * 0.86 + shift.y * traveled, shift.z * traveled + Math.sin(a) * radius)
      drop.scale.setScalar(Math.sin(p * Math.PI) * (scent ? 1.25 : 0.8))
    }
  }
}

const impact: Build = (shot) => {
  const { root, id, event } = shot
  if (event.phase === 'equip') {
    const clasp = loop(root, { at: [0, 1.19, 0], radius: 0.41, color: cardGold })
    return (p, frame) => {
      root.position.copy(frame.actor)
      turnToCamera(root, frame)
      clasp.scale.setScalar(0.9 + p * 0.5)
    }
  }
  if (id === '090') return apparatus(shot)
  if (id === '086' || id === '21132') return shoot(shot)
  if (id === '084') return purify(shot)
  if (id === '087') return ward(shot)
  const bits = droplets(root, event.broken ? iron : 0xe7b880, 14)
  const swing = ['014', '082', '083', '085', '088', '089', '094'].includes(id) && model(shot, 'gear')
  return (p, frame) => {
    if (id === '085') root.position.copy(frame.actor)
    turnToCamera(root, frame)
    if (swing) swing.rotation.z = 0.8 - p * 1.8
    for (const [index, bit] of bits.entries()) {
      const a = index * 2.4
      bit.position.set(Math.cos(a) * p * 0.93, 0.63 + Math.sin(p * Math.PI) * (index % 3) * 0.34 - p * 0.57, Math.sin(a) * p * 0.93)
      bit.scale.setScalar(Math.sin(p * Math.PI) * (event.broken ? 1.4 : 0.7))
      bit.rotation.z = p * 7 + index
    }
  }
}

function purify({ root, event }: Shot): Sequence {
  const pulse = [0.27, 0.43, 0.64].map((radius) => loop(root, { at: [0, 0.73, 0], radius: radius, color: 0x9fe0dd }))
  const jewel = faceted(root, { at: [0, 0.75, 0], size: 0.14, color: 0x63c6d6 })
  return (p, frame) => {
    if (event.to && event.to.sector === frame.sector) root.position.copy(frame.project(event.to.point))
    turnToCamera(root, frame)
    jewel.rotation.y = p * 7
    pulse.forEach((mesh, i) => {
      mesh.scale.setScalar(0.65 + p * (1.1 + i * 0.5))
      mesh.position.z = p * 0.91 - i * 0.18
    })
  }
}

function ward({ root }: Shot): Sequence {
  const ring = loop(root, { at: [0, 0.08, 0], radius: 1, color: 0xa2d7e8 })
  ring.rotation.x = Math.PI / 2
  return (p) => ring.scale.setScalar(0.55 + p * 19.45)
}

const shoot: Build = (shot) => {
  const shaft = makeCardModel({ key: -1, id: '21132', form: 'gear', name: 'Flèche',
    size: 1, point: shot.cue.from.point })
  shot.root.add(shaft)
  return (p, frame) => {
    const from = shot.root.position
    const to = shot.event.to?.sector === frame.sector && shot.event.to
      ? frame.project(shot.event.to.point) : frame.camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(5).add(from)
    const direction = to.sub(from)
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize())
    shaft.position.copy(direction.multiplyScalar(p * 1.15))
    shaft.position.y += 1.03 + Math.sin(p * Math.PI) * 0.62
  }
}

const snake: Build = ({ root, event }) => {
  const swallowed = cuboid(root, { at: [0, 0.86, 0.58], size: [0.19, 0.26, 0.025], color: 0xb99c77 })
  const spat = cuboid(root, { at: [0, 0.81, 0], size: [0.23, 0.32, 0.03], color: 0x7bdcca })
  return (p, frame) => {
    turnToCamera(root, frame)
    swallowed.visible = p < 0.49
    swallowed.position.z = 0.57 - p * 1.16
    swallowed.scale.setScalar(Math.max(0.01, 1 - 2 * p))
    spat.visible = p >= 0.52
    const out = Math.max(0, (p - 0.52) / 0.48)
    if (event.to?.sector === frame.sector && event.to) {
      spat.position.copy(frame.project(event.to.point).sub(root.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -root.rotation.y)).multiplyScalar(out)
      spat.position.y += 0.83 + Math.sin(out * Math.PI) * 0.38
    } else spat.position.z = out * 0.78
    spat.rotation.y = out * 5
  }
}

const rest: Build = (shot) => {
  const { root, id, event } = shot
  if (id !== '026') return apparition(shot)
  const workers = Array.from({ length: 7 }, (_, index) => {
    const worker = new THREE.Group()
    figure(worker, [0x9c6c51, 0x648779, 0x827498][index % 3])
    worker.scale.setScalar(0.27)
    root.add(worker)
    return worker
  })
  return (p) => {
    workers.forEach((worker, index) => {
      const a = index * Math.PI * 2 / 7 + p * 0.85
      worker.position.set(Math.cos(a) * 0.87, Math.abs(Math.sin(p * 16 + index)) * 0.13, Math.sin(a) * 0.87)
      worker.rotation.y = -a
      worker.visible = event.phase !== 'finish' || p < 0.85
    })
  }
}

const gate: Build = (shot) => {
  const { root, id } = shot
  if (['027', '029', '110', '266'].includes(id)) {
    const ticket = model(shot, 'document')
    return (p, frame) => {
      turnToCamera(root, frame)
      ticket.position.z = 0.53 - p
      ticket.position.y = Math.sin(p * Math.PI) * 0.57
    }
  }
  const arch = loop(root, { at: [0, 0.98, 0], radius: 0.72, color: 0xcbac73 })
  return (p, frame) => {
    turnToCamera(root, frame)
    arch.scale.set(0.75 + p * 0.41, 1.28, 1)
  }
}

const jewel: Build = (shot) => {
  const { root, id } = shot
  const stone = model(shot)
  const rays = [0, 1, 2, 3, 4, 5].map((index) => {
    const a = index * Math.PI / 3
    return rod(root, { ends: [[0, 0.67, 0], [Math.cos(a) * 0.92, 0.67 + Math.sin(a) * 0.92, 0]], radius: 0.013, color: id === '080' ? cardGold : 0xceceac })
  })
  return (p, frame) => {
    turnToCamera(root, frame)
    stone.rotation.y = p * 5
    stone.position.y = Math.sin(p * Math.PI) * 0.42
    rays.forEach((ray, i) => { ray.visible = (p * 12 + i) % 5 > 1.9 })
  }
}

const construct: Build = (shot) => {
  const { root, id, event } = shot
  const scan = loop(root, { at: [0, 0.09, 0], radius: id === '097' ? 0.68 : 1.03, color: 0x80cabe })
  scan.rotation.x = -Math.PI / 2
  const plate = id === '097' && model(shot)
  return (p, frame) => {
    if (event.to && event.to.sector === frame.sector) root.position.copy(frame.project(event.to.point))
    scan.position.y = 0.13 + p * (id === '097' ? 1.2 : 1.63)
    scan.scale.setScalar(1.13 - p * 0.32)
    if (plate) plate.visible = p < 0.22 && !event.to
  }
}

const virtualMeal: Build = ({ root }) => {
  const illusion = yieldModel(root, ['food', 1])
  const supplement = yieldModel(root, ['meals', 1])
  supplement.position.set(0.65, 0.13, 0.16)
  return (p, frame) => {
    turnToCamera(root, frame)
    illusion.position.y = 0.32 + p * 0.18
    illusion.scale.setScalar(Math.max(0, 1 - p * 1.5))
    supplement.scale.setScalar(Math.min(1, Math.max(0, p * 2 - 0.3)))
  }
}

const meal: Build = (shot) => {
  const { root, event, id } = shot
  if (id === '063') return virtualMeal(shot)
  const food = yieldModel(root, event.output ?? ['food', 1])
  const bits = droplets(root, 0xe0c297, 7)
  return (p, frame) => {
    turnToCamera(root, frame)
    food.position.set(0.33 + p * 0.19, 0.09 + Math.sin(Math.PI * p) * 0.34, 0.27)
    food.scale.setScalar(id === '1217' || id === '21983' ? 1 - p : 1)
    shower(bits, p, 0.48)
  }
}

const builders: Record<MaterialMotion, Build> = {
  gate, liquid, growth, paper: apparatus, machine: apparatus, apparition, dose, egg, harvest,
  meal, jewel, impact, construct, rest, snake,
}

function newEffect(scene: THREE.Scene, input: { cue: CardCue; event: MaterialPresentation }, frame: Frame) {
  const { cue, event } = input
  const root = new THREE.Group()
  root.name = `Effet de carte ${cue.id} · ${event.action}`
  root.position.copy(frame.project(cue.from.point))
  scene.add(root)
  const id = event.card ?? cue.id ?? ''
  const shot = { root, cue, event, id }
  const tick = gestureFor(id, shot) ?? builders[event.motion](shot)
  return { cue, root, tick }
}

function sceneProgress(cue: CardCue, item: MaterialPresentation, frame: Frame) {
  if (cue.from.sector !== frame.sector) return
  const duration = durations[item.motion] ?? 2100
  const elapsed = frame.now - cue.at
  if (elapsed < duration) return THREE.MathUtils.clamp(elapsed / duration, 0, 1)
}

export function createMaterialWorld(scene: THREE.Scene) {
  let active: ReturnType<typeof newEffect> | undefined

  function clear() {
    if (!active) return
    scene.remove(active.root)
    disposeMeshes(active.root)
    active = undefined
  }

  return (cue: CardCue | undefined, frame: Frame) => {
    if (!cue?.item) return clear()
    const progress = sceneProgress(cue, cue.item, frame)
    if (progress === undefined) return clear()
    if (active?.cue !== cue) {
      clear()
      active = newEffect(scene, { cue, event: cue.item }, frame)
    }
    active.tick(progress, frame)
  }
}
