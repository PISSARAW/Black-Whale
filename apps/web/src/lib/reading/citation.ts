import { citationLink, type CitationFormat } from '../analytics/citations'
import { escapeXml } from '$lib/seo/xml'
import type { Locale } from '$lib/i18n/config'
import { SITE_NAME, absoluteUrl } from '$lib/seo/config'

export interface Reference {
  title: string
  path: string
  chapters: number[]
}
export const catalogueUrl = 'https://github.com/PISSARAW/Black-Whale'
export const licenceUrl = 'https://creativecommons.org/licenses/by/4.0/'

export function citation(reference: Reference, locale: Locale, tagged = false) {
  const { path, title, chapters } = reference
  const source = chapters.length
    ? 'Yoshihiro Togashi, Hunter × Hunter, ' +
      (locale === 'fr' ? 'chap. ' : 'ch. ') +
      chapters.join(', ') +
      ' · Shueisha'
    : locale === 'fr'
      ? 'Ressource de fans'
      : 'Fan resource'
  const url = absoluteUrl(path)
  const link = (format: CitationFormat) => (tagged ? citationLink(url, format) : url)
  const label = SITE_NAME + ' · ' + title
  const clean = label.replaceAll(/[\]|{}[]/g, '')
  return {
    text: source + '\n' + label + '\n' + link('text'),
    markdown: source + ' — [' + clean + '](' + link('markdown') + ')',
    html:
      escapeXml(source) +
      ' — <a href="' +
      escapeXml(link('html')) +
      '">' +
      escapeXml(label) +
      '</a>',
    wiki: '<ref>' + source + ' — [' + link('wiki') + ' ' + clean + ']</ref>',
  }
}
