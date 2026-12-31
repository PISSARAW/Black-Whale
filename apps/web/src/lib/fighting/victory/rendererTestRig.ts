import * as THREE from 'three'
import { createFight } from '@black-whale/clash/engine'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { createFeitanScene } from '@black-whale/clash/feitanScene'
import { createVictoryRenderer } from './renderer'
import { fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import type { FighterId, FightSide, FightState } from '@black-whale/clash/types'

export function snapshot(root: THREE.Object3D) {
  const nodes: unknown[] = []
  root.traverse((node) =>
    nodes.push({
      id: node.uuid,
      p: node.position.toArray(),
      q: node.quaternion.toArray(),
      s: node.scale.toArray(),
      v: node.visible,
      materials:
        node instanceof THREE.Mesh
          ? (Array.isArray(node.material) ? node.material : [node.material]).map((m) => m.uuid)
          : null,
    }),
  )
  return nodes
}

export function setup(winner: FighterId, side: FightSide, targetOverride?: FighterId) {
  const target = targetOverride ?? (winner === 'franklin' ? 'biscuit' : 'franklin')
  const state: FightState = {
    ...createFight(side === 'player' ? winner : target, side === 'player' ? target : winner),
    phase: 'finished',
    winner: side,
  }
  if (winner === 'camilla') {
    const loser = side === 'player' ? 'opponent' : 'player'
    state[loser].health = 0
    state.catsNameConsumed = loser
    state.catsNameFatality = { victimSide: side, killerSide: loser, cause: 'strike', zetsu: true }
  }
  const glow = (color: number, opacity = 1) =>
    new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
  const build = (fighter: FightState['player']) => {
    const model = buildFightFigure({ THREE, glow, fighter })
    if (fighter.id === 'leorio')
      model.animate(0, 'idle', { motion: fightBodyMotion({ fighter, seconds: 0, progress: 0 }) })
    return model.root
  }
  const models = { player: build(state.player), opponent: build(state.opponent) }

  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(34, 1.6, 0.1, 100),
    scenery = new THREE.Group()
  scenery.add(
    new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial({ color: 0xabcdef })),
  )
  scene.add(scenery, models.player, models.opponent)
  camera.position.set(1, 2, 8)
  models.player.position.set(-4, 0, 0)
  models.opponent.position.set(4, 0, 0)
  const armour = createFeitanScene({
    THREE,
    scene,
    worldX: (x) => x,
    worldY: (y) => y,
    figureOf: (s) => models[s],
  })
  armour.sync(state, 0)
  const renderer = createVictoryRenderer({ scene, camera, scenery })
  return { renderer, state, models, camera, scene, armour }
}
