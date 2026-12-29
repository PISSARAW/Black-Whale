import * as THREE from 'three'
import { buildPadailleWeapon } from '$lib/fighting/padailleModel'
import type { PadailleTool } from '$lib/fighting/padailleWeapon'
import { buildGelSnakeStrike } from '$lib/tour/gelSnakeHead'
import { addHanzoProjectionMantle } from '$lib/tour/mangaHanzoProjection'
import { addBonolenovBattleArmor } from '$lib/tour/bonolenovBattleArmor'
import type { HumanFigure, HumanFigureBuild } from '$lib/tour/humanFigure'
import { modelPaint } from '../../../../../greed-island/src/lib/cast/tourModel'

export const prologue = { key: 'prologue', fr: 'Armure du Prologue', en: 'Prologue armour' }
export const snake = { key: 'snake', fr: 'Bras-serpent', en: 'Snake arm' }
export const mantle = { key: 'mantle', fr: 'Skill 4 · Transition', en: 'Skill 4 · Transition' }
export const projection = { key: 'projection', fr: 'Double astral', en: 'Astral double' }
export const tools = [
  { key: 'hammer', fr: 'Main-marteau', en: 'Hammer hand' },
  { key: 'drill', fr: 'Main-perceuse', en: 'Drill hand' },
  { key: 'axe', fr: 'Main-hache', en: 'Axe hand' },
] satisfies { key: PadailleTool; fr: string; en: string }[]

export function formPaint(key: string): HumanFigureBuild['glow'] {
  const paint = modelPaint()
  if (key !== mantle.key && key !== projection.key) return paint
  return (colour, opacity) => paint(colour, opacity * 0.28)
}

export function dressTourForm(model: HumanFigure, key: string, glow: HumanFigureBuild['glow']) {
  if (key === mantle.key) addHanzoProjectionMantle({ THREE, glow, model })
  if (key === prologue.key) addBonolenovBattleArmor({ THREE, glow, model })
  const tool = tools.find((item) => item.key === key)
  if (!tool) return
  const mount = buildPadailleWeapon({ THREE, glow, model })
  if (!mount) return
  mount.hand.visible = false
  mount.tools[tool.key].visible = true
  mount.tools[tool.key].rotation.copy(mount.hand.rotation)
}

// Shared cast reference board: attach the striking form at the posed right wrist.
function snakeArm(model: HumanFigure) {
  const hand = model.root.getObjectByName('hand-right')
  if (!hand) return
  const glow = modelPaint()
  const root = new THREE.Group()
  buildGelSnakeStrike({ THREE, glow, root, skin: glow(0x14141a, 1) })
  root.scale.setScalar(0.65)
  root.rotation.z = -Math.PI / 2
  root.position.copy(model.root.worldToLocal(hand.getWorldPosition(new THREE.Vector3())))
  hand.visible = false
  model.root.add(root)
}

export function poseEquipment(model: HumanFigure, key?: string) {
  if (key === snake.key) snakeArm(model)
  if (key === prologue.key) {
    const spear = model.root.getObjectByName('bonolenov-prologue-spear')
    if (spear) spear.rotation.set(Math.PI, 0, 0)
  }
}
