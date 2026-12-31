import * as THREE from 'three'
import { materialForm } from '../cards/effects/materialForm'
import type { CardCue, CueKind } from '../cards/effects/stage'
import type { Point } from '@black-whale/island-kit/geography'
import { cardBook, figure, makeCardModel, part } from './cardModels'
import type { Book } from '../cards/book'
import { ongoingSpellProps } from './spellWorldState'
import { createMaterialWorld } from './materialWorld'
import { createSpellWorld } from './spellWorld'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import { fieldCreatures } from '../bestiary/creatures'
import { createCreatureModel } from '../bestiary/models'
import { createCreatureMotion } from '../bestiary/motion'
import { createCardStorageMotion } from './cardStorageMotion'

const durations: Record<CueKind, number> = {
  book: 950,
  gain: 950,
  spell: 900,
  flight: 1670,
  angel: 2700,
  gem: 1750,
  dice: 1450,
  use: 900,
  encounter: 45_000,
  store: 1550,
}
const colors: Record<CueKind, number> = {
  book: 0xe7d295,
  gain: 0xffe6a3,
  spell: 0xa2eaf4,
  flight: 0xd0f5ff,
  angel: 0xffe8b3,
  gem: 0x7ceeff,
  dice: 0xffd379,
  use: 0xc3e6ba,
  encounter: 0xeaac71,
  store: 0xe7d295,
}

const useColors: Record<string, number> = {
  '003': 0x7deaff,
  '004': 0x9fe0f0,
  '046': 0xf6c650,
  '083': 0xf5cdb1,
  '098': 0xd4e7ed,
}

function aura(kind: CueKind, id?: string) {
  const count = kind === 'angel' ? 45 : 28
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(count * 3)
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const material = new THREE.PointsMaterial({
    color: kind === 'use' ? (useColors[id ?? ''] ?? colors.use) : colors[kind],
    size: 0.095,
    depthWrite: false,
    transparent: true,
    blending: THREE.AdditiveBlending,
  })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false
  return points
}

function dieFace(model: THREE.Group, variant?: string) {
  const shape = new THREE.Shape()
  if (variant === 'skull') {
    shape.absarc(0, 0.035, 0.078, 0, Math.PI * 2, false)
  } else {
    for (let point = 0; point < 10; point++) {
      const angle = Math.PI / 2 + (point * Math.PI) / 5
      const radius = point % 2 ? 0.045 : 0.1
      if (point === 0) shape.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
      else shape.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
    }
    shape.closePath()
  }
  part(model, new THREE.ShapeGeometry(shape), { color: 0x342644, at: [0, 0.355, 0.29], glow: true })
  if (variant === 'skull') {
    for (const x of [-0.027, 0.027])
      part(model, new THREE.CircleGeometry(0.013, 8), {
        color: 0xf6e6c6,
        at: [x, 0.405, 0.293],
        glow: true,
      })
    part(model, new THREE.BoxGeometry(0.088, 0.047, 0.006), {
      color: 0x342644,
      at: [0, 0.32, 0.294],
      glow: true,
    })
  }
}

function floatingCue(model: THREE.Group, cue: CardCue, form: string) {
  model.add(
    makeCardModel({
      key: -1,
      id: cue.id,
      form,
      point: cue.from.point,
      name: cue.kind,
      size: 1,
    }),
  )
}

function cardInk(card: string, model: THREE.Group) {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#ede0a9'
  ctx.fillRect(0, 0, 192, 256)
  ctx.strokeStyle = '#204f49'
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, 172, 236)
  ctx.fillStyle = '#204f49'
  ctx.font = 'bold 42px Georgia'
  ctx.textAlign = 'center'
  ctx.fillText(card, 96, 142)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.39, 0.58),
    new THREE.MeshBasicMaterial({ map }),
  )
  face.position.z = 0.007
  model.add(face)
}

