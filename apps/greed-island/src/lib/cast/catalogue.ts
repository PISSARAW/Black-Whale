import { outsideProfiles } from './outside'
import { principalProfiles } from './principal'
import { roster } from './roster'
import { supportingProfiles } from './supporting'
import type { CastCharacter, CastDetails, CastGroup } from './types'

export const groupLabels = {
  players: 'Joueurs et Brigade fantôme',
  masters: 'Maîtres du jeu et pirates',
  creatures: 'PNJ et créatures',
  outside: 'Hors de l’île et souvenirs',
} as const satisfies Record<CastGroup, string>

const profiles: Partial<Record<string, CastDetails>> = {
  ...outsideProfiles,
  ...supportingProfiles,
  ...principalProfiles,
}

export function castId(name: string) {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export const islandCast: readonly CastCharacter[] = Object.entries(roster).flatMap(
  ([key, rows]) => {
    const group = key as CastGroup
    return rows.map(([name, ...appearances]) => {
      const profile = profiles[name]
      if (!profile) throw new Error(`Profil manquant dans le registre de Greed Island : ${name}`)
      return { ...profile, id: castId(name), name, group, appearances }
    })
  },
)

export const castById = new Map(islandCast.map((character) => [character.id, character]))

export function appearanceSource(appearance: string, version: number) {
  const number = appearance.split(' · ').at(-1)
  const paths = ['Chapter_', 'Episode_', 'Episode_']
  const suffixes = ['', '_(1999)', '_(2011)']
  return `https://hunterxhunter.fandom.com/wiki/${paths[version]}${number}${suffixes[version]}`
}

export const castVersionLabels = ['Manga', 'OAV de 1999', 'Anime de 2011'] as const
