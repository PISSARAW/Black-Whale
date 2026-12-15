import type { RequestHandler } from '@sveltejs/kit'
import { localizePath, parsePathname } from '$lib/i18n/config'
import { absoluteUrl, SITE_NAME } from '$lib/seo/config'
import { catalogueUrl, licenceUrl } from '$lib/reading/citation'
import { citationAnswers, citationMarkdown } from './citationAnswers'
import { readSpoilerLimit } from './spoiler'

export function citationExport(format: 'json' | 'markdown'): RequestHandler {
  return ({ url, cookies }) => {
    const { locale } = parsePathname(url.pathname)
    const limit = readSpoilerLimit(cookies)
    const source = absoluteUrl(localizePath('/cite', locale))
    const manga = 'Hunter × Hunter © Yoshihiro Togashi / Shueisha'
    const json = format === 'json'
    const body = json
      ? JSON.stringify({
          name: SITE_NAME,
          language: locale,
          source,
          chapterLimit: limit ?? null,
          manga,
          catalogue: { author: 'Ginks', url: catalogueUrl, license: licenceUrl },
          answers: citationAnswers(locale, limit),
        })
      : [
          '# [' + SITE_NAME + '](' + source + ')',
          manga,
          '[Ginks](' + catalogueUrl + ') · [CC BY 4.0](' + licenceUrl + ')',
          citationMarkdown(locale, limit),
        ].join('\n\n')
    return new Response(body, {
      headers: {
        'content-type': (json ? 'application/json' : 'text/markdown') + '; charset=utf-8',
        'content-language': locale,
        'cache-control': 'private, no-store',
        vary: 'Cookie',
        'x-robots-tag': 'noindex',
        link: '<' + source + '>; rel="canonical"',
      },
    })
  }
}
