import { error } from '@sveltejs/kit'
import { translationFor } from '$lib/server/theories/translations'
import { editionDocument } from '$lib/server/theories/editionPage'
import { editionRows, type Edition } from '$lib/server/theories/editions'
import galleryLabels from '$lib/server/theories/galleryLabels.json'
import { formatTheoryChapter, creatorEditionFor } from '$lib/i18n/theoryPath'
import type { Exhibitor } from '../../../../theories/gallery/catalog'
import type { PageServerLoad } from './$types'

function exhibitors(chapter: number, copy: Edition) {
  const people = new Map<string, Exhibitor>()
  for (const row of editionRows(null, chapter, copy)) {
    const slug = row.profile.split('/').pop()!
    const { author, platform } = row.sources[0]
    const count = (people.get(slug)?.count ?? 0) + 1
    people.set(slug, {
      slug,
      author,
      platform,
      count,
      caption: platform + ' · ' + count + ' ' + copy.label,
    })
  }
  return [...people.values()].sort(
    (a, b) => b.count - a.count || a.slug.localeCompare(b.slug, 'en'),
  )
}

export const load = (async ({ url, cookies, params, setHeaders }) => {
  const doc = await editionDocument(url, cookies)
  const { title, head, heading, suffix, chapter, copy, rows, pages, answers, context, path } = doc
  if (rows[0].profile !== '/theories/creators/' + params.slug) error(404)
  setHeaders(doc.headers)
  const code = creatorEditionFor(url.pathname)
  if (!code) error(404)
  const chapterName = formatTheoryChapter(chapter, code)
  const labels = galleryLabels[code]
  const translate = translationFor(code)!
  const { link } = context
  return {
    title,
    head,
    heading,
    intro: doc.intro,
    check: doc.check,
    suffix,
    chapterName,
    answers,
    path,
    pages,
    more: copy.full,
    sourceLabel: copy.original,
    markdown: link(path + '/source.md'),
    works: rows.map((row) => ({
      slug: params.slug,
      id: row.id,
      edition: row.id + '/' + row.version,
      title: { en: row.title, fr: row.title },
      topic: { en: translate(row.topic), fr: translate(row.topic) },
      summary: translate(row.summary),
      path: row.detail,
      changed: row.chapter,
      href: link(row.detail),
      chapterLabel: copy.chapter + ' ' + row.chapter,
      sources: row.sources.map((source) => ({
        author: source.author,
        platform: source.platform,
        date: source.published,
        url: source.url,
        title: source.originalTitle || copy.original,
        credit: source.credit && translate(source.credit.en),
      })),
    })),
    localizedContent: {
      ...labels,
      '3D creator gallery': '3D · ' + labels['Creator gallery'],
      'Walk with arrow keys or WASD. Drag to turn.':
        labels['Click to walk · Drag to turn · Arrow keys or WASD'],
    },
    slug: params.slug,
    label: copy.label,
    note: copy.note,
    platform: rows[0].sources[0].platform,
    artists: exhibitors(chapter, copy),
  }
}) satisfies PageServerLoad
