import * as THREE from 'three'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { createFight } from '@black-whale/clash/engine'
import { fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import type { FighterId, FightSide } from '@black-whale/clash/types'

export function snapshot(root: THREE.Object3D) {
  const all: unknown[] = []
  root.traverse((node) =>
    all.push([
      node.uuid,
      ...node.position.toArray(),
      ...node.quaternion.toArray(),
      ...node.scale.toArray(),
      node.visible,
      node instanceof THREE.Mesh
        ? (Array.isArray(node.material) ? node.material : [node.material]).map((m) => m.uuid)
        : null,
    ]),
  )
  return JSON.stringify(all)
}

export function createVictoryDuel(hero: FighterId, target: FighterId, side: FightSide) {
  const state = {
    ...createFight(side === 'player' ? hero : target, side === 'player' ? target : hero),
    phase: 'finished' as const,
    winner: side,
  }
  const build = (fighter: typeof state.player) => {
    const m = buildFightFigure({
      THREE,
      glow: (color, opacity = 1) =>
        new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 }),
      fighter,
    })
    m.animate(0, 'idle', { motion: fightBodyMotion({ fighter, seconds: 0, progress: 0 }) })
    return m.root
  }
  const models = { player: build(state.player), opponent: build(state.opponent) }
  return { state, models }
}
