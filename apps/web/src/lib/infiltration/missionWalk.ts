import type { WalkPose } from '../tour/walkPose'
import type { InfiltrationAction, InfiltrationState } from './state'

export function missionWalk(
  game: InfiltrationState,
  pose: Pick<WalkPose, 'position' | 'spaceId'>,
  elapsed: number,
): Extract<InfiltrationAction, { type: 'WALKED' }> {
  const distance = Math.hypot(
    pose.position[0] - game.player.position[0],
    pose.position[1] - game.player.position[1],
  )
  return {
    type: 'WALKED',
    position: pose.position,
    spaceId: pose.spaceId,
    moving: distance > 0.001,
    speed: elapsed > 0 ? distance / elapsed : 0,
  }
}
