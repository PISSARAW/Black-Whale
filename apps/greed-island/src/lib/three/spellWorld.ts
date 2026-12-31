import * as THREE from 'three'
import type { CardCue, Placement } from '../cards/effects/stage'
import type { SpellForm } from '../cards/effects/spellManifestations'
import { materialForm } from '../cards/effects/materialForm'
import { participants } from '../cards/locations'
import { makeCardModel, part } from './cardModels'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import { spellBook, spellCard } from './spellBookVisual'
import {
  at,
  beam,
  envelope,
  facing,
  lift,
  lightRing,
  span,
  type Cue,
  type Frame,
  type Sequence,
} from './spellAnimation'

const paperGreen = '#2e5447'
const cyan = 0x9beee8
const gold = 0xf2d085
const purple = 0x9165cd
const fire = 0xe7a68e
const emptyPoint = { x: 0, y: 0 }
const y = new THREE.Vector3(0, 1, 0)

const bookForms = new Set<SpellForm>([
  'freePages',
  'fixedPages',
  'allPages',
  'analysis',
  'counts',
  'watch',
  'fullScan',
  'guide',
  'contact',
  'fortress',
  'veil',
])
const transportForms = new Set<SpellForm>(['flight', 'groupFlight'])
const shieldForms = new Set<SpellForm>(['block', 'gate', 'water', 'reflect', 'track'])

function spellDuration(cue: Cue) {
  if (bookForms.has(cue.spell.form)) return 8_500
  if (transportForms.has(cue.spell.form)) return 2_500
  if (cue.spell.incoming && cue.spell.form === 'theft' && !cue.spell.changes.length) return 2_400
  return 3_100
}

function viewpoint(frame: Frame, cue: Cue) {
  return at(frame, cue.from, frame.actor)
}

function bookSequence(layer: THREE.Group, cue: Cue): Sequence {
  const { spell } = cue
  const person = participants.find(({ id }) => id === cue.variant)?.name
  const subtitle =
    spell.form === 'contact' && person ? [person, 'Liaison ouverte par le livre'] : spell.lines
  const model = spellBook(spell.name, subtitle ?? [])
  layer.add(model)
  const dark = new THREE.Mesh(
    new THREE.PlaneGeometry(1.21, 0.79),
    new THREE.MeshBasicMaterial({ color: 0x241d37, side: THREE.DoubleSide }),
  )
  dark.position.z = 0.112
  model.add(dark)
  dark.visible = spell.form === 'veil'
  const frameRing = lightRing(0.84, gold)
  frameRing.position.z = -0.07
  frameRing.visible = spell.form === 'fortress' || spell.form === 'fullScan'
  model.add(frameRing)
  const arrow = part(layer, new THREE.ConeGeometry(0.16, 0.63, 5), {
    color: gold,
    at: [0, 0, 0],
    glow: true,
  })
  arrow.visible = spell.form === 'guide' && Boolean(spell.destination)
  const link = beam(cyan, 0.035)
  link.visible = spell.form === 'contact' || spell.form === 'watch'
  layer.add(link)
  return (frame, p) => {
    const origin = viewpoint(frame, cue)
    model.position.copy(lift(origin, 1.36 + Math.sin(p * 8) * 0.06))
    facing(model, frame.camera)
    model.scale.setScalar(1.65 * envelope(p))
    if (arrow.visible && spell.destination) {
      const direction = frame.project(spell.destination).sub(origin)
      direction.y = 0
      direction.normalize()
      arrow.quaternion.setFromUnitVectors(y, direction)
      arrow.position
        .copy(lift(origin, 0.5))
        .addScaledVector(direction, 2.45 + Math.sin(p * 18) * 0.22)
    }
    if (dark.visible) dark.scale.y = Math.min(1, p * 4)
    if (link.visible) {
      const destination = lift(at(frame, spell.target, origin), 1.45)
      span(link, { a: model.position, b: destination }, Math.sin(p * Math.PI) * 0.63)
    }
  }
}

