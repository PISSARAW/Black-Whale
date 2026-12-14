import { castPedestrianLook } from './castPedestrianLook'
import type { PedestrianLook } from './tourPedestrian'

export const aiaiResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'aiai-walker-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'bob',
      hair: 0x493237,
      skin: 0xc99473,
      jacket: 0x935e69,
      shirt: 0xf0d4c6,
      trousers: 0x4e3e52,
      expression: 'neutral',
    },
  },
  {
    id: 'aiai-walker-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.03,
      hairStyle: 'swept',
      hair: 0x4c3b32,
      skin: 0xb8795d,
      jacket: 0x69715a,
      shirt: 0xf0dfbb,
      trousers: 0x47483f,
      expression: 'neutral',
    },
  },
  {
    id: 'aiai-walker-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.98,
      hairStyle: 'ponytail',
      hair: 0x332732,
      skin: 0x8f5d45,
      jacket: 0x7b668f,
      shirt: 0xe7d2c8,
      trousers: 0x4a415f,
      expression: 'neutral',
    },
  },
  {
    id: 'aiai-walker-4',
    profile: {
      build: 'average',
      face: 'square',
      height: 1.01,
      hairStyle: 'curly',
      hair: 0x6a4838,
      skin: 0xd8b49a,
      jacket: 0x9d795f,
      shirt: 0xd6dfc3,
      trousers: 0x514638,
      expression: 'neutral',
    },
  },
]

export const aiaiArcadeLooks: readonly PedestrianLook[] = [
  {
    id: 'aiai-arcade-1',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1.02,
      hairStyle: 'short',
      hair: 0x5f4e48,
      skin: 0xe4c3a5,
      jacket: 0x79435d,
      shirt: 0xe8c5b7,
      trousers: 0x49373d,
      expression: 'neutral',
      signatures: ['glasses-rectangular'],
    },
  },
]

export const aiaiFlowerSquareLooks: readonly PedestrianLook[] = [
  {
    id: 'aiai-flower-square-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'bun',
      hair: 0x543b36,
      skin: 0xd8b49a,
      jacket: 0x9e6257,
      shirt: 0xf0d9b8,
      trousers: 0x52604b,
      expression: 'neutral',
    },
  },
  {
    id: 'aiai-flower-square-2',
    profile: {
      build: 'slim',
      face: 'round',
      height: 0.99,
      hairStyle: 'curtain',
      hair: 0x382f2f,
      skin: 0x8f5d45,
      jacket: 0x667866,
      shirt: 0xe7c2cf,
      trousers: 0x474052,
      expression: 'neutral',
    },
  },
]

export const aiaiRivalLooks: Partial<Record<string, PedestrianLook>> = {
  his: castPedestrianLook('his', 'hisoka-morow'),
}
