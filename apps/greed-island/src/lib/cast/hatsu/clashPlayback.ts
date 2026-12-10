import * as THREE from 'three'
import { createFighterEffectScene } from '../../../../../web/src/lib/fighting/fighterEffectScene'
import { createFeitanScene } from '../../../../../web/src/lib/fighting/feitanScene'
import { createFightImpactScene } from '../../../../../web/src/lib/fighting/fightImpactScene'
import { createFightMotionTrailScene } from '../../../../../web/src/lib/fighting/fightMotionTrailScene'
import { createProjectileScene } from '../../../../../web/src/lib/fighting/projectileScene'
import { arsenalProjectilePresentation } from '../../../../../web/src/lib/fighting/retrospectivePresentation'
import { fightWorldX, fightWorldY } from '../../../../../web/src/lib/fighting/fightCoordinates'
import {
  defaultFightComfort,
  effectiveFightComfort,
} from '../../../../../web/src/lib/fighting/fightComfort'
import type { FightSide, FightState } from '../../../../../web/src/lib/fighting/types'
import { modelPaint } from '../tourModel'
import { buildClashFrames, previewFps } from './clashFrames'
import { clashCue } from './clashCues'
import { createClashPreviewActors, type ClashCast } from './clashPreviewActors'
import type { HatsuShot } from './sequences'
import { createGonAccent } from './gonAccent'
import { createMelodyPreview } from './melodyPreview'

const visibleTargets = new Set([
  'reattach',
  'needles',
  'chainJail',
  'judgmentChain',
  'music',
  'search',
  'paper',
])

export function createClashPlayback(cast: ClashCast, holdRen = false) {
  return {
    supports: (shot: HatsuShot) => Boolean(clashCue(cast.fighter, shot)),
    play(shot: HatsuShot) {
      const cue = clashCue(cast.fighter, shot)
      if (!cue) return undefined

      const { frames, started } = buildClashFrames(cast.fighter, cue, holdRen)
      if (started !== cue.actions.length) return undefined
      return { ...playClashFrames(cast, frames, shot), zoom: cue.zoom }
    },
  }
}

export type ClashPlayback = ReturnType<typeof createClashPlayback>

function playClashFrames(cast: ClashCast, frames: FightState[], shot: HatsuShot) {
  const stage = new THREE.Scene()
  stage.name = 'cast-clash-hatsu'
  const { root, figure } = cast
  root.add(stage)
  const previous = figure.turns.visible
  figure.turns.visible = false
  const actors = createClashPreviewActors(stage, cast, visibleTargets.has(shot.effect))
  let state = frames[0]
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const comfort = effectiveFightComfort(defaultFightComfort(), reduced)
  const figureOf = (side: FightSide) => actors[side].figure?.turns
  const anchors = {
    THREE,
    scene: stage,
    worldX: fightWorldX,
    worldY: fightWorldY,
    comfort: () => comfort,
    viewer: () => 'player' as const,
    figureOf,
    handAnchor: (side: FightSide, hand: 'lead' | 'rear') => {
      const lead = state[side].facing === 1 ? 'right' : 'left'
      const limb = hand === 'lead' ? lead : lead === 'right' ? 'left' : 'right'
      return actors[side].figure?.root.getObjectByName(`hand-${limb}`)
    },
  }
  const effects = createFighterEffectScene(anchors)
  const gon = String(cast.fighter) === 'gon' ? createGonAccent(stage, shot) : undefined
  const melody = cast.fighter === 'melody' ? createMelodyPreview(stage, state, reduced) : undefined
  const feitan =
    cast.fighter === 'feitan'
      ? createFeitanScene({
          ...anchors,
          initial: state,
          figureOf: (side) => figureOf(side) ?? stage,
        })
      : undefined
  const owned = new Set<THREE.BufferGeometry>()
  const glow = modelPaint()
  const materials = new Set<THREE.Material>()
  const sceneOptions = {
    ...anchors,
    geometry: <T extends THREE.BufferGeometry>(geometry: T) => {
      owned.add(geometry)
      return geometry
    },
    glow: (colour: number, opacity: number) => {
      const material = glow(colour, opacity)
      materials.add(material)
      return material
    },
  }
  const projectiles = createProjectileScene(sceneOptions)
  const trails = createFightMotionTrailScene(anchors)
  const impacts = createFightImpactScene({
    ...sceneOptions,
    initial: state,
    figureOf: (side) => figureOf(side) ?? stage,
  })
  let lastFrame = -1
  const update = (seconds: number) => {
    const through = Math.min(Math.floor(seconds * previewFps), frames.length - 1)
    // Effects observe engine edges. Run each skipped simulation frame once at slower render rates.
    for (; lastFrame < through;) {
      const frame = ++lastFrame
      state = frames[frame]
      const time = frame / previewFps
      actors.player.pose(state, time)
      actors.opponent.pose(state, time)
      projectiles.sync(arsenalProjectilePresentation(state), time, state.player)
      feitan?.sync(state, time)
      gon?.sync(state.player, {
        hand: actors.player.figure?.root.getObjectByName('hand-right'),
        frame,
      })
      melody?.sync(state, { melody: actors.player.figure, listener: actors.opponent.figure })
      effects.sync(state, time)
      const now = time * 1000
      trails.sync(state, now)
      impacts.emit(state, now)
      trails.animate(now)
      impacts.animate(now)
    }
    return through < frames.length - 1
  }
  return {
    update,
    dispose() {
      feitan?.dispose()
      gon?.dispose()
      melody?.dispose()
      effects.dispose()
      projectiles.dispose()
      trails.dispose()
      impacts.dispose()
      actors.player.dispose()
      actors.opponent.dispose()
      owned.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      root.remove(stage)
      figure.turns.visible = previous
    },
  }
}