function defensiveSequence(layer: THREE.Group, cue: Cue): Sequence {
  const { spell } = cue
  const tint = spell.form === 'reflect' ? 0xf8ddae : cyan
  const shield = lightRing(spell.form === 'track' ? 0.47 : 1.07, tint)
  layer.add(shield)
  const strike = beam(tint, 0.073)
  layer.add(strike)
  const gate = new THREE.Group()
  if (spell.form === 'gate') {
    for (const x of [-0.65, -0.32, 0, 0.32, 0.65]) {
      part(gate, new THREE.BoxGeometry(0.075, 1.65, 0.1), {
        at: [x, 0.08, 0],
        color: cyan,
        glow: true,
      })
    }
    for (const z of [-0.58, 0.59]) {
      part(gate, new THREE.BoxGeometry(1.47, 0.073, 0.08), {
        at: [0, z, 0],
        color: gold,
        glow: true,
      })
    }
  }
  layer.add(gate)
  const beads = Array.from({ length: spell.charges ?? 0 }, (_, index) =>
    part(layer, new THREE.SphereGeometry(0.048, 8, 6), {
      at: [index, 0, 0],
      color: cyan,
      glow: true,
    }),
  )
  return (frame, p) => {
    const actor = lift(viewpoint(frame, cue), 1.12)
    const other = lift(at(frame, spell.target, frame.actor), 1.25)
    shield.position.copy(spell.form === 'track' ? other : actor)
    facing(shield, frame.camera)
    shield.scale.setScalar(0.7 + p * 0.55)
    shield.material.opacity = envelope(p)
    gate.position.copy(actor)
    facing(gate, frame.camera)
    gate.scale.y = envelope(p)
    if (spell.form === 'reflect')
      span(strike, { a: actor, b: actor.clone().lerp(other, p) }, envelope(p))
    else if (spell.form !== 'water')
      span(
        strike,
        { a: other, b: other.clone().lerp(actor, Math.min(0.8, p * 1.9)) },
        envelope(p) * 0.5,
      )
    beads.forEach((bead, index) => {
      const angle = p * 5 + (index * 2 * Math.PI) / beads.length
      bead.position
        .copy(actor)
        .add(
          new THREE.Vector3(
            Math.cos(angle) * 0.9,
            Math.sin(angle * 2) * 0.2,
            Math.sin(angle) * 0.9,
          ),
        )
      bead.scale.setScalar(envelope(p))
    })
  }
}

function transport(layer: THREE.Group, cue: Cue): Sequence {
  const { spell } = cue
  const sources: (Placement | undefined)[] =
    spell.form === 'groupFlight'
      ? [cue.from, ...spell.people.slice(0, 7).map(({ position }) => position)]
      : [spell.castersFly ? cue.from : spell.target]
  const reach = lightRing(20, cyan)
  reach.rotation.x = Math.PI / 2
  layer.add(reach)
  const shafts = sources.map(() => {
    const light = beam(cyan, 0.62)
    const wrap = lightRing(0.77, cyan)
    const trace = part(layer, new THREE.CapsuleGeometry(0.24, 1.15, 5, 10), {
      color: 0xb9f9ff,
      at: [0, 0, 0],
      glow: true,
    })
    layer.add(light, wrap)
    wrap.rotation.x = Math.PI / 2
    return { light, wrap, trace }
  })
  const arrivals = sources.map(() => {
    const ring = lightRing(0.84, cyan)
    ring.rotation.x = Math.PI / 2
    layer.add(ring)
    return ring
  })
  return (frame, p) => {
    const end = spell.castersFly
      ? frame.actor
      : spell.destination
        ? frame.project(spell.destination)
        : frame.actor
    reach.visible = spell.form === 'groupFlight' && p < 0.58 && cue.from.sector === frame.sector
    reach.position.copy(lift(viewpoint(frame, cue), 0.065))
    reach.material.opacity = Math.sin(p * Math.PI) * 0.62
    reach.scale.setScalar(Math.min(1, p * 3.4))
    shafts.forEach(({ light, wrap, trace }, index) => {
      const anchor = sources[index]
      const visible = Boolean(anchor && anchor.sector === frame.sector)
      const origin = at(frame, anchor, frame.actor)
      light.visible = wrap.visible = visible
      trace.visible = visible && p < 0.38
      trace.position.copy(lift(origin, 1.05 + p * 12))
      trace.scale.setScalar(1 - p)
      span(light, { a: lift(origin, p * 8), b: lift(origin, 1.5 + p * 16) }, (1 - p) ** 2 * 0.74)
      wrap.position.copy(lift(origin, 0.42 + p * 4.2))
      wrap.material.opacity = (1 - p) * 0.85
      wrap.scale.setScalar(0.85 + Math.sin(p * 17) * 0.19)
      const ring = arrivals[index]
      ring.visible = spell.castersFly || Boolean(spell.destination)
      ring.position.copy(end).add(new THREE.Vector3(index * 0.72, 0.14, 0))
      ring.scale.setScalar(0.15 + p * 1.3)
      ring.material.opacity = p * (1 - p)
    })
  }
}

