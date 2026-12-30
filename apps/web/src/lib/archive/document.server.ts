import { render } from 'svelte/server'
import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
import { SITE_NAME } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import { arabicTourLink } from '$lib/reading/arabicTour'
import styles from './document.css?inline'

// These standalone documents retain their native forms, fragment links and text exports.
const icon = (name: 'ship' | 'globe' | 'map' | 'shield' | 'route', size = 20) =>
  render(VoyageIcon, { props: { name, size } }).body

export const marks = {
  ship: icon('ship', 40),
  globe: icon('globe'),
  shield: icon('shield'),
  map: icon('map'),
  route: icon('route'),
}

export function documentStyles(sheet: string) {
  return `<link rel="icon" type="image/svg+xml" href="/favicon.svg"><style>${styles}\n${sheet}</style>`
}

type Header = {
  code: string
  label: string
  languages: string
  tools: string
}
export function archiveHeader({ code, label, languages, tools }: Header) {
  const home = code === 'fr' ? '/fr' : '/'
  return `<header class="archive-bar">
    <a class="brand" dir="ltr" href="${home}">${marks.ship}<span>${SITE_NAME}</span></a>
    <div class="tools">${tools}
      <details class="languages">
        <summary>${marks.globe}<bdi>${esc(label)}</bdi></summary>
        <nav dir="ltr">${languages}</nav>
      </details>
    </div>
  </header>`
}

export function languageLink(
  item: { code: string; tag: string; path: string; label: string },
  current: string,
) {
  return `<a lang="${item.tag}" hreflang="${item.tag}" dir="auto" href="${esc(item.path)}"${item.code === current ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`
}

export function tourLink(code: string) {
  if (code === 'ar') return arabicTourLink
  if (code === 'pt-br')
    return '<p><a href="/pt-br/black-whale/tour">Visita virtual ao Black Whale em 3D</a></p>'
  if (code === 'es')
    return '<p><a href="/es/black-whale/tour">Visita virtual al Black Whale en 3D</a></p>'
  return ''
}

export function archiveFooter(reference = '') {
  return `<footer>${reference}<p dir="ltr">Hunter × Hunter © Yoshihiro Togashi / Shueisha · <a href="https://github.com/PISSARAW/Black-Whale">Ginks</a> · <a href="https://creativecommons.org/licenses/by/4.0/" rel="license">CC BY 4.0</a></p></footer>`
}
