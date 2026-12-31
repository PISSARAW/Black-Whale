import * as T from 'three'
import { createFighter } from '@black-whale/clash/fightState'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import { attackData, attackTotal } from '@black-whale/clash/frameData'
import { moveById } from '@black-whale/clash/movesets'
import { MODEL_POSES } from '$lib/fighting/fighterAvatarPose'
import { disposeMountedVisitHatsu } from '@black-whale/clash/visitHatsuModel'
import type { ArcadeFighter, FighterId, FighterPose } from '@black-whale/clash/types'
import type { Beat } from './motion'
import { clamp } from './curves'
import { STILL_MOTION } from '@black-whale/clash/fighterMovement'
import { FIGHT_WORLD_X, FIGHT_WORLD_Y } from '@black-whale/clash/fightCoordinates'

function stance(b: Beat): FighterPose {
  if (b.down) return 'down'
  if (b.hurt > 0.015) return 'hit'
  if (b.guard > 0.42) return 'guard'
  if (b.jump) return 'jump'
  if (b.pace > 0.16 || Math.abs(b.slip) > 0.02) return 'walk'
  return 'idle'
}

// Use the same attack clock and keyed poses as the site's fighter viewer.
// Arena supplies seconds to contact instead of an arcade frame number.
function strike(f: ArcadeFighter, b: Beat) {
  const move = moveById(b.move)
  const kind = move?.kind ?? (b.heavy ? 'heavy' : 'light')
  const s = b.timing ?? 0
  f.pose = kind
  f.attack = {
    kind,
    variant: move?.variant,
    moveId: move?.id,
    frame: 0,
    impacted: s >= 0,
    auraCharged: b.power > 0.8,
    concealed: false,
    hatsuSource: null,
    projectileSpawned: false,
    reversal: false,
  }
  const timing = attackData(kind, f)
  const total = attackTotal(timing)
  const wind = timing.startup
  const frame = s < 0 ? Math.max(0, wind + s * 60) : wind + clamp(s / 0.32) * (total - wind)
  f.attack.frame = Math.min(total - 1, Math.round(frame))
  return frame / total
}
// Ground travel drives the original per-fighter gait, even when the frame rate varies.
function locomotion(f: ArcadeFighter, b: Beat) {
  const direction = b.advancing ? 1 : -1
  f.x = b.stride / FIGHT_WORLD_X
  f.y = b.height / FIGHT_WORLD_Y
  f.velocityY = b.jumpVelocity / FIGHT_WORLD_Y
  f.motion = {
    ...STILL_MOTION,
    heldDirection: b.pace > 0.16 ? direction : 0,
    velocityX: direction * b.pace * 25,
    dash: b.dash ? { direction, frame: b.dash * 18, frames: 18, peak: 36 } : null,
  }
}

function phase(f: ArcadeFighter, b: Beat) {
  locomotion(f, b)
  f.attack = null
  f.pose = stance(b)
  f.blocking = f.pose === 'guard'
  f.nen.mode = b.power === 0 ? 'zetsu' : b.power > 0.8 ? 'ren' : 'ten'
  if (b.timing !== undefined && !b.down) return strike(f, b)
  if (b.hurt) return clamp(1 - b.hurt)
  if (b.down) return b.down
  if (b.jump) return clamp(0.5 - f.velocityY / 96)
  return (b.stride / (Math.PI * 2)) % 1
}

const hitZone = { head: 'head', torso: 'torso', arms: 'hands', legs: 'feet' } as const
export function performer(id: FighterId) {
  const fighter = createFighter({ id, x: 0, health: 100, facing: 1 })
  const materials = new Map<string, T.MeshBasicMaterial>()
  const glow = (color: number, opacity: number) => {
    const key = color + '-' + opacity
    const cached = materials.get(key)
    if (cached) return cached
    const mat = new T.MeshBasicMaterial({
      color,
      opacity,
      transparent: opacity < 1,
      depthWrite: opacity >= 1,
    })
    materials.set(key, mat)
    return mat
  }
  const body = buildFightFigure({
    THREE: T,
    glow,
    fighter: { ...fighter, nen: { ...fighter.nen, mode: 'zetsu' } },
  })
  const root = new T.Group()
  root.name = 'arena-roster-' + id
  root.add(body.root)
  body.root.traverse((node) => {
    if (node instanceof T.Mesh && !node.material.transparent) node.castShadow = true
  })
  function pose(b: Beat) {
    const progress = phase(fighter, b)
    const motion = fightBodyMotion({
      fighter,
      seconds: b.time,
      progress,
      hitZone: b.zone ? hitZone[b.zone] : 'torso',
    })
    body.animate(b.time, MODEL_POSES[fighter.pose], { motion })
    root.position.z = -b.wind * 0.075 - b.hurt * 0.11
    root.position.y = -Math.abs(b.slip) * 0.08
    root.rotation.z = 0.25 * b.slip
    root.rotation.x = (b.advancing ? 0.12 : -0.085) * b.pace + 0.13 * b.wind
  }
  return {
    id,
    root,
    pose,
    dispose: () => {
      root.removeFromParent()
      disposeMountedVisitHatsu(root)
      const used = new Set<T.Material>(materials.values())
      root.traverse((node) => {
        if (!(node instanceof T.Mesh)) return
        if (!node.geometry.userData.sharedHuman) node.geometry.dispose()
        if (Array.isArray(node.material)) node.material.forEach((m) => used.add(m))
        else used.add(node.material)
      })
      for (const mat of used) mat.dispose()
    },
  }
}
