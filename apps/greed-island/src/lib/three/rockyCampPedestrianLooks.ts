import type { PedestrianLook } from './tourPedestrian'

export const rockyCampResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'rocky-camper-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'ponytail',
      hair: 0x46362d,
      skin: 0xc99473,
      jacket: 0x87724f,
      shirt: 0xddd0ac,
      trousers: 0x49483c,
      expression: 'neutral',
    },
  },
  {
    id: 'rocky-camper-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.04,
      hairStyle: 'short',
      hair: 0x53463f,
      skin: 0xb8795d,
      jacket: 0x7f5a43,
      shirt: 0xd7c1a8,
      trousers: 0x52463f,
      expression: 'neutral',
      signatures: ['moustache'],
    },
  },
  {
    id: 'rocky-camper-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.98,
      hairStyle: 'curly',
      hair: 0x372d2a,
      skin: 0x8f5d45,
      jacket: 0x5a6c76,
      shirt: 0xced8ce,
      trousers: 0x464956,
      expression: 'neutral',
    },
  },
]

export const rockyCampRivalLooks: Partial<Record<string, PedestrianLook>> = {
  nils: {
    id: 'nils',
    profile: {
      build: 'average',
      face: 'narrow',
      height: 1.02,
      hairStyle: 'swept',
      hair: 0x695440,
      skin: 0xd8b49a,
      jacket: 0x5e7184,
      shirt: 0xe7d2ab,
      trousers: 0x404b56,
      expression: 'neutral',
      signatures: ['glasses-rectangular'],
    },
  },
}
