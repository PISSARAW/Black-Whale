import type { CreatureId } from '../bestiary/creatures'
import { applyOvaCreatureWardrobe } from './ovaCreatureWardrobe'
import type { CastModelOptions } from '@black-whale/island-kit/cast/tourModel'

const bestiary: Partial<Record<string, CreatureId>> = {
  'ange-invoque-par-la-carte-de-soin': 'angel',
  'cheval-a-bulles': 'horse',
  cyclopes: 'cyclops',
  'diables-de-nen-de-razor': 'razorDevils',
  'gorilles-de-nen-de-goreinu': 'whiteGorilla',
  'hibou-du-quiz': 'owl',
  'lezard-a-melanine': 'lizard',
  'lucane-royal-blanc': 'beetle',
  'meute-de-loups-et-son-chef': 'wolfPack',
  'monstre-borgne-anonyme': 'oneEye',
  'monstre-visqueux-anonyme': 'slime',
  'monstre-ver-anonyme': 'worm',
  'rat-radio': 'rat',
  'boule-de-poils-ultra-rapide': 'puffball',
  'pnj-du-cat-diner': 'cook',
}

export function usesCreatureModel(id: string) {
  return Boolean(bestiary[id]) || id === 'kiriko-famille' || id === 'reine-des-fourmis-chimeres'
}

export async function loadCastModel(options: CastModelOptions) {
  const { character, mode, version } = options
  const creature = bestiary[character.id]
  if (creature) {
    const { createCreatureModel } = await import('../bestiary/models')
    const root = createCreatureModel(creature)
    if (creature === 'whiteGorilla') {
      const second = createCreatureModel('blackGorilla')
      root.position.x = -0.65
      second.position.x = 1.3
      root.add(second)
    }
    if (version === 1) applyOvaCreatureWardrobe(root, creature)
    return { root, origin: 'Modèle du bestiaire' }
  }
  if (usesCreatureModel(character.id)) {
    const { buildCastFigurine } = await import('./figurine')
    return { root: buildCastFigurine(character), origin: 'Modèle de créature interprété' }
  }
  if (mode === 'clash') {
    const { buildCastClash } = await import('@black-whale/island-kit/cast/clashModel')
    const [{ buildCastHuman }, { createHatsuPlayback }] = await Promise.all([
      import('@black-whale/island-kit/cast/tourModel'),
      import('./hatsu/playback'),
    ])
    const cast = buildCastClash(options)
    if (cast) {
      const { createClashPlayback } = await import('./hatsu/clashPlayback')
      return {
        ...cast,
        hatsu: createHatsuPlayback(
          cast.figure,
          options,
          createClashPlayback(cast, options.nenMode === 'ren'),
        ),
      }
    }
    const model = buildCastHuman(options)
    return { ...model, hatsu: createHatsuPlayback(model.figure, options) }
  }
  const { buildCastHuman } = await import('@black-whale/island-kit/cast/tourModel')
  return buildCastHuman(options)
}
