import type { Locale } from '$lib/i18n/config'

type Pair = [fr: string, en: string]

// Future links remain identifiable without giving away the observation.
const prompts: Record<string, Pair> = {
  'nen-lessons.0': ['Les délégations', 'The delegations'],
  'nen-lessons.2': ['La question de Kurapika', 'Kurapika’s question'],
  'nen-lessons.3': ['Les missions', 'The assignments'],
  'silent-majority.1': ['Un premier indice', 'A first clue'],
  'silent-majority.2': ['La durée de l’attaque', 'Timing the attack'],
  'silent-majority.4': ['La reprise du cours', 'Class resumes'],
  'camilla.1': ['Après les tirs', 'After the shots'],
  'luini.2': ['Le passage de Luini', 'Luini’s passage'],
  'melody.2': ['De l’autre côté', 'On the other side'],
  'melody.3': ['Dans le tunnel', 'Inside the tunnel'],
  'theta.1': ['Les yeux fermés', 'Eyes shut'],
  'room-3101.2': ['La dernière porte', 'The last door'],
  'heil-ly.3': ['Le mur', 'The wall'],
  'longhi.2': ['La recherche de Longhi', 'Longhi’s search'],
  'hisoka.1': ['Un regard dans la salle', 'A glance across the room'],
  'hisoka.2': ['À l’écart des tables', 'Away from the tables'],
  'morena.1': ['La réponse de Borksen', 'Borksen’s answer'],
}

// Where simultaneous events or a hidden ability change what a witness can
// see, keep the full account available through the unfiltered journey.
const classroom: Pair = [
  'En plein cours, Loberry tend le bras et désigne un point de la salle.',
  'In the middle of class, Loberry holds out her arm and points across the room.',
]
const corridor: Pair = [
  'Dès les premières notes de flûte, les jumelles se glissent hors de la salle du banquet.',
  'At the first notes of the flute, the twins slip out of the banquet hall.',
]
const accounts: Record<string, Record<string, Pair>> = {
  'silent-majority.0': {
    kurapika: classroom,
    yuri: classroom,
    barrigen: classroom,
    belerainte: classroom,
  },
  'silent-majority.1': {
    kurapika: [
      'Les gardes aperçoivent une forme blanche au cou de Barrigen.',
      'The guards glimpse a white shape around Barrigen’s neck.',
    ],
  },
  'melody.0': {
    melody: [
      'Melody joue un solo de trois minutes. Toute la salle l’écoute.',
      'Melody plays a three-minute solo. Everyone in the hall is listening.',
    ],
    'prince-kacho': corridor,
    'prince-fugetsu': corridor,
  },
  'melody.1': {
    keeney: [
      'Les deux sœurs sont à bord. Keeney déclenche le lancement.',
      'The sisters are on board. Keeney launches the pod.',
    ],
  },
  'melody.2': {
    'prince-fugetsu': [
      'Poussée par Kacho, Fugetsu franchit la porte et se retrouve seule dans le tunnel.',
      'Pushed through the door by Kacho, Fugetsu finds herself alone in the tunnel.',
    ],
  },
  'melody.3': {
    'prince-fugetsu': [
      'Une silhouette rejoint Fugetsu dans le tunnel. Toutes deux regagnent une chambre du navire.',
      'A figure joins Fugetsu in the tunnel. Together they return to a room on the ship.',
    ],
  },
  'theta.1': {
    'prince-tserriednich': [
      'La pendule marque le temps de l’exercice. La flûte de Melody résonne dans la suite.',
      'The clock marks the time of the exercise. Melody’s flute echoes through the suite.',
    ],
  },
  'hisoka.1': {
    hisoka: [
      'Hisoka a rejoint les machines du casino VIP.',
      'Hisoka has reached the machines in the VIP casino.',
    ],
  },
}

const offstage: Record<string, Record<string, Pair>> = {
  'melody.0': {
    'prince-kacho': ['Couloir de secours', 'Emergency corridor'],
    'prince-fugetsu': ['Couloir de secours', 'Emergency corridor'],
  },
  'melody.1': { keeney: ['Porte de lancement', 'Launch door'] },
  'luini.2': { luini: ['Passage en hauteur', 'Overhead passage'] },
  'suite-1014.2': { 'prince-woble': ['Avec Oito', 'With Oito'] },
  'room-3101.2': { tassi: ['Avec Terebellum', 'With Terebellum'] },
}

export function readingCopy(key: string, locale: Locale) {
  const language = locale === 'fr' ? 0 : 1
  const translate = (data: Record<string, Pair> = {}) =>
    Object.fromEntries(Object.entries(data).map(([id, pair]) => [id, pair[language]]))
  return {
    offstage: translate(offstage[key]),
    preview: prompts[key]?.[language],
    narration: translate(accounts[key]),
  }
}
