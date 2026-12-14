import { sorenProfile } from './sorenLook'
import { castPedestrianLook } from './castPedestrianLook'
import type { PedestrianLook } from './tourPedestrian'

export const masadoraResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'masadora-walker-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'bob',
      hair: 0x42353f,
      skin: 0xc99473,
      jacket: 0x556985,
      shirt: 0xe7d9bb,
      trousers: 0x3e4655,
      expression: 'neutral',
    },
  },
  {
    id: 'masadora-walker-2',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1.03,
      hairStyle: 'curly',
      hair: 0x4c2b24,
      skin: 0xb8795d,
      jacket: 0x796182,
      shirt: 0xdcd3c9,
      trousers: 0x40344b,
      expression: 'neutral',
    },
  },
  {
    id: 'masadora-walker-3',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.01,
      hairStyle: 'short',
      hair: 0x3c3934,
      skin: 0xd8b49a,
      jacket: 0x8e7359,
      shirt: 0xe0cfb7,
      trousers: 0x484534,
      expression: 'neutral',
    },
  },
  {
    id: 'masadora-walker-4',
    profile: {
      build: 'average',
      face: 'narrow',
      height: 0.97,
      hairStyle: 'bun',
      hair: 0x262323,
      skin: 0x8f5d45,
      jacket: 0x577366,
      shirt: 0xd1dfc5,
      trousers: 0x384750,
      expression: 'neutral',
    },
  },
]

export const masadoraBinderLooks: readonly PedestrianLook[] = [
  {
    id: 'masadora-binder-1',
    profile: {
      build: 'average',
      hairStyle: 'swept',
      hair: 0x53463b,
      skin: 0xe4c3a5,
      jacket: 0x9b694c,
      trousers: 0x584b3f,
      expression: 'neutral',
      signatures: ['glasses-rectangular'],
    },
  },
  {
    id: 'masadora-binder-2',
    profile: {
      build: 'slim',
      face: 'round',
      hairStyle: 'ponytail',
      hair: 0x331d1e,
      skin: 0xb8795d,
      jacket: 0x546d6b,
      trousers: 0x4f4b65,
      expression: 'neutral',
    },
  },
]

export const masadoraRivalLooks: Partial<Record<string, PedestrianLook>> = {
  mot: castPedestrianLook('mot', 'motaricke'),
  tsz: castPedestrianLook('tsz', 'tsezguerra-tsezugera'),
  barry: castPedestrianLook('barry', 'barry'),
  rod: castPedestrianLook('rod', 'rodriot'),
  kess: castPedestrianLook('kess', 'kess'),
  nara: {
    id: 'nara',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.96,
      hairStyle: 'long',
      hair: 0x3a2831,
      skin: 0xc99473,
      jacket: 0x805660,
      shirt: 0xe0c2ae,
      trousers: 0x454451,
      expression: 'neutral',
    },
  },
  soren: { id: 'soren', profile: sorenProfile },
}
