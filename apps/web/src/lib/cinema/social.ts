import { visibleShorts } from './shorts'

export type SocialPick = {
  network: 'YouTube' | 'YouTube Shorts' | 'X' | 'TikTok'
  href: string
  en: string
  fr: string
}

export function shortPick(slug: string, limit: number | null): SocialPick | undefined {
  const item = visibleShorts(limit).find((short) => short.slug === slug)
  if (item) return { network: 'YouTube Shorts', href: item.url, en: item.en, fr: item.fr }
}

const features = new Map([
  ['hisoka', 'hisoka-vs-chrollo'],
  ['chrollo-lucilfer', 'meteor-city'],
  ['melody', 'melodys-concert'],
  ['morena-prudo', 'morenas-game'],
  ['borksen', 'morenas-game'],
])

// Verified on the project channel. Undated clips stay hidden under a reading limit.
const extras = new Map([
  ['feitan-portor', ['j7o2FRES0bU', 'Feitan loses his temper', 'Feitan se met en colère']],
  ['bonolenov-ndongo', ['5wYnJ9iAlCg', 'Bonolenov dances', 'La danse de Bonolenov']],
  [
    'prince-tserriednich',
    ['6C9KXY0vNWo', 'Tserriednich’s diary · Room 1004', 'Journal de Tserriednich · Chambre 1004'],
  ],
  ['theta', ['y6jb6CNefXI', 'Theta’s lesson', 'La leçon de Theta']],
])

export function characterShort(character: string, limit: number | null): SocialPick | undefined {
  const slug = features.get(character)
  if (slug) return shortPick(slug, limit)
  const extra = extras.get(character)
  if (limit !== null || !extra) return
  const [id, en, fr] = extra
  return { network: 'YouTube Shorts', href: 'https://www.youtube.com/shorts/' + id, en, fr }
}

export function fightPicks(
  fighters: string[],
  limit: number | null,
  island: boolean,
): SocialPick[] {
  const pair = fighters.includes('hisoka') && fighters.includes('chrollo-lucilfer')
  const slug = island ? 'greed-island' : pair ? 'hisoka-vs-chrollo' : undefined
  const clip = slug
    ? shortPick(slug, limit)
    : fighters.map((id) => characterShort(id, limit)).find(Boolean)
  if (clip) return [clip]
  if (limit !== null) return []
  return [
    {
      network: 'YouTube Shorts',
      href: 'https://www.youtube.com/shorts/2TtGhnoPBQI',
      en: 'One combo, 40 characters',
      fr: 'Un combo, 40 personnages',
    },
    {
      network: 'TikTok',
      href: '/tiktok',
      en: 'More clips from Explore Black Whale',
      fr: 'Autres extraits d’Explore Black Whale',
    },
  ]
}
