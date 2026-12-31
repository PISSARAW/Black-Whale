import * as THREE from 'three'
import {
  buildHumanFigure,
  type HumanFigure,
  type HumanLook,
} from '@black-whale/scene-kit/tour/humanFigure'
import {
  humanAnimationRig,
  type AnimatedHuman,
  type HumanPose,
} from '@black-whale/scene-kit/tour/humanAnimation'
import {
  hasLikeness,
  humanProfile,
  type HumanProfile,
} from '@black-whale/scene-kit/tour/humanProfiles'

export interface CostumeContext {
  model: HumanFigure
  rig: AnimatedHuman
  profile: HumanProfile
}

export interface VariantDesign {
  profile?: Partial<HumanProfile>
  decorate?: (context: CostumeContext) => void
}

export interface FounderDesign {
  id: string
  label: string
  child: VariantDesign
  older: VariantDesign
}

export interface SupportingDesign extends VariantDesign {
  id: string
  label: string
}

export type FounderAge = 'child' | 'older'

export interface CastModel extends CostumeContext {
  identity: string
  source: 'catalogue Tour' | 'rig Tour'
}

const materials = new Map<number, THREE.MeshBasicMaterial>()

function glow(colour: number, opacity: number) {
  if (opacity < 1) return new THREE.MeshBasicMaterial({ color: colour, opacity, transparent: true })
  let material = materials.get(colour)
  if (!material) {
    material = new THREE.MeshBasicMaterial({ color: colour })
    materials.set(colour, material)
  }
  return material
}

function apparition(identity: string, instance: string, pose: HumanPose): HumanLook {
  return {
    id: instance,
    kind: 'avatar',
    spaceId: 'meteor-city',
    tierId: 'meteor-city',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0x918471,
    hidden: false,
    stage: 0,
    human: { identity, role: 'witness', pose, aura: 'none' },
  }
}

interface FigureOptions {
  identity: string
  design: VariantDesign
  age?: FounderAge
  pose?: HumanPose
}

export function buildCastModel({ identity, design, age, pose = 'idle' }: FigureOptions): CastModel {
  const instance = age ? `meteor-city-${identity}-${age}` : `meteor-city-${identity}`
  const seen = apparition(identity, instance, pose)
  const base = humanProfile(seen)
  const profile: HumanProfile = {
    ...base,
    ...design.profile,
    frame: age ? (age === 'child' ? 'child' : 'adult') : (design.profile?.frame ?? base.frame),
  }
  const model = buildHumanFigure({ THREE, seen, profile, glow })
  const rig = humanAnimationRig(model.turns)
  if (!rig) throw new Error(`Rig Tour manquant pour ${identity}`)
  model.root.name = instance
  const context = { model, rig, profile }
  design.decorate?.(context)
  return { ...context, identity, source: hasLikeness(identity) ? 'catalogue Tour' : 'rig Tour' }
}

export function buildFounder(design: FounderDesign, age: FounderAge, pose?: HumanPose) {
  return buildCastModel({ identity: design.id, design: design[age], age, pose })
}

export function buildSupporting(design: SupportingDesign, pose?: HumanPose) {
  return buildCastModel({ identity: design.id, design, pose })
}
