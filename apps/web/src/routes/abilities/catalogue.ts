import { hatsuById } from '$lib/nen/hatsuRegistry'
import { localizeHatsu } from '$lib/i18n/hatsu'
import type { Locale } from '$lib/i18n/config'
import { normalizeHatsu } from '$lib/nen/hatsuPicker'
import { isPanelPower, panelPowers, type PanelPower } from '$lib/nen/panelPowers'
import type { PageData } from './$types'

const types: Record<string, [string, string]> = {
  transmuter: ['Transformation', 'Transmutation'],
  conjurer: ['Matérialisation', 'Conjuration'],
  specialist: ['Spécialisation', 'Specialization'],
  enhancer: ['Renforcement', 'Enhancement'],
  emitter: ['Émission', 'Emission'],
  manipulator: ['Manipulation', 'Manipulation'],
}

type Pair = [string, string]
type Scene = { fighter?: string; still?: string; summary: Pair; note?: Pair; key?: number[] }
export const scenes: Record<PanelPower, Scene> = {
  'bungee-gum': {
    fighter: 'hisoka-gum',
    key: [55, 62, 357],
    summary: [
      'Hisoka colle son aura à une cible, puis rétracte le fil pour la ramener à lui.',
      'Hisoka sticks his aura to a target, then contracts the strand to pull it back.',
    ],
    note: [
      'Détaché de Hisoka, le fil se rompt au-delà de 10 mètres.',
      'A detached strand snaps beyond 10 metres.',
    ],
  },
  'emperor-time': {
    still: 'day-one-kurapika',
    key: [83, 364, 369],
    summary: [
      'Les yeux écarlates, Kurapika utilise à pleine efficacité les techniques qu’il maîtrise dans les six catégories de Nen.',
      'With scarlet eyes, Kurapika uses the techniques he has learned in all six Nen categories at full efficiency.',
    ],
  },
  'skill-hunter': {
    fighter: 'chrollo-ten',
    key: [98, 351, 352],
    summary: [
      'Chrollo vole une capacité et la conserve dans son livre. Son propriétaire en perd l’usage.',
      'Chrollo steals an ability and keeps it in his book. Its owner can no longer use it.',
    ],
    note: [
      'Il a une heure pour remplir les conditions du vol.',
      'He has one hour to meet the conditions for theft.',
    ],
  },
  contagion: {
    still: 'morenas-game',
    key: [378, 408, 409],
    summary: [
      'Morena transmet son pouvoir par un baiser. Les membres de son groupe gagnent des niveaux en tuant.',
      'Morena spreads her ability with a kiss. Members of her group gain levels by killing.',
    ],
    note: [
      'Au niveau 100, un membre peut former son propre groupe.',
      'At level 100, a member can start a new group.',
    ],
  },
  'double-machine-gun': {
    still: 'franklin',
    summary: [
      'Franklin ouvre le bout de ses doigts et projette une rafale de balles de Nen.',
      'Franklin opens his fingertips to fire a barrage of Nen bullets.',
    ],
    note: [
      'En sacrifiant ses phalanges, il a renforcé ses tirs.',
      'Sacrificing his fingertips made his shots more powerful.',
    ],
  },
  'chain-jail': {
    fighter: 'kurapika-chain',
    summary: [
      'La chaîne du majeur de Kurapika immobilise sa cible et la force à entrer en Zetsu.',
      'Kurapika’s middle-finger chain immobilizes the target and forces them into Zetsu.',
    ],
    note: [
      'S’il vise quelqu’un en dehors de la Brigade fantôme, il meurt.',
      'Targeting someone outside the Phantom Troupe will kill him.',
    ],
  },
  'ripper-cyclotron': {
    fighter: 'phinks-punch',
    summary: [
      'Chaque rotation du bras de Phinks concentre davantage d’aura dans son prochain coup de poing.',
      'Each rotation of Phinks’s arm concentrates more aura in his next punch.',
    ],
    note: ['Pendant qu’il arme son bras, il reste exposé.', 'Winding up leaves him exposed.'],
  },
  'texture-surprise': {
    still: 'hisoka-vs-chrollo',
    summary: [
      'Hisoka donne à une surface l’apparence d’une autre matière.',
      'Hisoka makes one surface look like a different material.',
    ],
    note: ['Le toucher peut trahir l’illusion.', 'Touch can give the illusion away.'],
  },
  'indoor-fish': {
    still: 'nightmare-feast',
    summary: [
      'Ces poissons dévorent leur proie sans qu’elle ressente de douleur. Elle reste en vie jusqu’à leur disparition.',
      'The fish devour their prey without causing pain. The victim stays alive until they disappear.',
    ],
    note: [
      'Ouvrir la pièce fait disparaître les poissons.',
      'Opening the room makes the fish disappear.',
    ],
  },
  'melody-enchanting-music': {
    still: 'melodys-concert',
    summary: [
      'Melody transmet son aura par la musique. Elle peut apaiser ses auditeurs ou captiver toute leur attention.',
      'Melody transmits her aura through music, calming her listeners or capturing their full attention.',
    ],
    note: [
      'À bord du Black Whale, son concert dure trois minutes.',
      'Her concert aboard the Black Whale lasts three minutes.',
    ],
  },
}