function castCard(model: THREE.Group, cue: CardCue) {
  if (cue.variant && /^\d+$/.test(cue.variant)) cardInk(cue.variant, model)
  part(model, new THREE.PlaneGeometry(0.39, 0.58), {
    color: 0xf6e4a8,
    at: [0, 0, 0],
    glow: true,
  }).material.side = THREE.DoubleSide
  part(model, new THREE.PlaneGeometry(0.31, 0.51), {
    color: 0x234d4b,
    at: [0, 0, 0.002],
    glow: true,
  })
  part(model, new THREE.CircleGeometry(0.084, 4), {
    color: colors[cue.kind],
    at: [0, 0, 0.003],
    glow: true,
  })
}

function showEncounter(model: THREE.Group, cue: CardCue) {
  if (cue.variant === 'visitor') {
    figure(model, 0x8e919a)
    return
  }
  const creature = cue.id && fieldCreatures[cue.id]
  if (!creature) {
    floatingCue(model, cue, 'creature')
    return
  }
  const specimen = createCreatureModel(creature.id)
  model.add(specimen)
  const { react, idle, duration } = createCreatureMotion(specimen, creature.id)
  const play = react(creature)
  return (elapsed: number) => {
    if (elapsed < duration) play(elapsed / duration)
    else idle(elapsed / 1000)
  }
}

const cueModels: Partial<Record<CueKind, (model: THREE.Group, cue: CardCue) => void>> = {
  angel: (model) => figure(model, 0xfff0cf, true),
  book: (model) => cardBook(model, false),
  gain: castCard,
  spell: castCard,
  gem: (model, cue) => floatingCue(model, cue, 'gem'),
  dice(model, cue) {
    floatingCue(model, cue, 'dice')
    dieFace(model, cue.variant)
  },
  use(model, cue) {
    if (!cue.id) return
    const form = materialForm(cue.id)
    if (form !== 'gateway') floatingCue(model, cue, form)
  },
}

