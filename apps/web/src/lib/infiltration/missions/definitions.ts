import type { MissionDefinition, MissionId, MissionSelection, MissionVariant } from './types'
import { seededRandom } from './random'

const commonWitnesses: MissionDefinition['witnesses'] = [
  { id: 'steward', spaceIndex: 2, social: true, usesEn: false, sight: 8, faction: 'royal-staff' },
  { id: 'guard', spaceIndex: 4, social: false, usesEn: false, sight: 9, faction: 'security' },
  {
    id: 'nenGuard',
    spaceIndex: 7,
    social: true,
    usesEn: true,
    sight: 11,
    faction: 'hunter-association',
  },
]

type VariantLayout = readonly [
  objective: number,
  decoy: number,
  witnessStarts: NonNullable<MissionVariant['witnessStarts']>,
]

function variants(prefix: string, layouts: readonly VariantLayout[]): MissionVariant[] {
  const letters = ['a', 'b', 'c'] as const
  const authorities = ['maintenance', 'security', 'service'] as const
  return layouts.map(([objectiveIndex, decoyIndex, witnessStarts], index) => ({
    id: prefix + '-' + letters[index],
    routeOffset: index,
    objectiveIndex,
    decoyIndex,
    authority: authorities[index],
    witnessStarts,
  }))
}

export const MISSIONS: Record<MissionId, MissionDefinition> = {
  'missing-report': {
    id: 'missing-report',
    terrain: 'tserriednich',
    duration: 10 * 60,
    witnesses: commonWitnesses,
    teaching: ['movement', 'vision', 'sound', 'social', 'nen', 'traces', 'hatsu'],
    objectives: [
      { id: 'copy-report', kind: 'copy', required: true },
      { id: 'confirm-author', kind: 'identify', required: false },
      { id: 'extract', kind: 'extract', required: true },
    ],
    variants: variants('report', [
      [7, 5, [2, 4, 7]],
      [6, 7, [3, 5, 6]],
      [5, 6, [4, 7, 3]],
    ]),
  },
  courier: {
    id: 'courier',
    terrain: 'tubeppa',
    duration: 15 * 60,
    witnesses: commonWitnesses,
    teaching: ['vision', 'sound', 'social', 'hatsu'],
    objectives: [
      { id: 'follow-courier', kind: 'follow', required: true },
      { id: 'identify-recipient', kind: 'identify', required: true },
      { id: 'extract', kind: 'extract', required: true },
    ],
    variants: variants('courier', [
      [4, 2, [2, 5, 6]],
      [6, 2, [2, 7, 4]],
      [2, 3, [3, 4, 7]],
    ]),
  },
  'listening-device': {
    id: 'listening-device',
    terrain: 'tserriednich',
    duration: 12 * 60,
    witnesses: commonWitnesses,
    teaching: ['sound', 'social', 'traces', 'nen'],
    objectives: [
      { id: 'plant-device', kind: 'plant', required: true },
      { id: 'rich-placement', kind: 'identify', required: false, secret: true },
      { id: 'extract', kind: 'extract', required: true },
    ],
    variants: variants('listening', [
      [5, 4, [2, 6, 7]],
      [4, 3, [5, 2, 7]],
      [6, 5, [4, 3, 2]],
    ]),
  },
  'compromised-shift': {
    id: 'compromised-shift',
    terrain: 'tubeppa',
    duration: 16 * 60,
    witnesses: commonWitnesses,
    teaching: ['social', 'traces', 'nen', 'hatsu'],
    objectives: [
      { id: 'perform-duty', kind: 'duty', required: false },
      { id: 'replace-register', kind: 'copy', required: true },
      { id: 'extract', kind: 'extract', required: true },
    ],
    variants: variants('shift', [
      [3, 2, [4, 6, 7]],
      [2, 1, [5, 3, 4]],
      [4, 5, [6, 2, 3]],
    ]),
  },
  'impossible-witness': {
    id: 'impossible-witness',
    terrain: 'tserriednich',
    duration: 18 * 60,
    witnesses: commonWitnesses,
    teaching: ['social', 'vision', 'sound', 'traces'],
    objectives: [
      { id: 'gain-trust', kind: 'trust', required: true },
      { id: 'escort-witness', kind: 'escort', required: true },
      { id: 'false-narrative', kind: 'plant', required: false, secret: true },
      { id: 'extract', kind: 'extract', required: true },
    ],
    variants: variants('witness', [
      [6, 4, [6, 3, 7]],
      [5, 7, [5, 3, 4]],
      [7, 2, [7, 4, 6]],
    ]),
  },
  'three-princes': {
    id: 'three-princes',
    terrain: 'tubeppa',
    duration: 20 * 60,
    witnesses: commonWitnesses,
    teaching: ['social', 'nen', 'traces', 'hatsu'],
    objectives: [
      { id: 'place-sources', kind: 'plant', required: true },
      { id: 'assess-intelligence', kind: 'identify', required: true },
      { id: 'extract', kind: 'extract', required: true },
    ],
    variants: variants('princes', [
      [6, 3, [2, 4, 7]],
      [5, 7, [3, 4, 6]],
      [4, 2, [6, 3, 7]],
    ]),
  },
}

export function selectMission(id: MissionId, seed: number, variantId?: string): MissionSelection {
  const definition = MISSIONS[id]
  const variant =
    variantId === undefined
      ? definition.variants[seededRandom(seed).integer(definition.variants.length)]
      : definition.variants.find((entry) => entry.id === variantId)
  if (!variant) throw new RangeError(`Unknown infiltration variant ${variantId} for ${id}`)
  return { definition, variant, seed }
}
