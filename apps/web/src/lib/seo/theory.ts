import { localizePath, type Locale } from '../i18n/config'
import type { Revision } from '../server/theories/registry'
import { absoluteUrl, SITE_NAME, SITE_URL } from './config'

type Document = { path: string; profile: string; entry: { current: Revision } }

export function theoryMetadata(data: Document, locale: Locale, spanish = false) {
  const row = data.entry.current
  const source = row.sources[0]
  const headline = row.title[locale]
  const title =
    headline +
    ' · ' +
    source.author +
    (spanish
      ? ' | Teoría de Hunter × Hunter'
      : locale === 'fr'
        ? ' | Théorie Hunter × Hunter'
        : ' | Hunter × Hunter theory')
  const description = source.author + ' (' + source.platform + ') — ' + row.summary[locale]
  const url = absoluteUrl(spanish ? '/es' + data.path : localizePath(data.path, locale))
  const profile = absoluteUrl(spanish ? '/es' + data.profile : localizePath(data.profile, locale))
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
      inLanguage: spanish ? 'es' : locale,
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      about: { '@type': 'CreativeWorkSeries', name: 'Hunter × Hunter' },
      citation,
    },
  }
}
