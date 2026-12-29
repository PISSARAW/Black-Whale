import type { Film } from './catalog'

const kurapika = { id: 'kurapika', name: 'Kurapika' }
const firstDay = [kurapika, { id: 'prince-woble', name: 'Woble' }]

export const additions: readonly Film[] = [
  {
    slug: 'lukso',
    collection: 'films',
    cast: [kurapika],
    spoilerThrough: 0,
    copy: {
      fr: {
        title: 'LUKSO — Les souvenirs de Kurapika',
        genre: 'Tome 0 · Aventure',
        synopsis:
          'Dans la forêt de Lukso, un livre venu du monde extérieur donne à Kurapika et Pairo une idée. Et si les deux amis quittaient le village ?',
      },
      en: {
        title: 'LUKSO — Kurapika’s Memories',
        genre: 'Volume 0 · Adventure',
        synopsis:
          'In the forest of Lukso, a book from the outside world gives Kurapika and Pairo an idea. What if the two friends left their village?',
      },
    },
  },
  {
    slug: 'silent-majority-theories',
    collection: 'archives',
    cast: [kurapika],
    spoilerThrough: 420,
    copy: {
      fr: {
        title: 'Qui contrôle Silent Majority ?',
        genre: 'Arène des théories · Jusqu’au chapitre 420',
        synopsis:
          'Onze secondes dans la chambre 1014, quatorze créateurs et des suspects différents. Revoyez le cours de Nen de Kurapika en 3D et confrontez leurs hypothèses.',
      },
      en: {
        title: 'Who Controls Silent Majority?',
        genre: 'Theory Arena · Through chapter 420',
        synopsis:
          'Fourteen creators disagree about eleven seconds in Suite 1014. Replay Kurapika’s Nen class in 3D and compare their suspects.',
      },
    },
  },
  {
    slug: 'lukso-promise',
    collection: 'films',
    cast: [kurapika],
    spoilerThrough: 0,
    copy: {
      fr: {
        title: 'LUKSO — La promesse',
        genre: 'Tome 0 · Aventure',
        synopsis:
          'Quand Sheila leur confie un livre, Kurapika et Pairo se mettent à rêver de voyages. Cette seconde bande-annonce revient sur la promesse des deux amis.',
      },
      en: {
        title: 'LUKSO — The Promise',
        genre: 'Volume 0 · Adventure',
        synopsis:
          'A book from Sheila sets Kurapika and Pairo dreaming of distant places. The second trailer follows the promise they make to each other.',
      },
    },
  },
  {
    slug: 'day-one',
    collection: 'archives',
    format: 'clip',
    cast: firstDay,
    spoilerThrough: 365,
    copy: {
      fr: {
        title: 'Jour 1 — À bord du Black Whale',
        genre: 'Reconstitution en 3D',
        synopsis:
          'Suivez le départ du navire et les premières heures de la traversée. D’une salle à l’autre, la carte permet de situer les événements simultanés.',
      },
      en: {
        title: 'Day 1 — Aboard the Black Whale',
        genre: '3D reconstruction',
        synopsis:
          'Follow the departure and the first hours of the crossing. Move between rooms on the map to see which events unfold at the same time.',
      },
    },
  },
  {
    slug: 'day-one-kurapika',
    collection: 'archives',
    format: 'clip',
    cast: firstDay,
    spoilerThrough: 365,
    copy: {
      fr: {
        title: 'Jour 1 — Kurapika et les premières victimes',
        genre: 'Reconstitution en 3D',
        synopsis:
          'Peu après le départ, un garde de Woble est retrouvé mort. Suivez Kurapika pendant les neuf premières heures du voyage. Les pointillés indiquent des trajets supposés.',
      },
      en: {
        title: 'Day 1 — Kurapika and the First Deaths on Board',
        genre: '3D reconstruction',
        synopsis:
          'One of Woble’s guards is found dead shortly after departure. Follow Kurapika through the first nine hours of the voyage. Dashed lines mark possible routes.',
      },
    },
  },
  {
    slug: 'kaiser-melody',
    collection: 'shorts',
    format: 'clip',
    cast: [
      { id: 'kaiser', name: 'Kaiser' },
      { id: 'melody', name: 'Melody' },
    ],
    spoilerThrough: 420,
    copy: {
      fr: {
        title: 'Kaiser et Melody — Peut-on mentir avec son cœur ?',
        genre: 'Romance · VOSTFR',
        synopsis:
          'Kaiser déclare sa flamme à Melody. Elle écoute son cœur et entend un rythme qui la fait douter. Au casque, pouvez-vous distinguer les deux battements ?',
      },
      en: {
        title: 'Kaiser and Melody — Can a Heart Lie?',
        genre: 'Romance · French subtitles',
        synopsis:
          'When Kaiser tells Melody he loves her, something in his heartbeat makes her doubt him. Listen on headphones to hear both hearts.',
      },
    },
  },
]