export function createCardManifestation(scene: THREE.Scene) {
  const drawMaterial = createMaterialWorld(scene)
  const drawSpell = createSpellWorld(scene)
  const drawOngoing = ongoingSpellProps(scene)
  let previous: CardCue | undefined
  let root: THREE.Group | undefined
  let model: THREE.Group
  let encounterMotion: ReturnType<typeof showEncounter>
  let storageMotion: ReturnType<typeof createCardStorageMotion> | undefined
  let points: ReturnType<typeof aura>
  let column: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>
  const origin = new THREE.Vector3()
  let flights:
    { root: THREE.Group; beam: typeof column; points: ReturnType<typeof aura> } | undefined

  function clear() {
    if (root) {
      scene.remove(root)
      disposeMeshes(root)
    }
    if (flights) {
      scene.remove(flights.root)
      disposeMeshes(flights.root)
    }
    root = undefined
    flights = undefined
    encounterMotion = undefined
    storageMotion = undefined
  }

  function beam() {
    return new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.85, 7.5, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: colors.flight,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        opacity: 0,
      }),
    )
  }

  function spawn(cue: CardCue) {
    root = new THREE.Group()
    scene.add(root)
    model = new THREE.Group()
    if (cue.kind === 'encounter') encounterMotion = showEncounter(model, cue)
    else if (cue.kind === 'store') {
      castCard(model, { ...cue, variant: cue.id })
      storageMotion = createCardStorageMotion(root, model)
    } else cueModels[cue.kind]?.(model, cue)
    root.add(model)
    points = aura(cue.kind, cue.id)
    points.visible = cue.kind !== 'store'
    root.add(points)
    if (cue.kind === 'flight') {
      column = beam()
      root.add(column)
      const launch = new THREE.Group()
      flights = { root: launch, beam: beam(), points: aura('flight') }
      launch.add(flights.beam, flights.points)
      scene.add(launch)
    }
  }

  function cloud(particles: typeof points, p: number, kind: CueKind) {
    const attribute = particles.geometry.getAttribute('position') as THREE.BufferAttribute
    const stretch = kind === 'flight' ? 6.6 : kind === 'angel' ? 1.65 : 0.92
    for (let n = 0; n < attribute.count; n++) {
      const angle = n * 2.399963 + p * (kind === 'flight' ? 12 : 4)
      const r = (0.28 + (n % 11) * 0.052) * (0.63 + p)
      const rise = ((n * 7) % 23) / 23
      attribute.setXYZ(n, Math.cos(angle) * r, 0.43 + (rise + p) * stretch, Math.sin(angle) * r)
    }
    attribute.needsUpdate = true
    particles.material.opacity = Math.min(1, p * 9, (1 - p) * 4)
  }

  function flying(p: number, actor: THREE.Vector3, showLaunch: boolean) {
    root!.position.copy(actor)
    column.position.y = 2.4 + (1 - p) * 3.2
    column.material.opacity = Math.sin(p * Math.PI) * 0.66
    if (!flights) return
    flights.root.position.copy(origin)
    flights.root.visible = showLaunch
    flights.beam.position.y = 0.75 + p * 12
    flights.beam.material.opacity = (1 - p) ** 2 * 0.55
    cloud(flights.points, p, 'flight')
  }

  function healing(p: number) {
    model.position.y = 0.17 + Math.sin(p * Math.PI) * 0.91
    const flap = Math.sin(p * 21) * 0.25
    const left = model.getObjectByName('wing-left')!
    const right = model.getObjectByName('wing-right')!
    left.rotation.y = flap
    right.rotation.y = -flap
    model.scale.setScalar(Math.min(1.33, p * 11, (1 - p) * 11))
  }

  function animateModel(kind: CueKind, p: number) {
    if (kind === 'angel') return healing(p)
    if (kind === 'encounter') {
      encounterMotion?.(p * durations.encounter)
      return
    }
    model.position.y = (kind === 'dice' ? 0.35 : 0.94) + Math.sin(p * Math.PI) * 0.75
    model.rotation.z = kind === 'dice' ? Math.min(1, p * 1.8) * Math.PI * 4 : (p - 0.5) * 0.3
    if (kind === 'gem') model.rotation.y += p * Math.PI * 2
    model.scale.setScalar(Math.min(1.15, p * 12, (1 - p) * 10))
  }

  type Frame = {
    now: number
    actor: THREE.Vector3
    avatar?: THREE.Group
    camera: THREE.Camera
    book?: Book
    project: (point: Point) => THREE.Vector3
    sector?: string
  }

  function orientModel(cue: CardCue, camera: THREE.Camera, progress: number) {
    model.rotation.y = Math.atan2(camera.position.x - origin.x, camera.position.z - origin.z)
    if (cue.kind === 'spell' && cue.variant) model.rotation.y += progress * Math.PI * 4
  }

  function visibleCue(cue: CardCue, { now, sector }: Frame) {
    return (
      now - cue.at < durations[cue.kind] && (cue.kind === 'flight' || cue.from.sector === sector)
    )
  }

  function draw(cue: CardCue | undefined, frame: Frame) {
    drawMaterial(cue, frame)
    drawSpell(cue, frame)
    drawOngoing(frame)
    if (!cue || cue.spell || cue.item || !visibleCue(cue, frame)) {
      clear()
      previous = undefined
      return
    }
    animateCue(cue, frame)
  }

  function animateCue(cue: CardCue, { now, actor, avatar, camera, project, sector }: Frame) {
    const showOrigin = cue.from.sector === sector
    if (cue !== previous) {
      clear()
      origin.copy(showOrigin ? project(cue.from.point) : actor)
      spawn(cue)
      previous = cue
    }
    const p = THREE.MathUtils.clamp((now - cue.at) / durations[cue.kind], 0, 1)
    root!.position.copy(origin)
    if (storageMotion) return storageMotion(p, { actor, avatar, origin, camera })
    cloud(points, cue.kind === 'encounter' ? Math.min(1, p * 60) : p, cue.kind)
    if (cue.kind === 'flight')
      return flying(p, cue.variant === 'intruder' ? origin : actor, showOrigin)
    orientModel(cue, camera, p)
    animateModel(cue.kind, p)
  }
  return draw
}
