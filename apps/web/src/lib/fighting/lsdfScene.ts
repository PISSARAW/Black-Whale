import { buildFightLsdfFormation } from './lsdfFormation'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { inMorenasHideout } from '@black-whale/clash/fightEnvironment'
import type { FightSide, FightState } from '@black-whale/clash/types'

interface LsdfSceneOptions {
  THREE: typeof import('three')
  scene: import('three').Scene
  glow: (colour: number, opacity: number) => import('three').MeshBasicMaterial
  worldX: (value: number) => number
}

/** The same numbered guards as the visit; they escort rather than throw punches. */
export function createLsdfScene(options: LsdfSceneOptions) {
  const { scene, worldX } = options
  const guards = new Map<FightSide, { level: number; root: import('three').Group }>()
  let morena: ReturnType<typeof buildHumanFigure> | undefined

  function syncGuard(state: FightState, side: FightSide, seconds: number) {
    const guard = state.lsdf?.[side]
    let model = guards.get(side)
    if (!guard) {
      if (model) model.root.visible = false
      return
    }
    if (!model || model.level !== guard.level) {
      if (model) disposeRoot(model.root)
      model = {
        level: guard.level,
        root: buildFightLsdfFormation(options, guard.level),
      }
      model.root.name = `lsdf:${side}`
      guards.set(side, model)
      scene.add(model.root)
    }
    model.root.visible = true
    model.root.position.set(worldX(guard.x), 0.77 + Math.sin(seconds * 8) * 0.015, -0.2)
    const heading = guard.phase === 'escorting' ? guard.exitX : state[guard.target].x
    model.root.rotation.y = (heading >= guard.x ? 1 : -1) * 0.7
  }

  return {
    sync(state: FightState, seconds: number) {
      const present = inMorenasHideout(state.environment)
      if (present && !state.battlefield && !morena) {
        morena = buildMorena(options)
        scene.add(morena.root)
      }
      if (morena) morena.root.visible = present && !state.battlefield
      if (!present) {
        for (const model of guards.values()) model.root.visible = false
        return
      }
      morena?.animate(seconds, 'idle')
      for (const side of ['player', 'opponent'] as const) syncGuard(state, side, seconds)
    },
    dispose() {
      for (const model of guards.values()) disposeRoot(model.root)
      if (morena) disposeRoot(morena.root)
      guards.clear()
    },
  }
}

function buildMorena({ THREE, glow }: LsdfSceneOptions) {
  const seen: HumanLook = {
    id: 'fighting:morena-witness',
    kind: 'combatant',
    tierId: 'interior-heilly-hideout',
    spaceId: 'tier-2-heilly-secret-hideout-corridor',
    at: [0, 0],
    y: 0,
    size: 1,
    colour: 0xd4c58b,
    stage: 0,
    hidden: false,
    human: { role: 'morena', identity: 'morena-prudo', pose: 'idle', aura: 'ten' },
  }
  const morena = buildHumanFigure({ THREE, glow, seen, profile: humanProfile(seen) })
  morena.root.position.set(0, 0, -2)
  return morena
}

function disposeRoot(root: import('three').Object3D): void {
  root.removeFromParent()
  root.traverse((object) => {
    const mesh = object as import('three').Mesh
    mesh.geometry?.dispose()
    if ('isInstancedMesh' in mesh) (mesh as import('three').InstancedMesh).dispose()
  })
}
