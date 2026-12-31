import { guardForVariant } from './combatProperties'
import type { FighterMoveset, MoveCategory, MoveTuning } from './movesetTypes'
import { techniqueContract } from './techniqueCatalogue'
import type { AttackKind, AttackVariant, FighterId, MoveSlot } from './types'

export const MOVE_SLOTS: readonly MoveSlot[] = [
  'standingLight',
  'standingHeavy',
  'lowLight',
  'lowHeavy',
  'airLight',
  'airHeavy',
  'forwardLight',
  'forwardHeavy',
  'backHeavy',
  'neutralSpecial',
  'forwardSpecial',
  'downSpecial',
  'backSpecial',
  'throw',
  'finisher',
]

export interface MovesetSpec {
  fighterId: FighterId
  mechanic: readonly [string, string]
  finisherCondition: readonly [string, string]
  labels: readonly string[]
  speed: number
  power: number
  reach: number
  combos: readonly (readonly MoveSlot[])[]
}

interface MoveTemplate {
  category: MoveCategory
  kind: AttackKind
  variant: AttackVariant
  input: string
  auraCost: number
  tuning: MoveTuning
}

export function buildMoveset(spec: MovesetSpec): FighterMoveset {
  if (spec.labels.length !== MOVE_SLOTS.length)
    throw new Error(`Invalid moveset: ${spec.fighterId}`)
  const routes = cancelRoutes(spec.combos)
  const moves = MOVE_SLOTS.map((slot, index) => {
    const template = TEMPLATES[slot]
    const [nameFr, nameEn] = splitLabel(spec.labels[index])
    const move = {
      id: moveId(spec.fighterId, slot),
      slot,
      ...template,
      nameFr,
      nameEn,
      guard: guardForVariant(template.variant),
      cancelOnBlockInto: [],
      canHitDowned: false,
      reversalInvulnerableFrames: 0,
      tuning: tune(template.tuning, spec),
      cancelInto: (routes.get(slot) ?? []).map((target) => moveId(spec.fighterId, target)),
    }
    return { ...move, canon: techniqueContract(move) }
  })
  return {
    fighterId: spec.fighterId,
    mechanicFr: spec.mechanic[0],
    mechanicEn: spec.mechanic[1],
    finisherConditionFr: spec.finisherCondition[0],
    finisherConditionEn: spec.finisherCondition[1],
    moves,
    combos: spec.combos.map((route) => route.map((slot) => moveId(spec.fighterId, slot))),
  }
}

export const moveId = (fighterId: FighterId, slot: MoveSlot): string => `${fighterId}:${slot}`

function splitLabel(label: string): [string, string] {
  const [nameFr, nameEn] = label.split('|')
  return [nameFr, nameEn ?? nameFr]
}

function tune(base: MoveTuning, spec: MovesetSpec): MoveTuning {
  return {
    ...base,
    startup: Math.max(2, Math.round(base.startup * spec.speed)),
    recovery: Math.max(4, Math.round(base.recovery * spec.speed)),
    damage: Math.round(base.damage * spec.power * 10) / 10,
    reach: base.reach + spec.reach,
  }
}

function cancelRoutes(combos: MovesetSpec['combos']): Map<MoveSlot, MoveSlot[]> {
  const routes = new Map<MoveSlot, MoveSlot[]>()
  for (const combo of combos) {
    combo.slice(0, -1).forEach((slot, index) => {
      const targets = routes.get(slot) ?? []
      const target = combo[index + 1]
      if (!targets.includes(target)) targets.push(target)
      routes.set(slot, targets)
    })
  }
  return routes
}

const box = (reach: number, bottom: number, top: number) => ({ reach, bottom, top })
interface TuningSpec {
  frames: readonly [startup: number, active: number, recovery: number]
  damage: number
  impact: readonly [hitstun: number, hitstop: number, knockback: number]
  shape: ReturnType<typeof box>
  zones: readonly [MoveTuning['targetZone'], MoveTuning['auraZone']]
}

function tuning({ frames, damage, impact, shape, zones }: TuningSpec): MoveTuning {
  return {
    startup: frames[0],
    active: frames[1],
    recovery: frames[2],
    damage,
    hitstun: impact[0],
    blockstun: Math.max(5, impact[0] - 5),
    hitstop: impact[1],
    knockback: impact[2],
    lunge: Math.min(1.8, shape.reach / 10),
    ...shape,
    targetZone: zones[0],
    auraZone: zones[1],
  }
}

