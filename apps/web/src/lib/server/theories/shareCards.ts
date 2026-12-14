import type { Locale } from '../../i18n/config'
import { escapeXml } from '../../seo/xml'
import type { Profile } from '../community/profiles'

const statuses = {
  unknown: { fr: 'Indices insuffisants', en: 'Insufficient evidence' },
  open: { fr: 'En débat', en: 'Open' },
  confirmed: { fr: 'Confirmée', en: 'Confirmed' },
  refuted: { fr: 'Réfutée', en: 'Refuted' },
  conflict: { fr: 'Preuves contradictoires', en: 'Conflicting evidence' },
}
type Item = Profile['items'][number]
export function theoryCard(item: Item, locale: Locale) {
  const fr = locale === 'fr'
  const { author, platform, published } = item.source
  const delta = item.delta ? ' (' + (item.delta > 0 ? '+' : '') + item.delta + ')' : ''
  const score = item.score === null ? '' : '  ·  ' + item.score + '/100' + delta
  return {
    label: fr ? 'THÉORIE DE FAN' : 'FAN THEORY',
    title: item.title[locale],
    byline: author + '  ·  ' + platform + '  ·  ' + published,
    status: statuses[item.verdict][locale] + score,
    action: fr
      ? 'Examiner les indices et les autres pistes'
      : 'Explore the evidence and competing theories',
    badge: item.id.startsWith('bw-') ? item.id.toUpperCase() + ' · ' + author : author,
  }
}

export function creatorCard(profile: Profile, locale: Locale) {
  const fr = locale === 'fr'
  const count = profile.items.length
  const noun = fr ? (count === 1 ? 'théorie' : 'théories') : count === 1 ? 'theory' : 'theories'
  return {
    label: fr ? 'PROFIL CRÉATEUR' : 'CREATOR PROFILE',
    title: profile.author,
    byline:
      profile.platform +
      '  ·  ' +
      profile.first +
      (profile.first === profile.last ? '' : ' – ' + profile.last),
    status:
      count +
      ' ' +
      noun +
      '  ·  ' +
      profile.publications +
      (profile.publications === 1 ? ' publication' : ' publications'),
    action: fr
      ? 'Découvrir les théories et leurs sources'
      : 'Discover the theories and their sources',
    badge: profile.author,
  }
}

type Card = ReturnType<typeof theoryCard>
function units(value: string) {
  return Array.from(value).reduce(
    (n, c) =>
      n +
      (/[^\u0000-\u024f\u2000-\u206f]/u.test(c)
        ? 1.05
        : /[MW@%]/.test(c)
          ? 1.02
          : /[iljt .,'’]/.test(c)
            ? 0.4
            : /[A-Z]/.test(c)
              ? 0.82
              : 0.72),
    0,
  )
}
function lines(title: string) {
  const rows: string[] = []
  for (const word of title.split(' ')) {
    const last = rows.at(-1)
    if (last && units(last + ' ' + word) <= 19) rows[rows.length - 1] = last + ' ' + word
    else rows.push(word)
  }
  return rows
}

function text(
  value: string,
  x: number,
  style: { y: number; size: number; max: number; color?: string; bold?: boolean },
) {
  const size = Math.min(style.size, Math.floor(style.max / units(value)))
  return (
    '<text x="' +
    x +
    '" y="' +
    style.y +
    '" font-size="' +
    size +
    '" font-weight="' +
    (style.bold ? 'bold' : 'normal') +
    '" fill="' +
    (style.color ?? '#f6f4ec') +
    '">' +
    escapeXml(value) +
    '</text>'
  )
}

const gold = '#f5cb82'
const sea = '#8ddbd6'
function canvas(width: number, height: number, body: string) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    '" height="' +
    height +
    '" viewBox="0 0 ' +
    width +
    ' ' +
    height +
    '" font-family="DejaVu Sans, Noto Sans CJK JP, sans-serif"><rect width="100%" height="100%" fill="#091a2b"/>' +
    body +
    '</svg>'
  )
}

export function badgeSvg(card: Card, chapter: number) {
  return canvas(
    360,
    84,
    [
      '<rect width="5" height="84" fill="' + gold + '"/>',
      text('EXPLORE BLACK WHALE', 17, { y: 19, size: 11, max: 220, color: gold, bold: true }),
      text('Ch. ' + chapter, 283, { y: 19, size: 11, max: 69, color: sea }),
      text(card.badge, 17, { y: 46, size: 19, max: 331, bold: true }),
      text(card.status, 17, { y: 70, size: 14, max: 331, color: sea }),
    ].join(''),
  )
}

export function cardSvg(card: Card, chapter: number) {
  const rows = lines(card.title)
  const step = Math.min(75, Math.floor(230 / rows.length))
  const waves = Array.from(
    { length: 15 },
    (_, i) => '<path d="M760 ' + (400 + i * 14) + ' q110 -90 230 -30 t250 -20"/>',
  ).join('')
  return canvas(
    1200,
    630,
    [
      '<circle cx="1060" cy="210" r="295" fill="#102c42"/>',
      '<g stroke="#326071" stroke-width="2" fill="none">' + waves + '</g>',
      '<g fill="none" stroke="' +
        gold +
        '" stroke-width="4" stroke-linecap="round" transform="translate(1030 192)"><circle r="84"/><circle r="68" stroke-opacity=".4"/><path d="M0 -98 V-74 M0 74 V98 M-98 0 H-74 M74 0 H98 M-26 -21 C-24 -58 36 -56 28 -21 S-4 -5 -4 23 M-4 42 v3" /></g>',
      '<path d="M64 103 H1136 M64 522 H1136" stroke="#477087" stroke-width="2"/>',
      text('EXPLORE BLACK WHALE', 64, { y: 68, size: 28, max: 550, bold: true, color: gold }),
      text('HUNTER × HUNTER', 885, { y: 68, size: 21, max: 250, bold: true, color: sea }),
      text(card.label, 64, { y: 157, size: 22, max: 700, bold: true, color: sea }),
      ...rows.map((row, i) =>
        text(row, 64, {
          y: 195 + Math.round((230 - step * rows.length) / 2) + step * (i + 0.72),
          size: Math.floor(step * 0.78),
          max: 845,
          bold: true,
        }),
      ),
      text(card.byline, 64, { y: 478, size: 29, max: 1040 }),
      text(card.status, 64, { y: 570, size: 26, max: 674, bold: true, color: gold }),
      text(card.action, 64, { y: 603, size: 20, max: 690, color: sea }),
      text('Ch. ' + chapter, 930, { y: 571, size: 31, max: 204, bold: true }),
      text('exploreblackwhale.com', 871, { y: 603, size: 20, max: 268 }),
    ].join(''),
  )
}
