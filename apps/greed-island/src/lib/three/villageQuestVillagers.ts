import { Color, type Group } from 'three'
import { fieldPedestrian, type PedestrianLook } from './tourPedestrian'

const villageLooks = [
  {
    id: 'village-quest-1',
    profile: {
      build: 'average',
      face: 'round',
      height: 0.96,
      hairStyle: 'bob',
      hair: 0x4e3a32,
      skin: 0xc99473,
      jacket: 0x6a825a,
      shirt: 0xe0d4b8,
      trousers: 0x494b3e,
    },
  },
  {
    id: 'village-quest-2',
    profile: {
      build: 'broad',
      face: 'square',
      height: 1.02,
      hairStyle: 'swept',
      hair: 0x64554c,
      skin: 0xd8b49a,
      jacket: 0x9e7951,
      shirt: 0xdec7a6,
      trousers: 0x56493f,
      signatures: ['moustache'],
    },
  },
  {
    id: 'village-quest-3',
    profile: {
      build: 'slim',
      face: 'narrow',
      height: 0.98,
      hairStyle: 'bun',
      hair: 0x372b2d,
      skin: 0x8f5d45,
      jacket: 0x6d8893,
      shirt: 0xd0dfd4,
      trousers: 0x414951,
    },
  },
] satisfies readonly PedestrianLook[]

const sickTint = new Color(0x7e777f)

export function villageQuestVillagers(root: Group, sick: boolean) {
  for (const [index, { id, profile }] of villageLooks.entries()) {
    const jacket = sick ? new Color(profile.jacket).lerp(sickTint, 0.68).getHex() : profile.jacket
    const villager = fieldPedestrian(jacket, index, {
      id,
      profile: { ...profile, jacket, expression: sick ? 'tired' : 'neutral' },
    })
    villager.root.position.set((index - 1) * 0.69, 0, index === 1 ? -0.07 : 0.21)
    villager.root.rotation.x = sick ? 0.15 : 0
    villager.animate({ stride: 0, speed: 0, yaw: 0, alert: sick }, 0)
    root.add(villager.root)
  }
}
