import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { dataRoot } from './data-files'
import { canvas, headline, text, whale } from './theories/shareCards'
import type { Cover } from './appCards'

const gold = '#ffcf70'
const white = '#fffaf0'

async function background(poster?: string) {
  const root = import.meta.env.PROD
    ? (import.meta.env.THEORY_OUTPUT ?? 'build') + '/client'
    : 'static'
  const path = poster ? 'cinema-media/' + poster + '.jpg' : 'voyage/black-whale-at-sea.jpg'
  return readFile(resolve(dataRoot(), '../apps/web', root, path), 'base64')
}

function heading(title: string) {
  const { rows, size } = headline(title)
  const font = rows.length === 1 ? 80 : size * 1.25
  const start = 311 - (rows.length - 1) * font * 0.56 + font * 0.34
  return rows
    .map((row, i) =>
      text(row, 68, { y: start + i * font * 1.12, size: font, max: 760, color: white, bold: true }),
    )
    .join('')
}

function overlay(graphic: Cover['graphic']) {
  if (graphic === 'vertical')
    return `<g transform="translate(935 316) rotate(7)">
   <rect x="-119" y="-212" width="238" height="424" rx="32" fill="#060e1a" fill-opacity=".26" stroke="#ffcf70" stroke-width="6"/>
   <circle r="57" fill="#060e1a" fill-opacity=".7"/><path d="M-15 -28 L29 0 L-15 28Z" fill="#fffaf0"/>
   <path d="M-86 168 H86" stroke="#fffaf0" stroke-width="5"/><path d="M-86 168 H8" stroke="#ffcf70" stroke-width="5"/>
   </g>`
  if (graphic === 'network')
    return `<g fill="#ffcf70" stroke="#ffcf70" stroke-width="4">
   <path d="M820 240 L941 307 L1085 191 M941 307 L1054 428 M941 307 L832 399 M820 240 L832 399" fill="none"/>
   <circle cx="820" cy="240" r="13"/><circle cx="941" cy="307" r="24"/><circle cx="1085" cy="191" r="15"/><circle cx="1054" cy="428" r="19"/><circle cx="832" cy="399" r="10"/></g>`
  if (graphic === 'lab')
    return `<g fill="none" stroke="#ffcf70" stroke-width="4" transform="translate(950 315)">
   <circle r="122" opacity=".6"/><circle r="85" opacity=".5"/><path d="M-147 0 H-48 L-24 -58 L12 79 L40 0 H147" stroke-width="8" stroke-linejoin="round"/></g>`
  return ''
}

export async function coverSvg(cover: Cover) {
  const art = await background(cover.poster)
  return canvas(
    1200,
    630,
    [
      `<defs><linearGradient id="shade"><stop stop-color="#060e1a"/><stop offset=".48" stop-color="#070f1c" stop-opacity=".94"/><stop offset="1" stop-color="#090e18" stop-opacity=".06"/></linearGradient></defs>
    <rect width="1200" height="630" fill="#060e1a"/>
    <image x="410" y="-80" width="900" height="790" preserveAspectRatio="xMidYMid slice" xlink:href="data:image/jpeg;base64,${art}"/>
    <rect width="1200" height="630" fill="url(#shade)"/>
    <path d="M68 140 H1132 M68 502 H1132" stroke="#fffaf0" stroke-opacity=".3" stroke-width="2"/>
    <circle cx="100" cy="83" r="36" fill="#ffcf70"/>`,
      overlay(cover.graphic),
      whale(100, 83, 33),
      text('EXPLORE BLACK WHALE', 154, { y: 94, size: 29, max: 500, bold: true, color: white }),
      text(cover.label, 68, { y: 208, size: 28, max: 780, bold: true, color: gold }),
      heading(cover.title),
      text(cover.detail, 68, { y: 455, size: 36, max: 820, bold: true, color: gold }),
      text('exploreblackwhale.com', 68, { y: 574, size: 25, max: 470, color: white }),
      '<path d="M1090 558 H1130 M1115 543 L1130 558 L1115 573" fill="none" stroke="#ffcf70" stroke-width="5"/>',
    ].join(''),
  )
}
