import { warViews, type WarTab } from './tabs'
import type { Locale } from '$lib/i18n/config'

type Page = {
  path: string
  title: Record<Locale, string>
  description: Record<Locale, string>
}

export const warPages: Record<WarTab, Page> = {
  recap: {
    path: '/war',
    title: {
      en: 'Hunter × Hunter Succession War recap',
      fr: 'Hunter × Hunter · Guerre de succession',
    },
    description: {
      en: 'Catch up on the Succession Contest by chapter. Compare storylines and find the events where they intersect aboard the Black Whale.',
      fr: 'Retrouvez les intrigues de la guerre de succession par chapitre et les événements qui les relient à bord du Black Whale.',
    },
  },
  council: {
    path: '/war/kakin-princes',
    title: { en: 'The 14 princes of Kakin', fr: 'Les 14 princes de Kakin' },
    description: {
      en: 'Who are the princes of Kakin in Hunter × Hunter? Check their order of succession, political ties and guardian spirit beast references up to your chapter.',
      fr: 'Qui sont les princes de Kakin dans Hunter × Hunter ? Consultez leur rang, leurs liens politiques et les chapitres qui mentionnent leurs bêtes gardiennes.',
    },
  },
  cases: {
    path: '/war/mysteries',
    title: { en: 'Succession War mysteries', fr: 'Mystères de la guerre de succession' },
    description: {
      en: 'Review open questions in Hunter × Hunter. Compare each hypothesis with the clues available at your chapter and follow the links to the events.',
      fr: 'Examinez les questions en suspens dans Hunter × Hunter. Confrontez les hypothèses aux indices disponibles à votre chapitre et retrouvez les événements cités.',
    },
  },
  positions: {
    path: '/war/movements',
    title: {
      en: 'Passenger movements on the Black Whale',
      fr: 'Déplacements à bord du Black Whale',
    },
    description: {
      en: 'Where was each passenger in Hunter × Hunter? Look up a character or room and trace documented movements by chapter. Probable locations are marked.',
      fr: 'Où se trouvait chaque passager dans Hunter × Hunter ? Cherchez un personnage ou une chambre et suivez les déplacements par chapitre. Les lieux probables sont signalés.',
    },
  },
  knowledge: {
    path: '/war/who-knows-what',
    title: {
      en: 'Who knows what in the Succession War?',
      fr: 'Guerre de succession · Qui sait quoi ?',
    },
    description: {
      en: 'Compare what a character witnessed, heard or inferred with what the reader knows at a given chapter of Hunter × Hunter.',
      fr: 'Comparez ce que chaque personnage a vu, appris ou déduit avec ce que sait le lecteur à un chapitre donné de Hunter × Hunter.',
    },
  },
  network: {
    path: '/war/alliances',
    title: { en: 'Kakin alliances and rivalries', fr: 'Alliances et rivalités de Kakin' },
    description: {
      en: 'How do alliances change during the Succession Contest? Follow political ties and conflicts between princes and factions by chapter.',
      fr: 'Comment évoluent les alliances pendant la guerre de succession ? Suivez les liens politiques et les conflits entre princes et factions par chapitre.',
    },
  },
}

export function warTabForPath(path: string) {
  return warViews.find((tab) => warPages[tab].path === path)
}
