import type { PedestrianLook } from './tourPedestrian'

export const banditResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'bandit-villager-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'bun',
      hair: 0x4a3a33,
      skin: 0xc99473,
      jacket: 0x6c7774,
      shirt: 0xd7cfb6,
      trousers: 0x494941,
      expression: 'neutral',
    },
  },
  {
    id: 'bandit-villager-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.03,
      hairStyle: 'short',
      hair: 0x60534b,
      skin: 0xb8795d,
      jacket: 0x676355,
      shirt: 0xd6c6ab,
      trousers: 0x4e443d,
      expression: 'neutral',
      signatures: ['moustache'],
    },
  },
  {
    id: 'bandit-villager-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.98,
      hairStyle: 'curly',
      hair: 0x382c29,
      skin: 0x8f5d45,
      jacket: 0x736a73,
      shirt: 0xdfd5c3,
      trousers: 0x49424f,
      expression: 'neutral',
    },
  },
]

export const banditRivalLooks: Partial<Record<string, PedestrianLook>> = {
  lise: {
    id: 'lise',
    profile: {
      build: 'average',
      face: 'round',
      height: 1,
      hairStyle: 'ponytail',
      hair: 0x51352d,
      skin: 0xd8b49a,
      jacket: 0x92674e,
      shirt: 0xe7d8b8,
      trousers: 0x414c48,
      expression: 'neutral',
    },
  },
}