function ownerPoint(
  key: string | undefined,
  { frame, cue }: { frame: Frame; cue: Cue },
  remoteSide: number,
) {
  const origin = viewpoint(frame, cue)
  if (key === 'self') return lift(origin, 1.3)
  const position = cue.spell.people.find(({ id }) => key === id)?.position
  const fallback = origin.clone().add(new THREE.Vector3(remoteSide * 1.25, 0.18, 0.4))
  return lift(at(frame, position ?? cue.spell.target, fallback), 1.32)
}

function movingCards(layer: THREE.Group, cue: Cue): Sequence {
  const models = cue.spell.changes.slice(0, 12).map((change) => {
    const card = spellCard(change.after ?? change.before, paperGreen)
    layer.add(card)
    return { change, card }
  })
  const radius = lightRing(20, cyan)
  radius.rotation.x = Math.PI / 2
  radius.visible = cue.spell.form === 'levy'
  layer.add(radius)
  return (frame, p) => {
    radius.position.copy(lift(frame.actor, 0.095))
    radius.material.opacity = Math.sin(p * Math.PI) * 0.48
    radius.scale.setScalar(Math.min(1, p * 3))
    models.forEach(({ change, card }, index) => {
      const t = THREE.MathUtils.clamp((p - index * 0.028) * 1.3, 0, 1)
      const before = ownerPoint(change.from, { frame: frame, cue: cue }, 1)
      const after = ownerPoint(change.to, { frame: frame, cue: cue }, -1)
      card.position.copy(before).lerp(after, THREE.MathUtils.smoothstep(t, 0, 1))
      card.position.y += Math.sin(t * Math.PI) * (0.8 + (index % 4) * 0.13)
      facing(card, frame.camera)
      card.rotation.z = Math.sin(t * Math.PI) * 0.61
      card.scale.setScalar(envelope(p) * (change.to ? 1.16 : 1 - t))
    })
  }
}

function shardBurst(layer: THREE.Group, id: string) {
  const shards = new THREE.Group()
  for (let i = 0; i < 10; i++) {
    part(shards, new THREE.TetrahedronGeometry(0.14 + (i % 3) * 0.045), {
      color: i % 2 ? fire : gold,
      at: [0, 0, 0],
      glow: true,
    })
  }
  shards.name = `Fragments de ${id}`
  layer.add(shards)
  return shards
}

function scatter(shards: THREE.Group, progress: number) {
  shards.visible = progress >= 0
  if (!shards.visible) return
  shards.scale.setScalar(1 - Math.min(1, progress) * 0.81)
  shards.children.forEach((piece, index) => {
    const angle = index * 2.4
    piece.position.set(
      Math.sin(angle) * progress * 1.75,
      progress * (0.6 + (index % 4) * 0.36),
      Math.cos(angle) * progress,
    )
    piece.rotation.set(angle + progress * 6, 0, progress * 3)
  })
}

