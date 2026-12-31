import * as THREE from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import {
  humanAnimationRig,
  type HumanMotion,
  type HumanPose,
} from '@black-whale/scene-kit/tour/humanAnimation'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { improveFightFace } from '@black-whale/scene-kit/tour/fightFaceReadability'
import { improveFightBodyReadability } from '@black-whale/scene-kit/tour/fightBodyReadability'
import { addFightRosterFinish } from '@black-whale/clash/fightRosterFinish'
import { createVictoryCard } from '$lib/fighting/victory/card'
import { EXPRESSION_REST, type ExpressionPose } from '@black-whale/scene-kit/tour/expressions/types'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { point } from './stage'
import { propGun } from './props'

const materials = new Map<number, THREE.MeshBasicMaterial>()
function glow(colour: number, opacity: number) {
  const material = materials.get(colour)
  if (material && opacity === 1) return material
  const made = new THREE.MeshBasicMaterial({ color: colour, opacity, transparent: opacity < 1 })
  if (opacity === 1) materials.set(colour, made)
  return made
}

export function filmActor(
  id: string,
  scene: THREE.Scene,
  options: {
    room: string
    pose?: HumanPose
    unmasked?: boolean
    extra?: string
    guard?: boolean
    training?: boolean
    bonolenovDisguise?: NonNullable<HumanLook['human']>['bonolenovDisguise']
  },
) {
  const seen: HumanLook = {
    id: options.extra ?? id,
    kind: 'avatar',
    spaceId: options.room,
    tierId: 'tier-1',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xb49d89,
    stage: 0,
    hidden: false,
    human: {
      identity: id,
      role: options.guard ? 'guard' : 'witness',
      pose: options.pose ?? 'idle',
      unmasked: options.unmasked,
      bonolenovDisguise: options.bonolenovDisguise,
      aura: 'none',
    },
  }
  const base = humanProfile(seen)
  const profile =
    options.unmasked && id === 'prince-tserriednich'
      ? {
          ...base,
          clothing: 'suit' as const,
          jacket: options.training ? 0xd6cfba : 0x55515a,
          shirt: 0xe9dec8,
        }
      : base
  const model = buildHumanFigure({ THREE, seen, glow, profile })
  improveFightBodyReadability(model.root)
  improveFightFace(model, profile)
  addFightRosterFinish({ THREE, model, profile })
  const rig = humanAnimationRig(model.turns)!
  if (options.training) trainingClothes(rig, profile.skin)
  const mouth = rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined
  const faceRig = createExpressionFace({ THREE, head: rig.head, skin: profile.skin, mouth })
  scene.add(model.root)
  return {
    ...model,
    rig,
    face(seconds: number, pose: Partial<ExpressionPose>) {
      drawExpressionFace(faceRig, { ...EXPRESSION_REST, ...pose }, seconds)
    },
    play(
      seconds: number,
      pose?: HumanPose,
      acting?: HumanMotion | { motion: HumanMotion; strideClock: number },
    ) {
      model.animate(seconds, pose, typeof acting === 'function' ? { motion: acting } : acting)
    },
  }
}

function trainingClothes(rig: NonNullable<ReturnType<typeof humanAnimationRig>>, skin: number) {
  const ivory = new THREE.MeshStandardMaterial({ color: 0xd6cfba, roughness: 0.92 })
  const flesh = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.77 })
  for (const name of ['jacket-panel-left', 'jacket-panel-right']) {
    const layer = rig.figure.getObjectByName(name)
    if (layer) layer.visible = false
  }
  const torso = rig.figure.getObjectByName('torso')
  torso?.traverse((part) => {
    if (part instanceof THREE.Mesh && part.material instanceof THREE.MeshBasicMaterial)
      part.material = ivory
  })
  for (const arm of rig.arms) {
    arm.traverse((item) => {
      if (item instanceof THREE.Mesh && !item.name.includes('outline')) item.material = flesh
    })
  }
}

export type Actor = ReturnType<typeof filmActor>
export const mix = THREE.MathUtils.lerp
export const ease = (t: number, start: number, finish: number) =>
  THREE.MathUtils.smoothstep(t, start, finish)
export const peak = (t: number, [start, hit, end]: readonly [number, number, number]) =>
  ease(t, start, hit) * (1 - ease(t, hit, end))

export function cardInHand(actor: Actor) {
  const card = createVictoryCard()
  card.scale.setScalar(0.69)
  const hand = actor.joints.hands[1]
  // Local to the real wrist, so the card follows the same action in both versions.
  hand.add(card)
  card.position.set(0, -0.083, 0.038)
  card.rotation.set(-0.51, 0.48, -0.48)
  return card
}

export function pistolInHand(actor: Actor, long = false) {
  const pistol = propGun(long)
  actor.joints.hands[1].add(pistol)
  pistol.rotation.x = -0.39
  return pistol
}

export function eyeTarget(actor: Actor, lift = 0) {
  return actor.rig.head.getWorldPosition(point()).add(point(0, lift, 0))
}
