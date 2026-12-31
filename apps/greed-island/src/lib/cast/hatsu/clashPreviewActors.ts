import * as THREE from 'three'
import type { HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { buildFightFigure, fightFigureKey } from '@black-whale/clash/fighterFigure'
import { disposeMountedVisitHatsu } from '@black-whale/clash/visitHatsuModel'
import { fightWorldX, fightWorldY } from '@black-whale/clash/fightCoordinates'
import { fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import { createFightReactionPresentation } from '@black-whale/clash/fightReactionPresentation'
import { fightSceneReaction } from '@black-whale/clash/sceneReaction'
import {
  createFighterFacing,
  trackFightOpponent,
  updateFighterFacing,
} from '@black-whale/clash/fighterFacing'
import { fightGroundContact } from '@black-whale/clash/fightGroundContact'
import {
  createStrideClocks,
  FIGHT_MODEL_POSES,
  transitionSecondsFor,
} from '@black-whale/clash/sceneMotion'
import type { ArcadeFighter, FightSide, FightState } from '@black-whale/clash/types'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import type { buildCastClash } from '@black-whale/island-kit/cast/clashModel'
import { modelPaint } from '@black-whale/island-kit/cast/tourModel'

export type ClashCast = NonNullable<ReturnType<typeof buildCastClash>>

function releaseFigure(figure: HumanFigure) {
  figure.root.removeFromParent()
  disposeMountedVisitHatsu(figure.root)
  disposeMeshes(figure.root)
}

function dummyFigure(fighter: ArcadeFighter) {
  return buildFightFigure({ THREE, fighter, glow: modelPaint() })
}

function createActor(options: {
  stage: THREE.Scene
  side: FightSide
  build: (fighter: ArcadeFighter) => HumanFigure
  visible: boolean
}) {
  const { stage, side, build } = options
  let actor: HumanFigure | undefined
  let key = ''
  const reaction = createFightReactionPresentation()
  const stride = createStrideClocks()
  const facing = createFighterFacing(side === 'player' ? 1 : -1)
  const other = side === 'player' ? 'opponent' : 'player'

  return {
    pose(state: FightState, seconds: number) {
      const fighter = state[side]
      const next = fightFigureKey(fighter)
      if (!actor || key !== next) {
        if (actor) releaseFigure(actor)
        key = next
        actor = build(fighter)
        actor.lod.near.visible = options.visible
        stage.add(actor.root)
      }
      const { root } = actor
      const x = fightWorldX(fighter.x)
      const angle = updateFighterFacing(facing, fighter.facing, seconds)
      root.position.set(x, fightWorldY(fighter.y), 0)
      root.rotation.y = angle
      const context = reaction(state, side, { fighter, seconds })
      const fallback = fightSceneReaction({ fighter, state, side, progress: context.progress })
      const motion = fightBodyMotion({ fighter, seconds, fallback, ...context })
      actor.animate(seconds, FIGHT_MODEL_POSES[fighter.pose], {
        motion: trackFightOpponent({
          fighter,
          opponent: state[other],
          bodyAngle: angle,
          seconds,
          motion,
        }),
        transitionKey: `${fighter.pose}:${fighter.attack?.moveId ?? ''}`,
        transitionSeconds: transitionSecondsFor(fighter),
        strideClock: stride(side, x, fighter.facing),
        afterMotion: fightGroundContact(fighter),
      })
      root.updateMatrixWorld(true)
    },
    get figure() {
      return actor
    },
    dispose() {
      if (actor) releaseFigure(actor)
      actor = undefined
    },
  }
}

export function createClashPreviewActors(
  stage: THREE.Scene,
  cast: ClashCast,
  showOpponent = false,
) {
  return {
    player: createActor({ stage, side: 'player', build: cast.makeFigure, visible: true }),
    opponent: createActor({ stage, side: 'opponent', build: dummyFigure, visible: showOpponent }),
  }
}
