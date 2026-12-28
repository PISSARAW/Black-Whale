import { theoryTag, type TheoryEdition } from '../i18n/theoryPath'
import { localizePath, type Locale } from '../i18n/config'
import type { Revision } from '../server/theories/registry'
import { absoluteUrl, SITE_NAME, SITE_URL } from './config'

type Document = { path: string; profile: string; entry: { current: Revision } }

const theoryLabels: Record<TheoryEdition | Locale, string> = {
  zh: '《獵人》讀者推論',
  ko: '헌터×헌터 가설',
  de: 'Theorie zu Hunter × Hunter',
  it: 'Teoria su Hunter × Hunter',
  id: 'Teori Hunter × Hunter',
  ar: 'نظرية عن هانتر × هانتر',
  ja: 'HUNTER×HUNTER考察',
  ru: 'Теория по Hunter × Hunter',
  'pt-br': 'Teoria de Hunter × Hunter',
  es: 'Teoría de Hunter × Hunter',
  fr: 'Théorie Hunter × Hunter',
  en: 'Hunter × Hunter theory',
}

export function theoryMetadata(data: Document, locale: Locale, edition?: TheoryEdition) {
  const row = data.entry.current
  const source = row.sources[0]
  const headline = row.title[locale]
  const title = headline + ' · ' + source.author + ' | ' + theoryLabels[edition ?? locale]
  const description = source.author + ' (' + source.platform + ') — ' + row.summary[locale]
  const url = absoluteUrl(edition ? '/' + edition + data.path : localizePath(data.path, locale))
  const profile = absoluteUrl(
    edition ? '/' + edition + data.profile : localizePath(data.profile, locale),
  )
  const citation = row.sources.map((item) => ({
    '@type': 'CreativeWork',
    name: item.originalTitle ?? headline,
    url: item.url,
    datePublished: item.published,
    author: {
      '@type': 'Person',
      name: item.author,
      ...(item === source ? { url: profile, '@id': profile + '#creator' } : {}),
    },
  }))
  return {
    title,
    description,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': url,
      headline,
      description,
      url,
      inLanguage: edition ? theoryTag(edition) : locale,
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      about: { '@type': 'CreativeWorkSeries', name: 'Hunter × Hunter' },
      citation,
    },
  }
}
