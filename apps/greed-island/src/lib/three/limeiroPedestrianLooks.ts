import type { PedestrianLook } from './tourPedestrian'

export const limeiroResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'limeiro-walker-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.97,
      hairStyle: 'bob',
      hair: 0x4c3730,
      skin: 0xc99473,
      jacket: 0x866353,
      shirt: 0xe9d4b0,
      trousers: 0x52443c,
      expression: 'neutral',
    },
  },
  {
    id: 'limeiro-walker-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.03,
      hairStyle: 'short',
      hair: 0x50443e,
      skin: 0x8f5d45,
      jacket: 0x5b6961,
      shirt: 0xd8c9a7,
      trousers: 0x414941,
      expression: 'neutral',
      signatures: ['moustache'],
    },
  },
  {
    id: 'limeiro-walker-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.99,
      hairStyle: 'bun',
      hair: 0x322a34,
      skin: 0xb8795d,
      jacket: 0x6b5c6e,
      shirt: 0xe6d6c1,
      trousers: 0x494353,
      expression: 'neutral',
    },
  },
  {
    id: 'limeiro-walker-4',
    profile: {
      build: 'average',
      face: 'square',
      height: 1.01,
      hairStyle: 'curly',
      hair: 0x705048,
      skin: 0xd8b49a,
      jacket: 0x977758,
      shirt: 0xd9d7bf,
      trousers: 0x564738,
      expression: 'neutral',
    },
  },
]

export const limeiroRivalLooks: Partial<Record<string, PedestrianLook>> = {
  alix: {
    id: 'alix',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1.01,
      hairStyle: 'swept',
      hair: 0x3e302f,
      skin: 0xc99473,
      jacket: 0x496b66,
      shirt: 0xe3c7a8,
      trousers: 0x444153,
      expression: 'neutral',
      signatures: ['glasses-rectangular'],
    },
  },
}