const TEMPLATES: Record<MoveSlot, MoveTemplate> = {
  standingLight: {
    category: 'normal',
    kind: 'light',
    variant: 'standing',
    input: 'J',
    auraCost: 0,
    tuning: tuning({
      frames: [4, 3, 8],
      damage: 6,
      impact: [14, 3, 1.2],
      shape: box(7, 5, 11),
      zones: ['head', 'hands'],
    }),
  },
  standingHeavy: {
    category: 'normal',
    kind: 'heavy',
    variant: 'standing',
    input: 'K',
    auraCost: 0,
    tuning: tuning({
      frames: [9, 4, 15],
      damage: 11,
      impact: [19, 9, 2.6],
      shape: box(9, 2, 10),
      zones: ['torso', 'hands'],
    }),
  },
  lowLight: {
    category: 'normal',
    kind: 'light',
    variant: 'low',
    input: '↓ + J',
    auraCost: 0,
    tuning: tuning({
      frames: [5, 3, 10],
      damage: 5,
      impact: [13, 3, 1],
      shape: box(7, 0, 4.5),
      zones: ['feet', 'feet'],
    }),
  },
  lowHeavy: {
    category: 'normal',
    kind: 'heavy',
    variant: 'low',
    input: '↓ + K',
    auraCost: 0,
    tuning: tuning({
      frames: [10, 4, 18],
      damage: 9,
      impact: [20, 9, 3.2],
      shape: box(10, 0, 4.5),
      zones: ['feet', 'feet'],
    }),
  },
  airLight: {
    category: 'normal',
    kind: 'light',
    variant: 'air',
    input: 'air + J',
    auraCost: 0,
    tuning: tuning({
      frames: [4, 4, 9],
      damage: 6,
      impact: [15, 3, 1.4],
      shape: box(7, -5, 5),
      zones: ['head', 'hands'],
    }),
  },
  airHeavy: {
    category: 'normal',
    kind: 'heavy',
    variant: 'air',
    input: 'air + K',
    auraCost: 0,
    tuning: tuning({
      frames: [8, 5, 17],
      damage: 12,
      impact: [22, 10, 3.8],
      shape: box(9, -5, 5),
      zones: ['head', 'feet'],
    }),
  },
  forwardLight: {
    category: 'command',
    kind: 'light',
    variant: 'standing',
    input: '→ + J',
    auraCost: 0,
    tuning: tuning({
      frames: [7, 3, 12],
      damage: 8,
      impact: [17, 4, 1.8],
      shape: box(9, 3, 10),
      zones: ['hands', 'hands'],
    }),
  },
  forwardHeavy: {
    category: 'command',
    kind: 'heavy',
    variant: 'standing',
    input: '→ + K',
    auraCost: 0,
    tuning: tuning({
      frames: [14, 5, 20],
      damage: 15,
      impact: [24, 11, 4.2],
      shape: box(12, 2, 11),
      zones: ['torso', 'feet'],
    }),
  },
  backHeavy: {
    category: 'command',
    kind: 'heavy',
    variant: 'standing',
    input: '← + K',
    auraCost: 0,
    tuning: tuning({
      frames: [11, 4, 16],
      damage: 10,
      impact: [21, 9, 3],
      shape: box(8, 4, 12),
      zones: ['head', 'hands'],
    }),
  },
  neutralSpecial: {
    category: 'special',
    kind: 'special',
    variant: 'standing',
    input: 'L',
    auraCost: 40,
    tuning: tuning({
      frames: [13, 5, 22],
      damage: 16,
      impact: [25, 9, 4],
      shape: box(16, 3, 11),
      zones: ['torso', 'hands'],
    }),
  },
  forwardSpecial: {
    category: 'special',
    kind: 'special',
    variant: 'standing',
    input: '→ + L',
    auraCost: 24,
    tuning: tuning({
      frames: [10, 5, 19],
      damage: 13,
      impact: [22, 7, 3.5],
      shape: box(19, 2, 11),
      zones: ['torso', 'hands'],
    }),
  },
  downSpecial: {
    category: 'special',
    kind: 'special',
    variant: 'low',
    input: '↓ + L',
    auraCost: 20,
    tuning: tuning({
      frames: [8, 4, 18],
      damage: 11,
      impact: [20, 6, 2.8],
      shape: box(13, 0, 5),
      zones: ['feet', 'feet'],
    }),
  },
  backSpecial: {
    category: 'special',
    kind: 'special',
    variant: 'standing',
    input: '← + L',
    auraCost: 28,
    tuning: tuning({
      frames: [16, 6, 20],
      damage: 14,
      impact: [24, 8, 3],
      shape: box(14, 3, 12),
      zones: ['head', 'hands'],
    }),
  },
  throw: {
    category: 'throw',
    kind: 'heavy',
    variant: 'throw',
    input: 'O',
    auraCost: 0,
    tuning: tuning({
      frames: [7, 2, 24],
      damage: 14,
      impact: [30, 8, 7],
      shape: box(6, 0, 10),
      zones: ['torso', 'hands'],
    }),
  },
  finisher: {
    category: 'finisher',
    kind: 'special',
    variant: 'standing',
    input: 'H',
    auraCost: 55,
    tuning: tuning({
      frames: [24, 8, 34],
      damage: 34,
      impact: [38, 14, 8],
      shape: box(23, 0, 12),
      zones: ['torso', 'hands'],
    }),
  },
}
