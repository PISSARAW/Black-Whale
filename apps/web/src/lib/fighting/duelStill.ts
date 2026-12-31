import type { FightState } from '@black-whale/clash/types'

// Keep one local frame so the loading screen never needs a second WebGL renderer.
let previous: { pair: string; image: HTMLCanvasElement } | undefined
const matchup = (state: FightState) =>
  [state.player.id, state.opponent.id, state.environment.stageId].join('/')
export function rememberDuel(source: HTMLCanvasElement, state: FightState, wide: boolean) {
  const offset = wide ? Math.round(source.width * 0.326) : 0
  const width = source.width - offset
  if (!width || !source.height) return
  const image = document.createElement('canvas')
  const ratio = Math.min(1, 1440 / width, 960 / source.height)
  image.width = Math.round(width * ratio)
  image.height = Math.round(source.height * ratio)
  const context = image.getContext('2d')
  if (!context) return
  context.drawImage(source, offset, 0, width, source.height, 0, 0, image.width, image.height)
  previous = { pair: matchup(state), image }
}
export function duelImage(state: FightState) {
  return previous?.pair === matchup(state) ? previous.image : undefined
}
