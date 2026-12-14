import type { PedestrianLook } from './tourPedestrian'

export const doriasResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'dorias-walker-1',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.99,
      hairStyle: 'bob',
      hair: 0x392c34,
      skin: 0xc99473,
      jacket: 0x694653,
      shirt: 0xe7d3c4,
      trousers: 0x3e3542,
      expression: 'neutral',
    },
  },
  {
    id: 'dorias-walker-2',
    profile: {
      build: 'average',
      face: 'square',
      height: 1.04,
      hairStyle: 'swept',
      hair: 0x4c433b,
      skin: 0x8f5d45,
      jacket: 0x46536a,
      shirt: 0xd7cdc1,
      trousers: 0x373f4c,
      expression: 'neutral',
      signatures: ['glasses-rectangular'],
    },
  },
  {
    id: 'dorias-walker-3',
    profile: {
      build: 'broad',
      face: 'round',
      height: 0.98,
      hairStyle: 'curly',
      hair: 0x623f32,
      skin: 0xd8b49a,
      jacket: 0x87694f,
      shirt: 0xe4cfad,
      trousers: 0x4b4240,
      expression: 'neutral',
    },
  },
  {
    id: 'dorias-walker-4',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'ponytail',
      hair: 0x2d2925,
      skin: 0xb8795d,
      jacket: 0x566253,
      shirt: 0xcdd4b9,
      trousers: 0x3e4942,
      expression: 'neutral',
    },
  },
]

export const doriasBoulevardLooks: readonly PedestrianLook[] = [
  {
    id: 'dorias-boulevard-1',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.03,
      hairStyle: 'short',
      hair: 0x5d5552,
      skin: 0xc99473,
      jacket: 0x513b52,
      shirt: 0xe0c094,
      trousers: 0x39343e,
      expression: 'neutral',
      signatures: ['moustache'],
    },
  },
  {
    id: 'dorias-boulevard-2',
    profile: {
      build: 'slim',
      face: 'round',
      height: 0.95,
      hairStyle: 'bun',
      hair: 0x412c2a,
      skin: 0xe4c3a5,
      jacket: 0x77627d,
      shirt: 0xe9d9c6,
      trousers: 0x4d404f,
      expression: 'neutral',
    },
  },
]

export const doriasPavilionLooks: readonly PedestrianLook[] = [
  {
    id: 'dorias-pavilion-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.97,
      hairStyle: 'curly',
      hair: 0x3f3531,
      skin: 0x8f5d45,
      jacket: 0x70624a,
      shirt: 0xe1d2b1,
      trousers: 0x45473c,
      expression: 'neutral',
    },
  },
  {
    id: 'dorias-pavilion-2',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1.01,
      hairStyle: 'curtain',
      hair: 0x7b563d,
      skin: 0xd8b49a,
      jacket: 0x4b625b,
      shirt: 0xd6d6c3,
      trousers: 0x3f4b52,
      expression: 'neutral',
    },
  },
]
