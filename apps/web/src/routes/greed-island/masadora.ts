export const magneticSpellId = '1005'
export const returnSpellId = '1009'
export const departureSpellId = '1013'
export const visionSpellId = '1015'
export const traceSpellId = '1027'
export const guideSpellId = '1030'
export const analysisSpellId = '1031'
export const lotterySpellId = '1032'
export const recycleSpellId = '1037'
export const listSpellId = '1038'
export const accompanimentSpellId = '1039'
export const contactSpellId = '1040'
export const spellPackPrice = 10_000
const packSize = 3

export const spells = {
  [magneticSpellId]: {
    name: 'Force magnétique',
    rank: 'C',
    effect: 'Téléporte vers un joueur déjà rencontré.',
  },
  [returnSpellId]: { name: 'Retour', rank: 'G', effect: 'Téléporte vers une ville déjà visitée.' },
  [departureSpellId]: {
    name: 'Départ',
    rank: 'D',
    effect: 'Téléporte le joueur ciblé au point de départ.',
  },
  [visionSpellId]: {
    name: 'Sup’vision',
    rank: 'D',
    effect: 'Révèle le contenu du classeur d’un joueur.',
  },
  [traceSpellId]: {
    name: 'Trace',
    rank: 'E',
    effect: 'Suit la position du joueur ciblé sur l’île.',
  },
  [guideSpellId]: { name: 'Guide', rank: 'E', effect: 'Révèle où trouver un objet choisi.' },
  [analysisSpellId]: {
    name: 'Analyse',
    rank: 'G',
    effect: 'Révèle la description d’une carte objet.',
  },
  [lotterySpellId]: {
    name: 'Loterie',
    rank: 'G',
    effect: 'Se transforme en une carte objet tirée au hasard.',
  },
  [recycleSpellId]: {
    name: 'Recyclage',
    rank: 'F',
    effect:
      'Reconvertit un objet de rang C ou inférieur en carte, dans la limite de ses exemplaires.',
  },
  [listSpellId]: {
    name: 'Liste',
    rank: 'G',
    effect: 'Indique le nombre de détenteurs d’une carte choisie et le total de ses exemplaires.',
  },
  [accompanimentSpellId]: {
    name: 'Accompagnement',
    rank: 'F',
    effect: 'Téléporte le lanceur et les joueurs connus à proximité vers une destination choisie.',
  },
  [contactSpellId]: {
    name: 'Contact',
    rank: 'F',
    effect: 'Permet de parler à un joueur connu via le classeur pendant trois minutes au maximum.',
  },
} as const

export const discoverySpells = [
  analysisSpellId,
  guideSpellId,
  departureSpellId,
  visionSpellId,
  lotterySpellId,
  traceSpellId,
  magneticSpellId,
] as const
export type DiscoverySpellId = (typeof discoverySpells)[number]

export type SpellId = keyof typeof spells
const spellIds = Object.keys(spells) as SpellId[]

export function drawSpellPack(): SpellId[] {
  const available = [...spellIds]
  return Array.from({ length: packSize }, () => {
    const [id] = available.splice(Math.floor(Math.random() * available.length), 1)
    return id
  })
}

export function restoreSpells(value: unknown): SpellId[] {
  if (!Array.isArray(value) || value.length > packSize + discoverySpells.length) return []
  const ids = value.filter((id): id is SpellId => spellIds.includes(id))
  return [...new Set(ids)]
}
