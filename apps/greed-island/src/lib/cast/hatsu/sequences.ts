import type { CastCharacter } from '../types'

export type Gesture =
  'punch' | 'throw' | 'reach' | 'raise' | 'pray' | 'wind' | 'spin' | 'flute' | 'listen' | 'brace'
export type EffectKind =
  | 'impact'
  | 'shot'
  | 'blade'
  | 'lightning'
  | 'cookie'
  | 'whiteGorilla'
  | 'blackGorilla'
  | 'gum'
  | 'texture'
  | 'timer'
  | 'grip'
  | 'release'
  | 'radar'
  | 'exorcism'
  | 'scissors'
  | 'music'
  | 'sun'
  | 'barrage'
  | 'search'
  | 'paper'
  | 'slots'
  | 'copy'
  | 'thread'
  | 'phone'
  | 'vacuum'
  | 'devils'
  | 'ball'
  | 'portal'
  | 'book'
  | 'needles'
  | 'guanyin'
  | 'chain'
  | 'scarlet'
  | 'prophecy'
  | 'memory'
  | 'memoryShot'
  | 'spheres'
  | 'dogs'
  | 'dragon'

export type HatsuShot = {
  label: string
  gesture: Gesture
  effect: EffectKind
  colour: number
  seconds?: number
}
type Shot = readonly [EffectKind, Gesture, number, (string | undefined)?, number?]

// Keys match the catalogue entries so adding or reordering a technique cannot silently mislabel a shot.
const sequenceByTechnique: Readonly<Record<string, readonly Shot[]>> = {
  'Pierre (Jajanken)': [['impact', 'punch', 0xffc653, 'Jajanken · Pierre']],
  'Papier et Ciseaux (Jajanken)': [
    ['shot', 'reach', 0xffd06a, 'Jajanken · Papier'],
    ['blade', 'reach', 0xf6db82, 'Jajanken · Ciseaux'],
  ],
  'Paume foudroyante et éclair': [
    ['lightning', 'reach', 0x9be1ff, 'Paume foudroyante'],
    ['lightning', 'raise', 0xbec5ff, 'Éclair'],
  ],
  'Magical Esthetician · Cookie': [['cookie', 'pray', 0xffa8d1]],
  'Goreinu blanc': [['whiteGorilla', 'reach', 0xf7f1dc]],
  'Goreinu noir': [['blackGorilla', 'reach', 0x78a4c6]],
  'Bungee Gum': [['gum', 'reach', 0xf991c9]],
  'Texture Surprise': [['texture', 'reach', 0xf3b5ce]],
  Countdown: [['timer', 'reach', 0xff775d]],
  'Little Flower': [['grip', 'reach', 0xff8346]],
  'Release (avec Bara et Sub)': [['release', 'pray', 0xff734a]],
  'Release (technique collective)': [['release', 'pray', 0xff734a]],
  'Silent Worker': [['radar', 'reach', 0x93f1ae]],
  'Exorcisme de Nen': [['exorcism', 'pray', 0xc3b389]],
  'Scissor Hands': [['scissors', 'reach', 0xc5d8ed]],
  'Battle Cantabile': [['music', 'spin', 0xceb5fb]],
  'Pain Packer · Rising Sun': [['sun', 'raise', 0xff9b49]],
  'Double Machine Gun': [['barrage', 'reach', 0xc6f1ff]],
  'Repérage par le Nen (nom inconnu)': [['search', 'listen', 0xddd2fc]],
  'Manipulation du papier': [['paper', 'spin', 0xffcfdf]],
  'Crazy Slots': [['slots', 'reach', 0xe7beff]],
  'Gallery Fake': [['copy', 'reach', 0xc1def3]],
  'Fils de Nen': [['thread', 'reach', 0xf893c2]],
  'Poing projeté (nom inconnu)': [['shot', 'punch', 0x89d7ff]],
  'Ripper Cyclotron': [['impact', 'wind', 0xffc768, undefined, 4.2]],
  'Black Voice': [['phone', 'reach', 0xb1e5ab]],
  Blinky: [['vacuum', 'reach', 0xceb6ff]],
  'Les 14 diables': [['devils', 'raise', 0xa2c8ff]],
  'Ballon d’aura (nom inconnu)': [['ball', 'throw', 0xff8b72]],
  'Poing téléporté (nom inconnu)': [['portal', 'punch', 0xa6c8ff]],
  'Skill Hunter': [['book', 'reach', 0xff888e]],
  'Aiguilles de manipulation': [['needles', 'reach', 0xf1d36f]],
  'Bodhisattva Guanyin aux cent types': [['guanyin', 'pray', 0xffdc83, undefined, 4.4]],
  'Chaînes matérialisées': [['chain', 'reach', 0xe5eaff]],
  'Emperor Time': [['scarlet', 'brace', 0xff606a]],
  'Poing à distance': [['portal', 'punch', 0x87e8fa]],
  'Musique de Nen': [['music', 'flute', 0x9ee8bf]],
  'Lovely Ghostwriter': [['prophecy', 'reach', 0xe3b7fd]],
  'Lecture des souvenirs et Memory Bomb': [
    ['memory', 'reach', 0xa8ccfa, 'Lecture des souvenirs'],
    ['memoryShot', 'reach', 0xf0bb8b, 'Memory Bomb'],
  ],
  'Sphères explosives': [['spheres', 'raise', 0xcfb0ff]],
  'Manipulation de chiens': [['dogs', 'reach', 0xcbbba1]],
  'Big Bang Impact': [['impact', 'punch', 0xf58d65, undefined, 4]],
  'Techniques du dragon de Nen': [['dragon', 'raise', 0xfacb79, undefined, 4.4]],
}

export function hatsuShots(character: CastCharacter): HatsuShot[] {
  return (character.hatsu ?? []).flatMap(({ name }) =>
    (sequenceByTechnique[name] ?? []).map(([effect, gesture, colour, label = name, seconds]) => ({
      label,
      effect,
      gesture,
      colour,
      seconds,
    })),
  )
}