function destructive(layer: THREE.Group, cue: Cue): Sequence {
  const { spell } = cue
  const change = spell.changes[0]
  const id = change?.before ?? cue.id ?? ''
  const card = spellCard(id)
  const shards = shardBurst(layer, id)
  const strike = beam(spell.form === 'shot' ? fire : gold, 0.049)
  const pebble = new THREE.Group()
  if (spell.form === 'stone') {
    part(pebble, new THREE.DodecahedronGeometry(0.11, 0), { at: [0, 0, 0], color: 0xb9a88b })
  }
  layer.add(card, strike, pebble)
  const replacement = spell.changes.find(({ from }) => !from)
  const lower = replacement && spellCard(replacement.after ?? replacement.before)
  if (lower) layer.add(lower)
  return (frame, p) => {
    const origin = lift(viewpoint(frame, cue), 1.16)
    const victim = ownerPoint(change?.from, { frame: frame, cue: cue }, 1)
    card.position.copy(victim)
    facing(card, frame.camera)
    card.visible = p < 0.49
    card.scale.setScalar(envelope(p))
    shards.position.copy(victim)
    scatter(shards, (p - 0.48) * 1.8)
    pebble.position.copy(origin).lerp(victim, Math.min(1, p * 2.06))
    pebble.position.y += Math.sin(Math.min(1, p * 2.06) * Math.PI) * 0.57
    pebble.visible = p < 0.49
    span(
      strike,
      { a: origin, b: origin.clone().lerp(victim, Math.min(1, p * 2.06)) },
      p < 0.56 ? envelope(p) : 0,
    )
    if (lower) {
      lower.position.copy(lift(victim, 0.42))
      facing(lower, frame.camera)
      lower.scale.setScalar(p > 0.59 ? (p - 0.59) * 3.2 * envelope(p) : 0)
    }
  }
}

function chanceToken(layer: THREE.Group, roll: Cue['spell']['roll']) {
  if (!roll) return
  const shape = new THREE.Shape()
  if (roll === 'skull') {
    shape.absarc(0, 0.045, 0.19, 0, Math.PI * 2, false)
    shape.moveTo(-0.115, -0.07)
    shape.lineTo(0.115, -0.07)
    shape.lineTo(0.115, -0.19)
    shape.lineTo(-0.115, -0.19)
    shape.closePath()
    for (const x of [-0.072, 0.072]) {
      const hole = new THREE.Path()
      hole.absarc(x, 0.064, 0.045, 0, Math.PI * 2, true)
      shape.holes.push(hole)
    }
  } else {
    for (let i = 0; i < 10; i++) {
      const angle = Math.PI / 2 + (i * Math.PI) / 5
      const r = i % 2 ? 0.12 : 0.25
      if (i === 0) shape.moveTo(Math.cos(angle) * r, Math.sin(angle) * r)
      else shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
    }
    shape.closePath()
  }
  const token = part(layer, new THREE.ShapeGeometry(shape), {
    at: [0, 0, 0],
    color: roll === 'star' ? gold : fire,
    glow: true,
  })
  token.material.side = THREE.DoubleSide
  return token
}

function transformationObject(form: SpellForm, change: Cue['spell']['changes'][number]) {
  if (form !== 'recycle' && !change.returnsAsObject) return
  const id = change.after ?? change.before
  return makeCardModel({
    key: -1,
    id,
    form: materialForm(id),
    size: 1,
    point: emptyPoint,
    name: 'Objet',
  })
}

