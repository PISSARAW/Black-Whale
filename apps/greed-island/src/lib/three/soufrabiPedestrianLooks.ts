import { castPedestrianLook } from './castPedestrianLook'
import type { PedestrianLook } from './tourPedestrian'

export const soufrabiResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'soufrabi-walker-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'bob',
      hair: 0x453731,
      skin: 0xb8795d,
      jacket: 0x4d6f7a,
      shirt: 0xe7d9bb,
      trousers: 0x3f5157,
      expression: 'neutral',
    },
  },
  {
    id: 'soufrabi-walker-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.03,
      hairStyle: 'short',
      hair: 0x625448,
      skin: 0xc99473,
      jacket: 0xa16f4d,
      shirt: 0xe1ceb2,
      trousers: 0x464e4a,
      expression: 'neutral',
      signatures: ['moustache'],
    },
  },
  {
    id: 'soufrabi-walker-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1,
      hairStyle: 'swept',
      hair: 0x2d2726,
      skin: 0x8f5d45,
      jacket: 0x67755d,
      shirt: 0xd8d1b3,
      trousers: 0x3d4d52,
      expression: 'neutral',
    },
  },
  {
    id: 'soufrabi-walker-4',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'ponytail',
      hair: 0x48312c,
      skin: 0xd8b49a,
      jacket: 0xa15948,
      shirt: 0xe3cbae,
      trousers: 0x54474f,
      expression: 'neutral',
    },
  },
]

export const soufrabiMarketLooks: readonly PedestrianLook[] = [
  {
    id: 'soufrabi-market-1',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.04,
      hairStyle: 'curly',
      hair: 0x554539,
      skin: 0xb8795d,
      jacket: 0x566255,
      shirt: 0xe1d5b9,
      trousers: 0x41494b,
      expression: 'neutral',
    },
  },
  {
    id: 'soufrabi-market-2',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.97,
      hairStyle: 'bun',
      hair: 0x312c29,
      skin: 0xe4c3a5,
      jacket: 0x9c503e,
      shirt: 0xe0d5c3,
      trousers: 0x48515b,
      expression: 'neutral',
    },
  },
]

export const soufrabiRivalLooks: Partial<Record<string, PedestrianLook>> = {
  gor: castPedestrianLook('gor', 'goreinu'),
}
