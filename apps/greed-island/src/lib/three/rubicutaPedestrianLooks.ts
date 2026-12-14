import type { PedestrianLook } from './tourPedestrian'

export const rubicutaResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'rubicuta-walker-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.97,
      hairStyle: 'ponytail',
      hair: 0x403431,
      skin: 0xc99473,
      jacket: 0x506157,
      shirt: 0xe7d9ba,
      trousers: 0x44483e,
      expression: 'neutral',
    },
  },
  {
    id: 'rubicuta-walker-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.04,
      hairStyle: 'short',
      hair: 0x60534b,
      skin: 0xb8795d,
      jacket: 0x84694a,
      shirt: 0xddc5a1,
      trousers: 0x4f453b,
      expression: 'neutral',
      signatures: ['moustache'],
    },
  },
  {
    id: 'rubicuta-walker-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1.01,
      hairStyle: 'swept',
      hair: 0x352d2d,
      skin: 0x8f5d45,
      jacket: 0x596778,
      shirt: 0xd7d1bb,
      trousers: 0x3e4552,
      expression: 'neutral',
    },
  },
  {
    id: 'rubicuta-walker-4',
    profile: {
      build: 'average',
      face: 'square',
      height: 0.99,
      hairStyle: 'curly',
      hair: 0x664737,
      skin: 0xd8b49a,
      jacket: 0x985d4c,
      shirt: 0xe2ceb6,
      trousers: 0x53463f,
      expression: 'neutral',
    },
  },
]

export const rubicutaTerraceLooks: readonly PedestrianLook[] = [
  {
    id: 'rubicuta-terrace-1',
    profile: {
      build: 'slim',
      face: 'round',
      height: 0.96,
      hairStyle: 'bun',
      hair: 0x514139,
      skin: 0xe4c3a5,
      jacket: 0xa1815d,
      shirt: 0xe9dbc6,
      trousers: 0x4a514b,
      expression: 'neutral',
      signatures: ['glasses-rectangular'],
    },
  },
]
