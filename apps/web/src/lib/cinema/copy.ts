import type { Film } from './catalog'
import type { Locale } from '$lib/i18n/config'

export const cinemaCopy = {
  en: {
    nav: 'Cinema',
    heading: 'Black Whale Cinema',
    intro:
      'Explore Hunter × Hunter through fan films, animated shorts, Nen demonstrations and games aboard the Black Whale and on Greed Island.',
    collection: 'The catalogue',
    trailer: 'Trailer',
    watchTrailer: 'Watch the trailer',
    film: 'Full film',
    clip: 'Clip',
    details: 'See the film page',
    mangaChapter: 'Manga chapter',
    hisokaCut:
      'The fight on YouTube covers chapters 351–356. The trailer draws on chapters 351–357.',
    watchFilm: 'Watch the film',
    project: 'In development',
    back: 'All films',
    synopsis: 'Synopsis',
    direction: 'Director’s note',
    cast: 'Characters',
    chapters: 'Manga chapters',
    timeline: 'Explore the timeline',
    playGame: 'Play Morena’s game',
    playClash: 'Enter Clash',
    related: 'More from Black Whale Cinema',
    youtube: 'Watch on YouTube',
    moments: 'Video chapters',
    transcript: 'Timed transcript and subtitles',
    localCaptions:
      'Text from the local subtitle track. Text already shown on screen may be omitted.',
    externalCaptions:
      'These files follow the film’s dialogue. Download them for a compatible player. YouTube manages its own captions.',
    rss: 'Subscribe via RSS',
    notice:
      'Unofficial fan adaptations of Hunter × Hunter, created by Yoshihiro Togashi and published by Shueisha.',
    readerLimit: (chapter: number) => `Films through chapter ${chapter}`,
    empty: 'No films are available at your current reading limit.',
    recommendation: 'From Black Whale Cinema',
  },
  fr: {
    nav: 'Cinéma',
    heading: 'Black Whale Cinéma',
    intro:
      'Explorez Hunter × Hunter à travers des films de fans, des courts métrages, des démonstrations de Nen et des jeux à bord du Black Whale et sur Greed Island.',
    collection: 'Le catalogue',
    trailer: 'Bande-annonce',
    watchTrailer: 'Voir la bande-annonce',
    film: 'Film complet',
    clip: 'Clip',
    details: 'Voir la fiche',
    mangaChapter: 'Chapitre du manga',
    hisokaCut:
      'Le combat sur YouTube couvre les chapitres 351–356. La bande-annonce s’inspire des chapitres 351–357.',
    watchFilm: 'Voir le film',
    project: 'En développement',
    back: 'Tous les films',
    synopsis: 'Synopsis',
    direction: 'Intention de réalisation',
    cast: 'Personnages',
    chapters: 'Chapitres du manga',
    timeline: 'Explorer la chronologie',
    playGame: 'Jouer au jeu de Morena',
    playClash: 'Jouer à Clash',
    related: 'À voir aussi',
    youtube: 'Regarder sur YouTube',
    moments: 'Chapitres de la vidéo',
    transcript: 'Transcription minutée et sous-titres',
    localCaptions:
      'Texte de la piste locale. Les textes déjà incrustés à l’écran peuvent être omis.',
    externalCaptions:
      'Traduction française de la piste anglaise du film. Fichiers à télécharger pour un lecteur compatible. YouTube gère ses propres sous-titres.',
    rss: 'S’abonner au flux RSS',
    notice:
      'Adaptations non officielles de Hunter × Hunter, créé par Yoshihiro Togashi et publié par Shueisha.',
    readerLimit: (chapter: number) => `Films jusqu’au chapitre ${chapter}`,
    empty: 'Aucun film disponible avec votre limite de lecture actuelle.',
    recommendation: 'À voir dans Black Whale Cinéma',
  },
} as const

export function chaptersLabel(film: Film, locale: Locale): string | null {
  if (!film.chapters) return null
  const [first, last] = film.chapters
  const copy = cinemaCopy[locale]
  return first === last ? `${copy.mangaChapter} ${first}` : `${copy.chapters} ${first}–${last}`
}
