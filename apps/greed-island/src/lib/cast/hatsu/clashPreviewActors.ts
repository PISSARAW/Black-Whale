import * as THREE from 'three'
import type { HumanFigure } from '$lib/tour/humanFigure'
import { buildFightFigure, fightFigureKey } from '../../../../../web/src/lib/fighting/fighterFigure'
import { disposeMountedVisitHatsu } from '../../../../../web/src/lib/fighting/visitHatsuModel'
import { fightWorldX, fightWorldY } from '../../../../../web/src/lib/fighting/fightCoordinates'
import { fightBodyMotion } from '../../../../../web/src/lib/fighting/fightBodyMotion'
import { createFightReactionPresentation } from '../../../../../web/src/lib/fighting/fightReactionPresentation'
import { fightSceneReaction } from '../../../../../web/src/lib/fighting/sceneReaction'
import {
  createFighterFacing,
  trackFightOpponent,
  updateFighterFacing,
} from '../../../../../web/src/lib/fighting/fighterFacing'
import { fightGroundContact } from '../../../../../web/src/lib/fighting/fightGroundContact'
import {
  createStrideClocks,
  FIGHT_MODEL_POSES,
  transitionSecondsFor,
} from '../../../../../web/src/lib/fighting/sceneMotion'
import type {
  ArcadeFighter,
  FightSide,
  FightState,
} from '../../../../../web/src/lib/fighting/types'
import { disposeMeshes } from '../../three/disposeMeshes'
import type { buildCastClash } from '../clashModel'
import { modelPaint } from '../tourModel'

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