function transformation(layer: THREE.Group, cue: Cue): Sequence {
  const { spell } = cue
  const chance = chanceToken(layer, spell.roll)
  const palette = spell.form === 'corrupt' || spell.form === 'fake' ? '#6d4688' : paperGreen
  const pairs = spell.changes.slice(0, 7).map((change) => {
    const before = spellCard(change.before, palette)
    const after = change.after && spellCard(change.after, change.forged ? '#785375' : paperGreen)
    const model = transformationObject(spell.form, change)
    const ring = lightRing(0.62, palette === paperGreen ? cyan : purple)
    layer.add(before, ring)
    if (after) layer.add(after)
    if (model) layer.add(model)
    const fragments = change.after ? undefined : shardBurst(layer, change.before)
    return { change, before, after, ring, model, fragments }
  })
  return (frame, p) => {
    if (chance) {
      chance.position.copy(lift(viewpoint(frame, cue), 2.3))
      facing(chance, frame.camera)
      chance.scale.setScalar(envelope(p))
    }
    pairs.forEach(({ change, before, after, ring, model, fragments }, index) => {
      const source = ownerPoint(change.from, { frame: frame, cue: cue }, 1)
      const origin =
        spell.form === 'recycle' ? lift(at(frame, spell.model?.placement, source), 0.6) : source
      origin.x += index * 0.53
      const angle = Math.atan2(
        frame.camera.position.x - origin.x,
        frame.camera.position.z - origin.z,
      )
      const rotation = p * Math.PI * 2
      ring.position.copy(origin)
      ring.rotation.y = angle
      ring.material.opacity = Math.sin(p * Math.PI) * 0.77
      before.position.copy(origin)
      before.rotation.y = angle + rotation
      before.scale.setScalar(envelope(p))
      before.visible = p < 0.5 && spell.form !== 'recycle'
      if (fragments) {
        fragments.position.copy(origin)
        scatter(fragments, 2 * p - 1)
      }
      if (after) {
        after.position.copy(origin)
        after.rotation.y = angle + rotation
        after.visible = p >= 0.5 && !change.returnsAsObject
        after.scale.setScalar(envelope(p))
      }
      if (model) {
        model.position.copy(lift(origin, -0.3))
        const size = Math.max(0, (2 * p - 1) * (change.returnsAsObject ? 1 : -1))
        model.scale.setScalar(size)
      }
    })
  }
}

function spent(layer: THREE.Group, cue: Cue): Sequence {
  const card = spellCard(cue.id ?? '')
  const shards = shardBurst(layer, cue.id ?? '')
  layer.add(card)
  return (frame, p) => {
    card.position.copy(lift(viewpoint(frame, cue), 1.25))
    facing(card, frame.camera)
    card.visible = p < 0.34
    shards.position.copy(card.position)
    scatter(shards, (p - 0.31) * 1.35)
  }
}

const sequences: Partial<Record<SpellForm, (layer: THREE.Group, cue: Cue) => Sequence>> = {
  spent,
  break: destructive,
  stone: destructive,
  shot: destructive,
  theft: movingCards,
  transfer: movingCards,
  levy: movingCards,
}

function sequence(layer: THREE.Group, cue: Cue) {
  const { form } = cue.spell
  if (bookForms.has(form)) return bookSequence(layer, cue)
  if (transportForms.has(form)) return transport(layer, cue)
  if (shieldForms.has(form)) return defensiveSequence(layer, cue)
  return (sequences[form] ?? transformation)(layer, cue)
}

export function createSpellWorld(scene: THREE.Scene) {
  let active: Cue | undefined
  let layer: THREE.Group | undefined
  let animate: Sequence | undefined

  function clear() {
    if (!layer) return
    scene.remove(layer)
    disposeMeshes(layer)
    active = layer = animate = undefined
  }

  return (cue: CardCue | undefined, frame: Frame) => {
    if (!cue?.spell) return clear()
    const current = cue as Cue
    const duration = spellDuration(current)
    const elapsed = frame.now - current.at
    if (elapsed >= duration) return clear()
    if (active !== current) {
      clear()
      layer = new THREE.Group()
      layer.name = `Sort ${cue.id ?? ''} · ${cue.spell.form}`
      scene.add(layer)
      active = current
      animate = sequence(layer, current)
    }
    animate?.(frame, THREE.MathUtils.clamp(elapsed / duration, 0, 1))
  }
}
