import { localizePath, type Locale } from '../i18n/config'
import { absoluteUrl, SITE_NAME } from './config'
import { escapeXml } from './xml'

type Document = {
  kind: 'theory' | 'creator'
  path: string
  chapter: number
  historical: boolean
  author: string
  platform: string
  title: string
}

export function shareKit(doc: Document, locale: Locale) {
  const fr = locale === 'fr'
  const slug = doc.path.split('/').at(-1)
  const base = '/share/' + doc.kind + '/' + slug + '/'
  const chapter = '?chapter=' + doc.chapter
  const url = absoluteUrl(localizePath(doc.path, locale) + (doc.historical ? chapter : ''))
  const version = doc.kind === 'theory' ? '&v=gold2' : '&v=gold1'
  const card = absoluteUrl(localizePath(base + 'card.png', locale) + chapter + version)
  const badge = absoluteUrl(localizePath(base + 'badge.svg', locale) + chapter + version)
  const credit = doc.author + ' · ' + doc.platform
  const heading = doc.kind === 'creator' ? (fr ? 'Théories de fans' : 'Fan theories') : doc.title
  const title = heading + ' — ' + credit
  const alt = title + ' · Ch. ' + doc.chapter + ' · ' + SITE_NAME
  const html =
    '<a href="' +
    escapeXml(url) +
    '"><img src="' +
    escapeXml(badge) +
    '" width="360" height="84" alt="' +
    escapeXml(alt) +
    '"></a>'
  const markdown = '[![' + alt.replace(/[\\[\]]/g, '\\$&') + '](' + badge + ')](' + url + ')'
  const signature = title + ' · Ch. ' + doc.chapter + '\n' + SITE_NAME + ' — ' + url
  const shareUrl =
    doc.kind === 'theory' ? absoluteUrl(localizePath(doc.path, locale) + chapter) : url
  return { shareUrl, url, card, badge, html, markdown, signature, title, alt }
}
