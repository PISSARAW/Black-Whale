import { localizePath, parsePathname } from '../../i18n/config'
import { absoluteUrl } from '../../seo/config'
import { escapeXml } from '../../seo/xml'
import { creatorSlug } from '../community/profiles'
import { theories } from './catalog'
import { theoryPath } from './paths'
import { registryAt } from './registry'
import { theoryLimit } from './readingLimit'
import type { Cookies } from '@sveltejs/kit'

export async function publicationContext(url: URL, cookies: Cookies) {
  const { chapter, latest } = await theoryLimit(url, cookies)
  const { locale } = parsePathname(url.pathname)
  const suffix = chapter < latest ? '?chapter=' + chapter : ''
  const link = (path: string) => absoluteUrl(localizePath(path, locale) + suffix)
  return { chapter, locale, link, suffix }
}

export async function publications(url: URL, cookies: Cookies) {
  const { chapter, locale, link } = await publicationContext(url, cookies)
  const creators = new Map<
    string,
    { slug: string; name: string; platform: string; url: string; markdown: string }
  >()
  const items = registryAt(theories, chapter).map(({ id, current, previous }) => {
    const source = current.sources[0]
    const slug = creatorSlug(source)
    creators.set(slug, {
      slug,
      name: source.author,
      platform: source.platform,
      url: link('/theories/creators/' + slug),
      markdown: link('/theories/creators/' + slug + '/source.md'),
    })
    return {
      id,
      version: previous.length + 1,
      chapter: current.chapter,
      creator: slug,
      url: link(theoryPath(id)),
      markdown: link(theoryPath(id) + '/source.md'),
      title: current.title[locale],
      summary: current.summary[locale],
      sources: current.sources.map(
        ({ author, platform, published, url, originalTitle, credit }) => ({
          author,
          platform,
          published,
          url,
          originalTitle,
          credit: credit?.[locale],
        }),
      ),
    }
  })
  return {
    locale,
    chapter,
    kind: 'fan-theories',
    url: link('/theories'),
    markdown: link('/theories/sources.md'),
    answers: link('/theories/answers.json'),
    graph: link('/theories/graph.jsonld'),
    creators: [...creators.values()],
    items,
  }
}

export function publicationHeaders(locale: string) {
  return {
    'content-language': locale,
    'cache-control': 'private, no-store',
    vary: 'Cookie',
    'x-robots-tag': 'noindex',
  }
}

export function rss({ locale, url, items }: Awaited<ReturnType<typeof publications>>) {
  const fr = locale === 'fr'
  const entries = items.map((item) => {
    const source = item.sources[0]
    const title = escapeXml(item.title + ' — ' + source.author)
    const description = escapeXml(
      [item.summary, source.credit, source.platform + ' · ' + source.published]
        .filter(Boolean)
        .join(' '),
    )
    return `<item><title>${title}</title><link>${escapeXml(item.url)}</link>
   <guid isPermaLink="false">exploreblackwhale:${locale}:${escapeXml(item.id)}:${item.version}</guid>
   <description>${description}</description><dc:creator>${escapeXml(source.author)}</dc:creator>
   <dc:source>${escapeXml(source.url)}</dc:source></item>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>
<title>Explore Black Whale · ${fr ? 'Théories de fans' : 'Fan theories'}</title>
<link>${escapeXml(url)}</link><language>${locale}</language>
<description>${fr ? 'Hypothèses de fans par date de la source originale.' : 'Fan theories by original publication date.'}</description>
${entries.join('\n')}
</channel></rss>`
}
