import { buildPadailleWeapon } from './padailleModel'
import type { Group, Object3D } from 'three'

import { padailleNenActive, type PadailleTool } from './padailleWeapon'
import type { ArcadeFighter } from './types'

interface WeaponFigure {
  hand: Object3D
  tools: Record<PadailleTool, Group>
}
const MODELS = new WeakMap<Object3D, WeaponFigure>()
export function addPadailleWeapon(options: Parameters<typeof buildPadailleWeapon>[0]) {
  const model = buildPadailleWeapon(options)
  if (model) MODELS.set(options.model.turns, model)
}
export function animatePadailleWeapon(
  figure: Object3D,
  fighter: ArcadeFighter,
  seconds: number,
): void {
  const model = MODELS.get(figure)
  if (!model) return
  const active = padailleNenActive(fighter) ? fighter.padailleTool : undefined
  model.hand.visible = !active
  for (const [name, tool] of Object.entries(model.tools)) {
    tool.visible = name === active
    tool.rotation.copy(model.hand.rotation)
  }
  if (active === 'drill') model.tools.drill.rotation.y += seconds * 22
}
