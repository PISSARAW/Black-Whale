import type { Locale } from '$lib/i18n/config'

type Translation = {
  title: string
  genre: string
  synopsis: string
  direction: string
}

type Character = { id: string; name: string }

export type Film = {
  slug: string
  copy: Record<Locale, Translation>
  cast: Character[]
  format?: 'clip'
  chapters?: readonly [first: number, last: number]
  trailer?: {
    seconds: number
    width: number
    height: number
    captions?: readonly Locale[]
  }
}

export const FILMS: readonly Film[] = [
  {
    slug: 'hisoka-vs-chrollo',
    chapters: [351, 357],
    trailer: { seconds: 99.46, width: 1280, height: 720, captions: ['fr', 'en'] },
    cast: [
      { id: 'hisoka', name: 'Hisoka' },
      { id: 'chrollo-lucilfer', name: 'Chrollo Lucilfer' },
    ],
    copy: {
      en: {
        title: 'Hisoka vs Chrollo',
        genre: 'Action · Duel',
        synopsis:
          'At Heavens Arena, Hisoka finally gets the fight he has been waiting for. Chrollo takes him into the stands, where the crowd becomes part of the match.',
        direction:
          'The fight moves between the ring and the stands. Wide shots keep the geography legible while close-ups follow the decisions both fighters make under pressure.',
      },
      fr: {
        title: 'Hisoka vs Chrollo',
        genre: 'Action · Duel',
        synopsis:
          'À la Tour Céleste, Hisoka obtient enfin le duel qu’il attendait. Chrollo l’entraîne dans les gradins, où le public devient partie prenante du combat.',
        direction:
          'Le duel passe du ring aux gradins. Les plans larges gardent l’arène lisible et les gros plans suivent les décisions que les deux combattants prennent sous pression.',
      },
    },
  },
  {
    slug: 'silent-majority',
    chapters: [369, 370],
    cast: [
      { id: 'kurapika', name: 'Kurapika' },
      { id: 'loberry', name: 'Loberry' },
      { id: 'sayird', name: 'Sayird' },
      { id: 'bill', name: 'Bill' },
    ],
    trailer: { seconds: 109, width: 960, height: 540, captions: ['fr', 'en'] },
    copy: {
      en: {
        title: 'Silent Majority: Eleven Seconds',
        genre: 'Mystery · Thriller',
        synopsis:
          'Envoys gather aboard the Black Whale for a Nen lesson. When Loberry notices a presence no one else can see, the room turns into a crime scene waiting to happen.',
        direction:
          'The trailer stays close to the room and its witnesses. Eyelines, pauses and the space between guards carry the suspicion.',
      },
      fr: {
        title: 'Silent Majority : Onze Secondes',
        genre: 'Mystère · Thriller',
        synopsis:
          'À bord du Black Whale, des gardes se retrouvent pour un cours de Nen. Quand Loberry perçoit une présence que les autres ignorent, la pièce prend l’allure d’une scène de crime avant même que le drame éclate.',
        direction:
          'La bande-annonce reste à hauteur des témoins. Les regards, les silences et la distance entre les gardes installent le soupçon.',
      },
    },
  },
  {
    slug: 'morenas-game',
    chapters: [407, 410],
    cast: [
      { id: 'morena-prudo', name: 'Morena Prudo' },
      { id: 'borksen', name: 'Borksen' },
    ],
    trailer: { seconds: 90, width: 960, height: 402, captions: ['fr', 'en'] },
    copy: {
      en: {
        title: 'The Game of Morena',
        genre: 'Psychological thriller',
        synopsis:
          'Borksen sits across from Morena at a card table aboard the Black Whale. She can ask questions and discard answers, but the card she keeps will decide what happens next.',
        direction:
          'Niveau Zéro treats the negotiation as a chamber drama. Hands, glances and the sound of cards carry the changing balance of power.',
      },
      fr: {
        title: 'Niveau Zéro — Le Jeu de Morena',
        genre: 'Thriller psychologique',
        synopsis:
          'À bord du Black Whale, Borksen se retrouve face à Morena autour d’une table de jeu. Elle peut poser des questions et écarter des réponses, mais la carte qu’elle gardera décidera de la suite.',
        direction:
          'Niveau Zéro filme la négociation comme un huis clos. Le mouvement des mains, les regards et le bruit des cartes traduisent les changements de rapport de force.',
      },
    },
  },
  {
    slug: 'beyond-neroes-children',
    cast: [
      { id: 'beyond-netero', name: 'Beyond Netero' },
      { id: 'longhi', name: 'Longhi' },
    ],
    copy: {
      en: {
        title: 'Beyond Netero’s Children',
        genre: 'Dynastic thriller',
        synopsis:
          'A project following the children caught in Beyond Netero’s designs for the succession contest.',
        direction:
          'The project approaches the succession through the families and obligations behind it.',
      },
      fr: {
        title: 'Les Enfants de Beyond Netero',
        genre: 'Thriller dynastique',
        synopsis:
          'Un projet sur les enfants pris dans les plans de Beyond Netero pour la guerre de succession.',
        direction:
          'Le projet aborde la succession par les liens de famille et les obligations dont elle hérite.',
      },
    },
  },
  {
    slug: 'melodys-concert',
    format: 'clip',
    chapters: [383, 383],
    cast: [{ id: 'melody', name: 'Melody' }],
    copy: {
      en: {
        title: 'Melody’s Concert',
        genre: 'Musical drama',
        synopsis:
          'At a royal banquet aboard the Black Whale, Melody raises her flute. The hall gives way to a valley in bloom, where the fighters from Clash hear her perform.',
        direction:
          'The 3D recreation follows the framing of chapter 383, from Melody’s solo to the faces of the people listening.',
      },
      fr: {
        title: 'Le Concert de Senritsu',
        genre: 'Drame musical',
        synopsis:
          'Au banquet royal du Black Whale, Senritsu lève sa flûte. La salle s’efface et les combattants de Clash se retrouvent dans une vallée fleurie pour l’écouter.',
        direction:
          'La recréation 3D reprend le cadrage du chapitre 383, du solo de Senritsu aux réactions du public.',
      },
    },
  },
]

export function filmIsReadable(film: Film, limit: number | null | undefined): boolean {
  return limit == null || (film.chapters !== undefined && film.chapters[1] <= limit)
}

export function readableFilms(limit: number | null | undefined) {
  return FILMS.filter((film) => filmIsReadable(film, limit))
}

export const filmPath = (film: Film) => `/cinema/${film.slug}`
export const filmPoster = (film: Film) => `/cinema-media/${film.slug}.jpg`
export const filmTrailer = (film: Film) => `/cinema-media/${film.slug}.mp4`
export const filmTrailerCaptions = (film: Film, locale: Locale) =>
  `/cinema-media/${film.slug}.${locale}.vtt`
