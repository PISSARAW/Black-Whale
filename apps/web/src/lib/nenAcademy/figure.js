import * as THREE from 'three'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { createFighter } from '@black-whale/clash/fightState'
import { fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import { trackFightOpponent } from '@black-whale/clash/fighterFacing'
import { createKurapikaChainModel } from '@black-whale/clash/kurapikaChainModel'
import { transitionNen } from '@black-whale/nen-engine'
import { castHumanProfile, castHumanLook } from '@black-whale/island-kit/cast/humanLook'
import { finishCastAppearance } from '@black-whale/island-kit/cast/tourModel'

const island = { gon: 'gon-freecss', hisoka: 'hisoka-morow', biscuit: 'biscuit-krueger-bisky' }
const materials = new Map()
export function glow(color, opacity) {
  const key = color + ':' + opacity
  if (!materials.has(key))
    materials.set(
      key,
      new THREE.MeshBasicMaterial({
        color,
        opacity,
        transparent: opacity < 1,
        depthWrite: opacity >= 1,
      }),
    )
  return materials.get(key)
}

// The same costumes as the Clash tab of the Greed Island cast register.
function figure(fighter) {
  const identity = island[fighter.id]
  if (!identity) return buildFightFigure({ THREE, glow, fighter })
  const character = { id: identity, group: 'players' },
    version = 2
  const appearance = castHumanProfile(character, castHumanLook(character, 'clash'), version)
  const model = buildFightFigure({ THREE, glow, fighter, appearance })
  finishCastAppearance({ character, version }, { model, profile: appearance, paint: glow })
  return model
}
const attacks = {
  rock: ['heavy', 7],
  paper: ['ranged', 12],
  scissors: ['light', 4],
  punch: ['heavy', 8],
  chain: ['special', 9],
  ko: ['heavy', 8],
}
const actions = {
  ren: { type: 'REN' },
  zetsu: { type: 'ZETSU' },
  gyo: { type: 'GYO', on: true },
  en: { type: 'EN', radius: 2 },
  ken: { type: 'KEN', on: true },
}
function prepare(id, pose) {
  const fighter = createFighter({ id, x: 0, facing: 1, health: 100 })
  fighter.nen = transitionNen(fighter.nen, actions[pose] ?? { type: 'TEN' }).state
  if (pose === 'guard' || pose === 'gum') fighter.pose = 'guard'
  if (attacks[pose]) {
    const [kind, frame] = attacks[pose]
    fighter.pose = kind
    fighter.attack = {
      kind,
      frame,
      variant: 'standing',
      impacted: false,
      concealed: false,
      auraCharged: false,
      projectileSpawned: false,
      reversal: false,
      hatsuSource: null,
    }
  }
  return fighter
}

function position(root, name) {
  return root.getObjectByName(name).getWorldPosition(new THREE.Vector3())
}
function compose(id, pose) {
  const fighter = prepare(id, pose)
  const model = figure(fighter)
  const angle = attacks[pose] ? 0.64 : id === 'gon' ? 0.76 : 0.43
  const seconds = 1.6
  model.root.rotation.y = angle
  const motion = trackFightOpponent({
    fighter,
    bodyAngle: attacks[pose] ? 0.56 : id === 'gon' ? 0.96 : 0.74,
    seconds,
    motion: fightBodyMotion({ fighter, seconds }),
  })
  model.animate(seconds, fighter.pose === 'guard' ? 'guard' : 'idle', {
    motion,
    transitionSeconds: 0,
  })
  model.root.updateMatrixWorld(true)
  return model.root
}

function frame(camera, subject) {
  const { id, pose } = subject
  const scale = { biscuit: 0.8, gon: 0.83 }[id] ?? 1
  const distance = (id === 'gon' ? 2.9 : 2.52) * scale
  const shift = (id === 'gon' ? 0.18 : 0.215) * scale
  const detail = { thumb: 0.86, chain: 1.13, vow: 1.13, gum: 1.12, paper: 1.06 }[pose] ?? 1
  const pan = attacks[pose] ? 0.105 : 0
  camera.position.set(0.04 + pan, -shift * detail + 0.07, distance * detail)
  camera.lookAt(pan, -shift * detail, 0)
}
function ball(group, at, size) {
  for (const [factor, color, opacity] of [
    [1.45, 0x338afa, 0.2],
    [1, 0x70deff, 0.74],
    [0.7, 0xf5ffff, 1],
  ]) {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(size * factor, 40, 28),
      glow(color, opacity),
    )
    sphere.position.copy(at)
    group.add(sphere)
  }
}
function chain(group, hand, pose) {
  const tool = createKurapikaChainModel(THREE)
  const stage = pose === 'chain' ? 2 : 4
  const points = [
    hand,
    new THREE.Vector3(0.08, -0.42, 0.45),
    new THREE.Vector3(0.42, -0.22, 0.42),
    new THREE.Vector3(0.37, -0.14, 0.4),
  ]
  tool.draw({ points, stage, direction: new THREE.Vector3(-0.25, 1, 0) })
  group.add(tool.root)
}
function streak(group, start, options) {
  const { delta, thickness, color } = options
  const end = start.clone().add(delta)
  const line = new THREE.LineCurve3(start, end)
  for (const [width, opacity] of [
    [1, 0.95],
    [1.8, 0.26],
  ]) {
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(line, 12, thickness * width, 12),
      glow(color, opacity),
    )
    group.add(mesh)
  }
}
// Teaching overlays are anchored to the posed hands, in world coordinates relative to the eyes.
function annotate(group, root, pose) {
  const hands = ['left', 'right']
    .map((side) => position(root, 'hand-' + side))
    .sort((a, b) => b.x - a.x)
  const [hand] = hands
  if (pose === 'chain' || pose === 'vow') chain(group, position(root, 'hand-right'), pose)
  if (pose === 'rock' || pose === 'ko') ball(group, hand, 0.105)
  if (pose === 'paper') ball(group, hand.clone().add(new THREE.Vector3(0.26, 0.09, 0.07)), 0.103)
  if (pose === 'scissors')
    streak(group, hand, {
      delta: new THREE.Vector3(0.32, 0.33, 0.06),
      thickness: 0.023,
      color: 0x91f5ff,
    })
  if (pose === 'gum')
    streak(group, hand, {
      delta: new THREE.Vector3(0.85, 0.28, 0),
      thickness: 0.014,
      color: 0xff68ba,
    })
  if (pose === 'gyo') highlightEyes(group, root)
}
function highlightEyes(group, root) {
  for (const side of ['left', 'right']) {
    const eye = position(root, 'face-eye-' + side)
    for (const [size, opacity] of [
      [0.031, 0.22],
      [0.037, 0.13],
      [0.045, 0.09],
    ]) {
      const aura = new THREE.Mesh(new THREE.SphereGeometry(size, 32, 20), glow(0x74dcff, opacity))
      aura.position.copy(eye)
      group.add(aura)
    }
  }
}
export function portrait(scene, camera, subject) {
  const { id, pose } = subject
  const root = compose(id, pose)
  const mid = position(root, 'face-eye-left').lerp(position(root, 'face-eye-right'), 0.5)
  root.position.sub(mid)
  scene.add(root)
  root.updateMatrixWorld(true)
  frame(camera, subject)
  annotate(scene, root, pose)
}
