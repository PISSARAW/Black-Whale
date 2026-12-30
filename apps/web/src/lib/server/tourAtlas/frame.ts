import { archiveHeader, documentStyles, languageLink, marks } from '$lib/archive/document.server'
import { escapeXml as esc } from '$lib/seo/xml'
import { labels as es } from '../spanishAtlas/labels'
import { labels as pt } from '../portugueseAtlas/labels'
import sheet from './atlas.css?inline'

export const atlasStyles = documentStyles(sheet)

const editions = [
  { code: 'ar', tag: 'ar', label: 'العربية' },
  { code: 'es', tag: 'es', label: 'Español' },
  { code: 'pt-br', tag: 'pt-BR', label: 'Português' },
]
const arabic = {
  tour: 'دليل الجولة',
  map: 'خريطة السفينة',
  questions: 'أسئلة وأجوبة',
  gallery: 'الصور والفيديو',
  shareNav: 'مشاركة',
}
type Location = { path: string; limit?: number; start?: number }

function languages({ path, limit, start }: Location, code: string) {
  const page = path.slice(code.length + 1)
  const time = start ? '?t=' + start : ''
  return editions
    .filter((e) => e.code !== 'ar' || !page.endsWith('/media') || (limit ?? Infinity) >= 359)
    .map((e) =>
      languageLink(
        {
          ...e,
          label: e.code === 'ar' && code !== 'ar' ? 'Árabe' : e.label,
          path: '/' + e.code + page + time,
        },
        code,
      ),
    )
    .join('')
}

export function atlasHeader(location: Location) {
  const { path, limit } = location
  const code = path.split('/')[1]
  const root = '/' + code + '/black-whale/tour'
  const copy =
    code === 'ar' ? arabic : { ...(code === 'es' ? es : pt), map: 'Mapa', tour: 'Visita 3D' }
  const header = archiveHeader({
    code,
    label: editions.find((e) => e.code === code)!.label,
    languages: languages(location, code),
    tools: `<a class="atlas-map" href="/${code}/black-whale/map">${marks.map}${copy.map}</a>`,
  })
  const tabs = [
    ['', copy.tour],
    ['/faq', copy.questions],
    ['/media', copy.gallery],
    ['/share', copy.shareNav],
  ]
  const nav = tabs
    .filter(([suffix]) => suffix !== '/media' || code !== 'ar' || (limit ?? Infinity) >= 359)
    .map(([suffix, label]) => {
      const current = path === root + suffix ? ' aria-current="page"' : ''
      return `<a href="${root + suffix}"${current}>${label}</a>`
    })
    .join('')
  return `<body class="archive-reader" data-archive-view="tour-atlas">${header}
    <main class="archive-inner atlas"><nav class="atlas-tabs" aria-label="${copy.tour}">${nav}</nav>`
}

export function startLink(path: string, label: string) {
  return `<a class="ar-primary document-link" href="${esc(path)}">${marks.route}<span>${esc(label)}</span></a>`
}

export function tourCover(title: string, description: string, action: string) {
  return `<section class="document-hero tour-cover"><div>
    <p class="ar-tag" dir="ltr">Hunter × Hunter / Black Whale 01</p>
    <h1>${esc(title)}</h1><p>${esc(description)}</p>${action}</div>
    <img alt="" src="/voyage/black-whale-at-sea.jpg" width="960" height="636"></section>`
}

export function heading(title: string, description: string, tag = 'Black Whale 01') {
  return `<header class="atlas-title"><p class="ar-tag" dir="ltr">${esc(tag)}</p>
    <h1>${esc(title)}</h1><p>${esc(description)}</p></header>`
}
