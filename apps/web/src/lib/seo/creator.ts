import { localizePath, type Locale } from '../i18n/config'
import type { Profile } from '../server/community/profiles'
import { absoluteUrl } from './config'

type Creator = Pick<Profile, 'author' | 'slug' | 'platform'>

function collection(path: string, locale: Locale, entries: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    url: absoluteUrl(localizePath(path, locale)),
    inLanguage: locale,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: entries.length,
      itemListElement: entries.map((entry, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: entry.name,
        url: absoluteUrl(localizePath(entry.path, locale)),
      })),
    },
  }
}

export function creatorMetadata(profile: Profile, locale: Locale) {
  const fr = locale === 'fr'
  const { author, platform, items, aliases, accounts } = profile
  const path = '/theories/creators/' + profile.slug
  const url = absoluteUrl(localizePath(path, locale))
  const title =
    author + ' · ' + platform + (fr ? ' | Théories Hunter × Hunter' : ' | Hunter × Hunter theories')
  const description = fr
    ? 'Parmi les hypothèses discutées par ' +
      author +
      ' sur ' +
      platform +
      ' au sujet du Black Whale, retrouvez « ' +
      items[0].title.fr +
      ' ».'
    : 'Explore the Black Whale theories discussed by ' +
      author +
      ' on ' +
      platform +
      ', including “' +
      items[0].title.en +
      '”.'
  const sameAs = accounts
    .filter((a) => a.origin === 'channel' || a.origin === 'declared')
    .map((a) => a.url)
  return {
    title,
    description,
    jsonLd: {
      ...collection(
        path,
        locale,
        items.map((i) => ({ name: i.title[locale], path: i.path })),
      ),
      '@id': url,
      name: title,
      description,
      about: {
        '@id': url + '#creator',
        '@type': 'Thing',
        name: author,
        ...(aliases.length ? { alternateName: aliases } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      citation: [...new Set(items.map((i) => i.source.url))],
    },
  }
}

export function directoryMetadata(creators: Creator[], locale: Locale) {
  const title =
    locale === 'fr' ? 'Créateurs de théories Hunter × Hunter' : 'Hunter × Hunter theory creators'
  const description =
    locale === 'fr'
      ? 'Retrouvez les théories du Black Whale par auteur, pseudo, plateforme ou sujet et consultez les publications originales.'
      : 'Find Black Whale theories by author, handle, platform or topic and read the original publications.'
  return {
    title,
    description,
    jsonLd: {
      ...collection(
        '/theories/community',
        locale,
        creators.map((c) => ({
          name: c.author + ' · ' + c.platform,
          path: '/theories/creators/' + c.slug,
        })),
      ),
      name: title,
      description,
    },
  }
}
