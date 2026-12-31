import { sprout, collar } from './details'
import * as THREE from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { setHumanExtremityLod } from '$lib/tour/humanExtremityLod'
import { disposeExpressionEffects } from '@black-whale/scene-kit/tour/expressions/faceEffects'
import { standingSurface } from '$lib/tour/standingSurface'
import type { Ship } from '$lib/tour/blueprint'
import type { Stage } from './journeyReader'

type Actor = Stage['cast']['people'][number]
const glow = (color: number, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })

function figure(actor: Actor, stage: Stage) {
  const id = actor.characterId === 'without-you' ? 'prince-kacho' : actor.characterId
  const seen: HumanLook = {
    id,
    kind: 'avatar',
    at: actor.at,
    spaceId: stage.lens.space,
    tierId: stage.chart.room.drawing.id,
    y: 0,
    stage: 0,
    size: 0.42,
    colour: 0xffffff,
    hidden: false,
    human: {
      identity: actor.bonolenovDisguise === 'hisoka' ? 'hisoka' : id,
      role: id === 'silent-majority' ? 'silent-majority' : 'hunter',
      pose: actor.pose ?? 'idle',
      aura: 'none',
      unmasked: actor.unmasked,
      royalCostume: id === 'prince-kacho' || id === 'prince-fugetsu' ? 'twins-banquet' : undefined,
      bonolenovDisguise: actor.bonolenovDisguise,
    },
  }
  const model = buildHumanFigure({ THREE, seen, glow })
  setHumanExtremityLod(model.root, 7)
  poseArms(model, actor)
  if (actor.detail === 'sprout') sprout(model)
  if (actor.detail === 'collar') collar(model)
  if (id === 'silent-majority') model.root.scale.setScalar(0.32)
  return model.root
}

function poseArms(model: ReturnType<typeof buildHumanFigure>, actor: Actor) {
  const rig = humanAnimationRig(model.turns)
  if (actor.pointing && rig) {
    rig.arms[1].rotation.set(-1.4, 0, 0.05)
    model.joints.elbows[1].rotation.x = -0.14
  }
  if (actor.raised && rig) {
    rig.arms[1].rotation.set(-2.78, 0, 0.24)
    model.joints.elbows[1].rotation.x = -0.38
  }
}

function dispose(root: THREE.Object3D) {
  root.removeFromParent()
  disposeExpressionEffects(root)
  const materials = new Set<THREE.Material>()
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return
    if (!node.geometry.userData.sharedHuman) node.geometry.dispose()
    for (const material of [node.material].flat()) materials.add(material)
  })
  for (const material of materials) material.dispose()
}

function visible(actor: Actor, observer?: string) {
  return !actor.witness || !observer || actor.witness === observer
}

function outline() {
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.39, 0.425, 48), glow(0xffcd6b, 0.89))
  ring.rotation.x = -Math.PI / 2
  return ring
}

export function passengers(scene: THREE.Scene, ship: Ship) {
  const figures = new Map<string, THREE.Group>()
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.008, 5), glow(0xffffff, 1))
  const highlight = outline()
  scene.add(highlight, line)
  function show(stage: Stage, observer?: string) {
    const room = ship.spaces.get(stage.lens.space)!
    const plan = ship.plans.get(room.tierId)!
    const used = new Set<string>()
    line.visible = stage.cast.line
    if (line.visible)
      line.position.set(-2.52, standingSurface(plan, [-2.52, 2.7], room) + 0.018, 2.85)
    highlight.visible = false
    for (const actor of stage.cast.people) {
      if (!visible(actor, observer)) continue
      const key = [
        actor.characterId,
        actor.pose,
        actor.raised,
        actor.detail,
        actor.pointing,
        actor.bonolenovDisguise,
        actor.unmasked,
      ].join(':')
      used.add(key)
      const model = figures.get(key) ?? figure(actor, stage)
      if (!figures.has(key)) {
        figures.set(key, model)
        scene.add(model)
      }
      const floor = standingSurface(plan, actor.at, room)
      model.position.set(actor.at[0], floor + (actor.floorOffset ?? 0), actor.at[1])
      model.rotation.y = actor.heading ?? 0
      if (observer === actor.characterId) {
        highlight.position.set(actor.at[0], floor + 0.025, actor.at[1])
        highlight.visible = true
      }
    }
    removeUnused(used)
  }
  function removeUnused(used: Set<string>) {
    for (const [key, model] of figures)
      if (!used.has(key)) {
        dispose(model)
        figures.delete(key)
      }
  }
  return {
    show,
    dispose() {
      for (const model of figures.values()) dispose(model)
      figures.clear()
      dispose(line)
      dispose(highlight)
    },
  }
}
