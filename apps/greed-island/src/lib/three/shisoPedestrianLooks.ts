import type { PedestrianLook } from './tourPedestrian'

export const shisoResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'shiso-walker-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'ponytail',
      hair: 0x4c382d,
      skin: 0xc99473,
      jacket: 0x8e6550,
      shirt: 0xe6d4ad,
      trousers: 0x4d483c,
      expression: 'neutral',
    },
  },
  {
    id: 'shiso-walker-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.03,
      hairStyle: 'short',
      hair: 0x554b41,
      skin: 0xb8795d,
      jacket: 0x656c82,
      shirt: 0xdfd7c0,
      trousers: 0x414653,
      expression: 'neutral',
      signatures: ['moustache'],
    },
  },
  {
    id: 'shiso-walker-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.99,
      hairStyle: 'curly',
      hair: 0x352a26,
      skin: 0x8f5d45,
      jacket: 0x647543,
      shirt: 0xddc69c,
      trousers: 0x4c4438,
      expression: 'neutral',
    },
  },
]