export const pageSize = 5
type Entry = PageData['abilities'][number]
type Profile = ReturnType<typeof localizeHatsu> | null

function identity(a: Entry, profile: Profile, language: number) {
  const category = types[a.category]?.[language] ?? (language ? 'Unknown' : 'Inconnue')
  return { category, owner: profile?.owner ?? a.owner ?? '', name: profile?.name ?? a.name }
}

function describe(a: Entry, profile: Profile, language: number) {
  const effect = profile && isPanelPower(a.id) ? a.id : undefined
  const scene = effect ? scenes[effect] : undefined
  const summary = scene?.summary[language] ?? profile?.rule ?? a.description
  const note = scene?.note?.[language]
  return { effect, scene, summary, note }
}

export function catalogue(data: Pick<PageData, 'abilities' | 'spoilerLimit'>, locale: Locale) {
  const language = locale === 'fr' ? 0 : 1
  return data.abilities
    .map((a) => {
      const original = data.spoilerLimit === null ? hatsuById(a.id) : null
      const profile = original ? localizeHatsu(original, locale) : null
      const { category, owner, name } = identity(a, profile, language)
      const { effect, scene, summary, note } = describe(a, profile, language)
      const search = normalizeHatsu(
        [
          a.name,
          name,
          owner,
          category,
          a.category,
          summary,
          note,
          a.description,
          profile?.rule,
          profile?.cost,
          ...a.sources,
        ].join(' '),
      )
      return {
        ...a,
        profile,
        name,
        ownerId: a.owner,
        owner,
        category,
        summary,
        note,
        search,
        effect,
        scene,
        order: effect ? panelPowers.indexOf(effect) : panelPowers.length,
      }
    })
    .sort((a, b) => a.order - b.order)
}
export type Power = ReturnType<typeof catalogue>[number]
export function matches(
  p: Power,
  { query, category, owner }: { query: string; category: string; owner: string },
) {
  return (
    (!category || p.category === category) &&
    (!owner || p.owner === owner) &&
    normalizeHatsu(query)
      .split(' ')
      .every((word) => p.search.includes(word))
  )
}

export function featuredChapters(p: Power) {
  const key = p.scene?.key?.filter((n) => p.sources.includes(n))
  return key?.length ? key : p.sources.slice(0, 3)
}
export type Command = 'favorites' | 'scene' | 'theme'
export const ready = () => ({
  metres: 7,
  contracted: false,
  stolen: 'favorites' as Command | null,
  surface: 0,
  seconds: 5,
  count: 1,
  target: 0,
  turns: 3,
  hit: 0,
  playing: true,
})
export type Cast = ReturnType<typeof ready>
export function stretch(distance: number) {
  return Math.max(1, Math.min(11, Math.round(distance * 10) / 10))
}
