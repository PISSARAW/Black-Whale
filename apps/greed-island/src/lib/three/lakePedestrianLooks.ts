import type { PedestrianLook } from './tourPedestrian'

export const lakeResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'lake-walker-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.95,
      hairStyle: 'bob',
      hair: 0x493229,
      skin: 0xb8795d,
      jacket: 0x77866e,
      shirt: 0xdfddbd,
      trousers: 0x484739,
      expression: 'neutral',
    },
  },
  {
    id: 'lake-walker-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.02,
      hairStyle: 'short',
      hair: 0x564f45,
      skin: 0xd8b49a,
      jacket: 0x91724f,
      shirt: 0xd1bb93,
      trousers: 0x424e52,
      expression: 'neutral',
    },
  },
  {
    id: 'lake-walker-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.97,
      hairStyle: 'bun',
      hair: 0x28272c,
      skin: 0xc99473,
      jacket: 0x637689,
      shirt: 0xd9d4c6,
      trousers: 0x394550,
      expression: 'neutral',
    },
  },
]

export const lakeRivalLooks: Partial<Record<string, PedestrianLook>> = {
  iris: {
    id: 'iris',
    profile: {
      build: 'slim',
      face: 'round',
      height: 0.96,
      hairStyle: 'ponytail',
      hair: 0x432d3f,
      skin: 0xe4c3a5,
      jacket: 0x795973,
      shirt: 0xead8cd,
      trousers: 0x3b4056,
      expression: 'neutral',
    },
  },
  remi: {
    id: 'remi',
    profile: {
      build: 'average',
      face: 'square',
      height: 1.02,
      hairStyle: 'curly',
      hair: 0x382d22,
      skin: 0xc99473,
      jacket: 0x526554,
      shirt: 0xd6c6a1,
      trousers: 0x464134,
      expression: 'neutral',
    },
  },
}
