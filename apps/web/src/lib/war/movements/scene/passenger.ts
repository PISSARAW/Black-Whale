import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { disposeExpressionEffects } from '@black-whale/scene-kit/tour/expressions/faceEffects'
import { setHumanExtremityLod } from '$lib/tour/humanExtremityLod'
import { WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import { release } from './geometry'
import type { Stop } from '../model'

export function passenger(stop: Stop, accent: string) {
  const seen: HumanLook = {
    id: stop.id,
    kind: 'avatar',
    at: [0, 0],
    spaceId: stop.location,
    tierId: stop.pin!.deck,
    y: 0,
    stage: 0,
    size: 0.42,
    colour: 0xffffff,
    hidden: false,
    human: { identity: stop.id, role: 'hunter', pose: 'idle', aura: 'none' },
  }
  const glow = (color: number, opacity: number) =>
    new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
  const model = buildHumanFigure({ THREE: T, seen, glow })
  setHumanExtremityLod(model.root, 6)
  const ring = new T.Mesh(
    new T.RingGeometry(0.485, 0.515, 64),
    new T.MeshBasicMaterial({ color: accent }),
  )
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.024
  model.root.add(ring)
  function pose(seconds: number, metres: number, walking: boolean) {
    const step = WALK_STRIDE_METRES * model.turns.scale.y
    model.animate(seconds, walking ? 'walk' : 'idle', {
      strideClock: (metres * WALK_STRIDE_SECONDS) / step,
    })
  }
  function dispose() {
    disposeExpressionEffects(model.root)
    release(model.root)
  }
  return { root: model.root, pose, dispose }
}
