import { pursuitCameraActive, pursuitSleeperEdge } from './pursuitCamera'
import { sleepingBody } from '@black-whale/clash/hanzoProjection'
import type { ArcadeFighter, FightSide, FightState } from '@black-whale/clash/types'
import type { HumanPose, HumanAnimationLayer } from '@black-whale/scene-kit/tour/humanAnimation'

interface ProjectionModel {
  root: import('three').Group
  animate: (seconds: number, pose?: HumanPose, layer?: HumanAnimationLayer) => void
}

export interface ProjectionSceneOptions {
  scene: import('three').Scene
  buildFighter: (fighter: ArcadeFighter) => ProjectionModel
  worldX: (value: number) => number
}

/** The opaque sleeping body stays on the floor; the main rig becomes the double. */
export function createHanzoProjectionScene(options: ProjectionSceneOptions) {
  const bodies = new Map<FightSide, { id: string; model: ProjectionModel }>()
  return {
    sync(state: FightState, seconds: number) {
      for (const side of ['player', 'opponent'] as const) {
        const fighter = state[side]
        let held = bodies.get(side)
        if (!fighter.hanzoProjection) {
          if (held) held.model.root.visible = false
          continue
        }
        if (!held || held.id !== fighter.id) {
          if (held) options.scene.remove(held.model.root)
          held = { id: fighter.id, model: options.buildFighter(sleepingBody(fighter)) }
          bodies.set(side, held)
          options.scene.add(held.model.root)
        }
        held.model.root.visible = true
        held.model.root.position.set(options.worldX(fighter.hanzoProjection.bodyX), 0, 0)
        held.model.root.rotation.y = fighter.hanzoProjection.bodyFacing * 1.25
        held.model.animate(seconds, 'fallen')
      }
    },
    dispose() {
      for (const { model } of bodies.values()) options.scene.remove(model.root)
      bodies.clear()
    },
  }
}

/** Keep the exposed body and both controlled vessels in the camera's span. */
export function projectionCameraSpan(
  state: FightState,
  positions: number[],
  camera: { worldX: (x: number) => number; aspect: number },
) {
  const { worldX, aspect } = camera
  const positionsInShot = [...positions]
  const tightPursuit = aspect < 1 && pursuitCameraActive(state)
  for (const fighter of [state.player, state.opponent]) {
    if (fighter.hanzoProjection) {
      const bodyX = worldX(fighter.hanzoProjection.bodyX)
      positionsInShot.push(tightPursuit ? pursuitSleeperEdge(bodyX, positions) : bodyX)
    }
    if (fighter.luiniPassage) positionsInShot.push(worldX(fighter.luiniPassage.originX))
  }
  for (const guest of state.rosterGuests ?? [])
    if (guest.phase !== 'eliminated') positionsInShot.push(worldX(guest.fighter.x))
  const left = Math.min(...positionsInShot)
  const right = Math.max(...positionsInShot)
  return { centre: (left + right) / 2, gap: right - left }
}
