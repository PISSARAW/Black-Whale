import { fightWorldX } from '@black-whale/clash/fightCoordinates'
import { projectionCameraSpan } from './rosterGuestScene'
import { camillaCameraSpan } from './camillaCamera'
import { biscuitCameraFrame } from './biscuitCamera'
import { sceneryCameraFrame } from './stageCamera'
import type { FightScenery } from '@black-whale/clash/stageKit'
import type { FightState } from '@black-whale/clash/types'

/** Shared combat frame continues underneath authored throws, ready for their handoff. */
export function liveCameraFraming(options: {
  state: FightState
  positions: [number, number]
  aspect: number
  scenery: Pick<FightScenery, 'framing'>
}) {
  const { state, aspect, scenery } = options
  const pair = projectionCameraSpan(state, options.positions, { worldX: fightWorldX, aspect })
  const span = camillaCameraSpan({ state, ...pair, worldX: fightWorldX })
  const base = sceneryCameraFrame(biscuitCameraFrame({ state, ...span, aspect }), scenery)
  return { span, base }
}
