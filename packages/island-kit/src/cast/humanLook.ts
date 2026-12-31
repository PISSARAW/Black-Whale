import {
  hasLikeness,
  humanProfile,
  type HumanProfile,
  type HairStyle,
} from '@black-whale/scene-kit/tour/humanProfiles'
import type { HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import type { CastCharacter } from './types'
import { editionDetails } from './editionLooks'
import { castAuraHex, castNenMode, type CastNenMode } from './ten'

const identities: Record<string, string> = {
  'biscuit-krueger-bisky': 'biscuit-krueger',
  'hisoka-morow': 'hisoka',
  'illumi-zoldyck': 'illumi',
  'kirua-zoldyck-killua': 'killua-zoldyck',
  'genthru-boomer': 'genthru',
  'tsezguerra-tsezugera': 'tsezguerra',
  'kaito-kite-apres-la-sortie-du-jeu': 'kite',
}

const hairByDescription: readonly (readonly [RegExp, HairStyle])[] = [
  [/ras[eé]|chauve/i, 'shaved'],
  [/pointes|dress[eé]s/i, 'spiked'],
  [/queue.de.cheval/i, 'ponytail'],
  [/cheveux (?:noirs )?longs|longs cheveux/i, 'long'],
  [/boucl[eé]/i, 'curly'],
  [/cheveux courts|b[eé]ret/i, 'short'],
]

const buildBySilhouette = {
  small: 'slim',
  lean: 'slim',
  average: 'average',
  broad: 'broad',
  creature: 'broad',
} as const

export function castHumanLook(
  character: CastCharacter,
  mode: 'tour' | 'clash',
  selectedNen?: CastNenMode,
): HumanLook {
  const identity = identities[character.id] ?? character.id
  const aura = castNenMode(character, mode, selectedNen)
  return {
    id: identity,
    kind: mode === 'clash' ? 'combatant' : 'avatar',
    spaceId: 'greed-island',
    tierId: 'registre',
    at: [0, 0],
    y: 0,
    size: mode === 'clash' ? 1 : 0.42,
    colour: aura ? castAuraHex(identity) : 0xffffff,
    stage: 0,
    hidden: false,
    human: { role: 'hunter', identity, pose: 'idle', aura: aura ?? 'none' },
  }
}

function pigment(hex: string) {
  return Number.parseInt(hex.replace('#', ''), 16)
}

function palettes(character: CastCharacter) {
  if (!character.palette) return {}
  const [jacket, other, detail] = character.palette.map(pigment)
  return { jacket, trousers: other, accent: detail, hair: detail }
}

function outfit(text: string, fallback: HumanProfile['clothing']) {
  if (/uniforme|militaire/i.test(text)) return 'uniform'
  if (/costume/i.test(text)) return 'suit'
  if (/robe/i.test(text)) return 'gown'
  return fallback
}

export function castHumanProfile(
  character: CastCharacter,
  seen: HumanLook,
  version: number,
): HumanProfile {
  const base = humanProfile(seen)
  const verified = editionDetails(character.id, version)
  if (verified) {
    return applyEdition(character.id, base, verified.profile)
  }
  if (hasLikeness(seen.human?.identity)) return base
  return approximateCastProfile(character, base)
}

function applyEdition(id: string, base: HumanProfile, overrides: Partial<HumanProfile>) {
  const profile = { ...base, likeness: base.likeness ?? id, ...overrides }
  return id === 'hisoka-morow'
    ? { ...profile, likeness: 'greed-hisoka', faceLike: 'hisoka' }
    : profile
}

function approximateCastProfile(character: CastCharacter, base: HumanProfile): HumanProfile {
  const silhouette = character.silhouette ?? 'average'
  const detail = character.appearance
  return {
    ...base,
    ...palettes(character),
    likeness: character.id,
    build: buildBySilhouette[silhouette],
    height: silhouette === 'small' ? 0.86 : base.height,
    hairStyle: hairByDescription.find(([pattern]) => pattern.test(detail))?.[1] ?? base.hairStyle,
    clothing: outfit(detail, base.clothing),
    signatures: /lunettes/i.test(detail) ? ['glasses-rectangular'] : base.signatures,
  }
}
