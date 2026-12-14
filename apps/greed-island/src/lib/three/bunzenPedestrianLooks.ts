import type { PedestrianLook } from './tourPedestrian'

export const bunzenResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'bunzen-walker-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.97,
      hairStyle: 'bun',
      hair: 0x4c3a31,
      skin: 0xc99473,
      jacket: 0x6b6757,
      shirt: 0xe6d6b8,
      trousers: 0x45473c,
      expression: 'neutral',
    },
  },
  {
    id: 'bunzen-walker-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.04,
      hairStyle: 'short',
      hair: 0x584a43,
      skin: 0xb8795d,
      jacket: 0x815747,
      shirt: 0xd8c6a9,
      trousers: 0x4b413a,
      expression: 'neutral',
      signatures: ['moustache'],
    },
  },
  {
    id: 'bunzen-walker-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1,
      hairStyle: 'curly',
      hair: 0x392d2b,
      skin: 0x8f5d45,
      jacket: 0x4c6267,
      shirt: 0xe0d5bd,
      trousers: 0x3e464c,
      expression: 'neutral',
    },
  },
]

export const bunzenRivalLooks: Partial<Record<string, PedestrianLook>> = {
  mael: {
    id: 'mael',
    profile: {
      build: 'slim',
      face: 'square',
      height: 1.02,
      hairStyle: 'swept',
      hair: 0x614133,
      skin: 0xd8b49a,
      jacket: 0x71694b,
      shirt: 0xc6d4c8,
      trousers: 0x4b4143,
      expression: 'neutral',
    },
  },
}
