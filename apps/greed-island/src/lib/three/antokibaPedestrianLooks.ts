import { streetThief } from '../cards/rivalAgenda'
import { castPedestrianLook } from './castPedestrianLook'
import type { PedestrianLook } from './tourPedestrian'

export const antokibaResidentLooks: readonly PedestrianLook[] = [
  {
    id: 'antokiba-walker-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'bob',
      hair: 0x4c3230,
      skin: 0xc99473,
      jacket: 0x743e38,
      shirt: 0xe9d5aa,
      trousers: 0x493d43,
      expression: 'neutral',
    },
  },
  {
    id: 'antokiba-walker-2',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 1.02,
      hairStyle: 'swept',
      hair: 0x302a2b,
      skin: 0x8f5d45,
      jacket: 0x50536b,
      shirt: 0xdcd3c0,
      trousers: 0x373a4b,
      expression: 'neutral',
    },
  },
  {
    id: 'antokiba-walker-3',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.01,
      hairStyle: 'curly',
      hair: 0x4d392f,
      skin: 0xd8b49a,
      jacket: 0xa06549,
      shirt: 0xdec6a1,
      trousers: 0x4d423a,
      expression: 'neutral',
    },
  },
  {
    id: 'antokiba-walker-4',
    profile: {
      build: 'average',
      face: 'narrow',
      height: 0.98,
      hairStyle: 'ponytail',
      hair: 0x5b473a,
      skin: 0xb8795d,
      jacket: 0x50654f,
      shirt: 0xdedbc3,
      trousers: 0x3e4543,
      expression: 'neutral',
    },
  },
]

export const antokibaArtisanLooks: readonly PedestrianLook[] = [
  {
    id: 'antokiba-artisan-1',
    profile: {
      build: 'average',
      face: 'square',
      height: 1.02,
      hairStyle: 'short',
      hair: 0x736353,
      skin: 0xd8b49a,
      jacket: 0x826850,
      trousers: 0x49443b,
      expression: 'neutral',
      signatures: ['glasses-rectangular'],
    },
  },
  {
    id: 'antokiba-artisan-2',
    profile: {
      build: 'slim',
      face: 'round',
      height: 0.96,
      hairStyle: 'bun',
      hair: 0x322827,
      skin: 0xc99473,
      jacket: 0x69556a,
      trousers: 0x444c4e,
      expression: 'neutral',
    },
  },
]

export const antokibaRivalLooks: Partial<Record<string, PedestrianLook>> = {
  lat: castPedestrianLook('lat', 'latarza'),
  [streetThief]: castPedestrianLook(streetThief, 'arka'),
}
