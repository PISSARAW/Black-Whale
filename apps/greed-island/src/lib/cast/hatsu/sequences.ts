import type { CastCharacter } from '@black-whale/island-kit/cast/types'

export type Gesture =
  | 'punch'
  | 'boxing'
  | 'throw'
  | 'reach'
  | 'raise'
  | 'pray'
  | 'wind'
  | 'spin'
  | 'flute'
  | 'listen'
  | 'brace'
  | 'taste'
  | 'writing'
  | 'groundPunch'
export type EffectKind =
  | 'impact'
  | 'shot'
  | 'blade'
  | 'lightning'
  | 'lightningBolt'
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
  | 'battleSpear'
  | 'battlePlanet'
  | 'sun'
  | 'barrage'
  | 'search'
  | 'paper'
  | 'slots2'
  | 'slots3'
  | 'slots4'
  | 'projectedPunches'
  | 'copy'
  | 'thread'
  | 'reattach'
  | 'phone'
  | 'vacuum'
  | 'bloodVacuum'
  | 'devils'
  | 'ball'
  | 'portal'
  | 'boxerPortal'
  | 'book'
  | 'needles'
  | 'needleDisguise'
  | 'guanyin'
  | 'guanyinRush'
  | 'chain'
  | 'chainJail'
  | 'holyChain'
  | 'judgmentChain'
  | 'scarlet'
  | 'prophecy'
  | 'memory'
  | 'memoryShot'
  | 'spheres'
  | 'dogs'
  | 'groundImpact'
  | 'dragon'
  | 'dragonDive'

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
    ['lightningBolt', 'raise', 0xbec5ff, 'Éclair'],
  ],
  'Magical Esthetician · Cookie': [['cookie', 'pray', 0xffa8d1]],
  'Goreinu blanc': [['whiteGorilla', 'reach', 0xf7f1dc]],
  'Goreinu noir': [['blackGorilla', 'reach', 0x78a4c6]],
  'Bungee Gum': [['gum', 'reach', 0xf991c9]],
  'Texture Surprise': [['texture', 'reach', 0xf3b5ce]],
  Countdown: [['timer', 'reach', 0xff775d, undefined, 4]],
  'Little Flower': [['grip', 'reach', 0xff8346]],
  'Release (avec Bara et Sub)': [['release', 'reach', 0xff734a, undefined, 4.5]],
  'Release (technique collective)': [['release', 'reach', 0xff734a, undefined, 4.5]],
  'Silent Worker': [['radar', 'pray', 0x93f1ae, undefined, 4]],
  'Exorcisme de Nen': [['exorcism', 'pray', 0xc3b389, undefined, 5]],
  'Scissor Hands': [['scissors', 'taste', 0xc5d8ed, undefined, 4]],
  'Battle Cantabile · Prologue': [['battleSpear', 'reach', 0xcdc0a3]],
  'Battle Cantabile · Jupiter': [['battlePlanet', 'spin', 0xd8aa72]],
  'Pain Packer · Rising Sun': [['sun', 'raise', 0xff9b49]],
  'Double Machine Gun': [['barrage', 'reach', 0xc6f1ff]],
  'Poupées de surveillance': [['search', 'listen', 0xf4e9e5]],
  'Danse de la morsure du serpent': [['paper', 'spin', 0xffcfdf]],
  'Crazy Slots': [
    ['slots4', 'reach', 0xc3ebff, 'Crazy Slots · 4, carabine', 4.5],
    ['slots2', 'spin', 0xf0f0b5, 'Crazy Slots · 2, faux', 4.5],
    ['slots3', 'reach', 0xe7beff, 'Crazy Slots · 3, arme d’hast', 4],
  ],
  'Gallery Fake': [['copy', 'reach', 0xc1def3]],
  'Fils de Nen': [
    ['reattach', 'reach', 0xf893c2, 'Fils de Nen · Suture'],
    ['thread', 'reach', 0xf893c2, 'Fils de Nen · Pistage et ligature'],
  ],
  'Poing projeté (nom inconnu)': [['projectedPunches', 'boxing', 0xe6f4ff, undefined, 3.9]],
  'Ripper Cyclotron': [['impact', 'wind', 0xffc768, undefined, 4.2]],
  'Black Voice': [['phone', 'reach', 0xb1e5ab, undefined, 4.1]],
  Blinky: [
    ['vacuum', 'reach', 0xceb6ff, 'Blinky · Aspirer et recracher'],
    ['bloodVacuum', 'reach', 0xceb6ff, 'Blinky · Aspirer le sang d’une plaie'],
  ],
  'Les 14 diables': [['devils', 'raise', 0xa2c8ff, 'Les 14 diables · Fusion 6 et 7', 4.8]],
  'Ballon d’aura (nom inconnu)': [['ball', 'throw', 0xd695ec]],
  'Poing téléporté (nom inconnu)': [['boxerPortal', 'punch', 0xbc9275]],
  'Skill Hunter': [['book', 'reach', 0xff888e, 'Skill Hunter · Indoor Fish']],
  'Aiguilles de manipulation': [['needles', 'reach', 0xf1d36f, 'Needle People']],
  'Remodelage du visage': [
    ['needleDisguise', 'reach', 0xf1d36f, 'Aiguilles · Visage de Gittarackur'],
  ],
  'Bodhisattva Guanyin aux cent types': [
    ['guanyin', 'pray', 0xffdc83, 'Guanyin · Première main', 4.4],
    ['guanyinRush', 'pray', 0xffdc83, 'Guanyin · Quatre-vingt-dix-neuvième main', 4.7],
  ],
  'Chaînes matérialisées': [
    ['chain', 'reach', 0xe5eaff, 'Dowsing Chain · Annulaire'],
    ['chainJail', 'reach', 0xe5eaff, 'Chain Jail · Majeur'],
    ['holyChain', 'reach', 0xe5eaff, 'Holy Chain · Pouce'],
    ['judgmentChain', 'reach', 0xe5eaff, 'Judgment Chain · Auriculaire'],
  ],
  'Emperor Time': [['scarlet', 'brace', 0xff606a]],
  'Poing à distance': [['portal', 'punch', 0x87e8fa]],
  'Musique de Nen': [['music', 'flute', 0x9ee8bf]],
  'Lovely Ghostwriter': [['prophecy', 'writing', 0xe3b7fd, undefined, 5.2]],
  'Lecture des souvenirs et Memory Bomb': [
    ['memory', 'reach', 0xa8ccfa, 'Lecture des souvenirs'],
    ['memoryShot', 'reach', 0xf0bb8b, 'Memory Bomb'],
  ],
  'Sphères explosives': [['spheres', 'throw', 0xbd85f6, undefined, 4.2]],
  'Manipulation de chiens': [['dogs', 'reach', 0xcbbba1]],
  'Big Bang Impact': [['groundImpact', 'groundPunch', 0xf58d65, undefined, 4]],
  'Dragon Head et Dragon Lance': [['dragon', 'reach', 0xffc965, 'Dragon Head · Dragon Lance', 4.2]],
  'Dragon Dive': [['dragonDive', 'raise', 0xffce70, undefined, 4.6]],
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
