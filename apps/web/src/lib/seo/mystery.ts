import { localizePath, type Locale } from '../i18n/config'
import { absoluteUrl } from './config'

type ListPage = {
  path: string
  title: string
  description: string
  items: { path: string; name: string }[]
}

export function mysteryMetadata(page: ListPage, locale: Locale) {
  const { title, description, path, items } = page
  return {
    title: title + ' | Hunter × Hunter',
    description,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      inLanguage: locale,
      url: absoluteUrl(localizePath(path, locale)),
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          url: absoluteUrl(localizePath(item.path, locale)),
        })),
      },
    },
  }
}
