import type { PedestrianLook } from './tourPedestrian'

export const portResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'port-walker-1',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.03,
      hairStyle: 'short',
      hair: 0x564744,
      skin: 0xb8795d,
      jacket: 0x586c75,
      shirt: 0xdedbc8,
      trousers: 0x374852,
      expression: 'neutral',
      signatures: ['moustache'],
    },
  },
  {
    id: 'port-walker-2',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'ponytail',
      hair: 0x422d2b,
      skin: 0xc99473,
      jacket: 0x955c43,
      shirt: 0xe7d2ab,
      trousers: 0x54443b,
      expression: 'neutral',
    },
  },
  {
    id: 'port-walker-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1.01,
      hairStyle: 'swept',
      hair: 0x372e30,
      skin: 0x8f5d45,
      jacket: 0x656c54,
      shirt: 0xd6d8bf,
      trousers: 0x404b48,
      expression: 'neutral',
    },
  },
  {
    id: 'port-walker-4',
    profile: {
      build: 'average',
      face: 'square',
      height: 0.99,
      hairStyle: 'curly',
      hair: 0x6a4835,
      skin: 0xd8b49a,
      jacket: 0x837055,
      shirt: 0xddd0b8,
      trousers: 0x4c4947,
      expression: 'neutral',
    },
  },
]

export const portQuayLooks: readonly PedestrianLook[] = [
  {
    id: 'port-quay-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.97,
      hairStyle: 'bun',
      hair: 0x483733,
      skin: 0xe4c3a5,
      jacket: 0x516976,
      shirt: 0xe9d8bd,
      trousers: 0x403f46,
      expression: 'neutral',
      signatures: ['glasses-rectangular'],
    },
  },
  {
    id: 'port-quay-2',
    profile: {
      build: 'slim',
      face: 'round',
      height: 1,
      hairStyle: 'bob',
      hair: 0x392c2e,
      skin: 0x8f5d45,
      jacket: 0x86503d,
      shirt: 0xc9d6cb,
      trousers: 0x47535b,
      expression: 'neutral',
    },
  },
]

export const portRivalLooks: Partial<Record<string, PedestrianLook>> = {
  noe: {
    id: 'noe',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1.02,
      hairStyle: 'curtain',
      hair: 0x5c493e,
      skin: 0xd8b49a,
      jacket: 0x4a697c,
      shirt: 0xe2cdb0,
      trousers: 0x3e4659,
      expression: 'neutral',
    },
  },
}
