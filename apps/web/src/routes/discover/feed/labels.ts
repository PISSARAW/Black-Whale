import type { Article } from './feed'

export const labels = {
  fr: {
    personal: 'Pour toi',
    latest: 'Actualités',
    saved: 'Abonnements et favoris',
    bookmarks: 'Favoris',
    subject: 'Sujet suivi',
    preference: 'Rubrique préférée',
    all: 'Tout',
    chapter: 'Chapitres',
    theory: 'Théories',
    film: 'Cinéma',
  },
  en: {
    personal: 'For you',
    latest: 'Latest',
    saved: 'Following and favorites',
    bookmarks: 'Favorites',
    subject: 'Following',
    preference: 'Preferred section',
    all: 'All',
    chapter: 'Chapters',
    theory: 'Theories',
    film: 'Cinema',
  },
}
export { dateLabel } from '$lib/components/editorial/date'
export function duration(seconds: number) {
  const total = Math.round(seconds)
  const hours = Math.floor(total / 3600)
  const min = Math.floor(total / 60) % 60
  return (
    (hours ? hours + ':' + String(min).padStart(2, '0') : min) +
    ':' +
    String(total % 60).padStart(2, '0')
  )
}
export function reason(item: Article, fr: boolean) {
  if (item.followed) return fr ? 'Abonnement' : 'Following'
  if (item.favorite) return fr ? 'Dans tes favoris' : 'In your favorites'
  const copy = labels[fr ? 'fr' : 'en']
  if (item.topic) return copy.subject + ' · ' + item.topic
  if (item.related) return fr ? 'Même auteur qu’un favori' : 'By an author in your favorites'
  if (item.interest) return copy.preference
  return ''
}
export function category(item: Article, fr: boolean) {
  if (item.kind === 'chapter') return (fr ? 'Chapitre ' : 'Chapter ') + item.chapter
  if (item.kind === 'theory') return fr ? 'Théorie' : 'Theory'
  return fr ? 'Cinéma' : 'Cinema'
}
