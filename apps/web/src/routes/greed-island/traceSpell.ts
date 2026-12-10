import { islandPlace } from './course'
import { demoPlayerOptions, demoPlayers, type DemoPlayerId } from './demoPlayers'

export function traceView(distance: number, gonPosition: number, target: DemoPlayerId | null) {
  const positions = (player: DemoPlayerId) =>
    player === 'gon' ? gonPosition : demoPlayers[player].position
  const nearby = demoPlayerOptions
    .filter(({ id }) => Math.abs(distance - positions(id)) <= 8)
    .map(({ id }) => id)
  return {
    nearby,
    place: target ? islandPlace(positions(target)) : null,
  }
}

export type TraceView = ReturnType<typeof traceView>
