import { localizePath, type Locale } from '$lib/i18n/config'
import { absoluteUrl } from '$lib/seo/config'
import type { CitableAnswer } from '$lib/seo/theoryAnswers'
import type { Film } from './catalog'
import { cinemaCopy } from './copy'
import { videoMetadata, type WatchVideo } from './watch'
import { durationSeconds } from './youtube'

export type Edition = { film: Film; video: WatchVideo | null; path: string; locale: Locale }

function references({ film, video }: Edition) {
  if (!film.chapters) return []
  const [first, last] = film.chapters
  // The published cut ends one chapter earlier than the trailer.
  const end = video?.kind === 'youtube' && video.video.id === 'uzu1ua9Agmo' ? 356 : last
  return Array.from({ length: end - first + 1 }, (_, index) => first + index)
}

function runtime(duration: string) {
  const seconds = durationSeconds(duration)
  return [Math.floor(seconds / 60) + ' min', (seconds % 60) + ' s']
    .filter((part) => !part.startsWith('0 '))
    .join(' ')
}

export function citationSheet(edition: Edition) {
  const { film, video, path, locale } = edition
  const page = absoluteUrl(localizePath(path, locale))
  const metadata = video && videoMetadata({ film, video, path, locale })
  const name = metadata?.name ?? film.copy[locale].title
  const source = metadata?.source ?? metadata?.contentUrl
  const answers = editionAnswers(
    {
      edition,
      name,
      page,
      source,
      description: metadata?.description ?? film.copy[locale].synopsis,
    },
    metadata,
  )
  return {
    page,
    name,
    answers,
    source,
    publishedAt: metadata?.publishedAt,
  }
}

type Details = {
  edition: Edition
  name: string
  page: string
  source?: string
  description: string
}
type Add = (id: string, pair: [string, string], citations: string[]) => void

function editionAnswers(details: Details, metadata: ReturnType<typeof videoMetadata> | null) {
  const { edition, name, page, source, description } = details
  const fr = edition.locale === 'fr'
  const answers: CitableAnswer[] = []
  function add(id: string, pair: [string, string], citations: string[]) {
    answers.push({ id, url: page + '#' + id, question: pair[0], answer: pair[1], citations })
  }
  const title = fr ? '« ' + name + ' »' : '“' + name + '”'
  add(
    'qa-summary',
    [fr ? 'Que présente ' + title + ' ?' : 'What is ' + title + ' about?', description],
    [source ?? page],
  )
  add(
    'qa-origin',
    fr
      ? [
          'S’agit-il d’une adaptation officielle de Hunter × Hunter ?',
          'Non. ' +
            title +
            ' est une création de fans du projet Explore Black Whale, inspirée du manga de Yoshihiro Togashi.',
        ]
      : [
          'Is ' + title + ' an official Hunter × Hunter adaptation?',
          'No. ' +
            title +
            ' is a fan production by Explore Black Whale, inspired by Yoshihiro Togashi’s manga.',
        ],
    [source ?? page],
  )
  if (metadata && source) {
    const host = metadata.source ? 'YouTube' : 'Explore Black Whale'
    const time = runtime(metadata.duration)
    add(
      'qa-watch',
      fr
        ? [
            'Où regarder ' + title + ' et quelle est sa durée ?',
            title + ' dure ' + time + ' et se regarde sur ' + host + '.',
          ]
        : [
            'Where can I watch ' + title + ' and how long is it?',
            title + ' runs for ' + time + ' and is available on ' + host + '.',
          ],
      [source],
    )
  }
  chapterAnswer(edition, title, add)
  return answers
}

function chapterAnswer(edition: Edition, title: string, add: Add) {
  const { locale } = edition
  const fr = locale === 'fr'
  const chapters = references(edition)
  if (chapters.length) {
    const range = [...new Set([chapters[0], chapters[chapters.length - 1]])].join('–')
    const label =
      chapters.length === 1 ? cinemaCopy[locale].mangaChapter : cinemaCopy[locale].chapters
    add(
      'qa-chapters',
      [
        fr
          ? 'Quels passages du manga ont inspiré ' + title + ' ?'
          : 'Which parts of the manga inspired ' + title + '?',
        label + ' ' + range + ' · Hunter × Hunter, Yoshihiro Togashi.',
      ],
      chapters.map((n) => absoluteUrl(localizePath('/chapters/' + n, locale))),
    )
  }
}
