import type { CastCharacter } from './types'
import {
  CATEGORY_AURA_COLOURS,
  fighterAuraColour,
  type NenCategory,
} from '../../../../web/src/lib/fighting/auraColours'
import { castClashDefinition } from './clashIdentity'
import type { CastModelMode } from './tourModel'

export const castNenTechniques = [
  {
    mode: 'ten',
    label: 'Ten',
    description:
      'Maintient l’aura autour du corps et protège des coups. C’est l’état de base en mode Clash.',
  },
  {
    mode: 'ren',
    label: 'Ren',
    description:
      'Amplifie l’aura et renforce les attaques de Nen. Le maintien du Ren consomme la réserve d’aura.',
  },
  {
    mode: 'zetsu',
    label: 'Zetsu',
    description:
      'Coupe l’aura et accélère sa récupération. Tant que le Zetsu est actif, le personnage perd sa protection de Nen et ne peut pas lancer son Hatsu.',
  },
] as const

export type CastNenMode = (typeof castNenTechniques)[number]['mode']

export function castNenMode(character: CastCharacter, mode: CastModelMode, selected?: CastNenMode) {
  if (!hasCastTen(character)) return undefined
  return selected ?? (mode === 'clash' ? 'ten' : undefined)
}

// Categories for characters outside the Clash roster. See the manga's water divination
// and the Nen chart published in the official Togashi Yoshihiro -PUZZLE- catalogue.
const islandCategories: Readonly<Partial<Record<string, NenCategory>>> = {
  'gon-freecss': 'enhancer',
  'killua-zoldyck': 'transmuter',
  'nobunaga-hazama': 'enhancer',
  'isaac-netero': 'enhancer',
  uvogin: 'enhancer',
  razor: 'emitter',
  'silva-zoldyck': 'emitter',
  'zeno-zoldyck': 'emitter',
  kite: 'conjurer',
  kortopi: 'conjurer',
  abengane: 'conjurer',
  genthru: 'conjurer',
  shalnark: 'manipulator',
  squala: 'manipulator',
  zushi: 'manipulator',
  'milluki-zoldyck': 'manipulator',
  'neon-nostrade': 'specialist',
  pakunoda: 'specialist',
}

export function castAuraColour(identity: string) {
  const definition = castClashDefinition(identity)
  if (definition) return fighterAuraColour(definition.id)
  return CATEGORY_AURA_COLOURS[islandCategories[identity] ?? 'unknown']
}

export function castAuraHex(identity: string) {
  return Number.parseInt(castAuraColour(identity).slice(1), 16)
}

const usersOutsideTheGame = new Set([
  'examinateur-de-la-premiere-epreuve',
  'gotoh',
  'izunavi',
  'jeitsari-reportage-sur-le-jeu',
  'jitonoda',
  'kikyo-zoldyck',
  'maha-zoldyck',
  'masta',
  'milluki-zoldyck',
  'ponzu',
  'wing',
  'zushi',
])

export function hasCastTen(character: CastCharacter) {
  // Playing Greed Island requires Nen. The game masters and Razor's pirates use it as well.
  return (
    character.group === 'players' ||
    character.group === 'masters' ||
    Boolean(character.hatsu?.length) ||
    usersOutsideTheGame.has(character.id)
  )
}
