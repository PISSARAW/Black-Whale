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
const ink = '#191713'
const gold = '#ffcf70'

// Balance the headline at word boundaries. Keep single handles intact, including CJK.
export function headline(title: string) {
  const words = title.split(' ')
  let rows = [title]
  for (const size of [68, 58, 50, 45, 41, 37, 33]) {
    const width = 750 / size
    const limit = size >= 58 ? 1 : size >= 45 ? 2 : 3
    if (words.some((word) => units(word) > width)) continue
    rows = []
    for (const word of words) {
      const last = rows.at(-1)
      if (last && units(last + ' ' + word) <= width) rows[rows.length - 1] = last + ' ' + word
      else rows.push(word)
    }
    if (rows.length > limit) continue
    for (let i = rows.length - 1; i > 0; i--) {
      const previous = rows[i - 1].split(' ')
      while (previous.length > 1) {
        const next = previous.at(-1) + ' ' + rows[i]
        if (units(next) >= units(previous.join(' '))) break
        rows[i] = next
        previous.pop()
      }
      rows[i - 1] = previous.join(' ')
    }
    return { rows, size: rows.length === 3 ? Math.min(size, 37) : size }
  }
  return { rows: [title], size: Math.min(60, Math.floor(750 / units(title))) }
}

type Style = {
  y: number
  size: number
  max: number
  color?: string
  bold?: boolean
  anchor?: 'middle' | 'end'
}
function text(value: string, x: number, style: Style) {
  const size = Math.min(style.size, Math.floor(style.max / units(value)))
  return `<text x="${x}" y="${style.y}" font-size="${size}" text-anchor="${style.anchor ?? 'start'}"
    font-weight="${style.bold ? 'bold' : 'normal'}" fill="${style.color ?? ink}">${escapeXml(value)}</text>`
}

function canvas(width: number, height: number, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
    width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"
    font-family="DejaVu Sans, Noto Sans CJK JP, sans-serif">${body}</svg>`
}

function whale(x: number, y: number, r: number) {
  return `<g transform="translate(${x} ${y}) scale(${r / 100})">
    <circle r="100" fill="${ink}"/>
    <path d="M10 -10 Q22 -47 52 -64 L39 -8 M-76 9 Q5 -33 78 9 Q2 81 -76 9" fill="#e9b952"/>
    <circle cx="-29" cy="8" r="7" fill="${ink}"/>
  </g>`
}

export function badgeSvg(card: Card, chapter: number) {
  return canvas(
    360,
    84,
    [
      '<rect x="1" y="1" width="358" height="82" rx="18" fill="#fff9ee" stroke="#dcac52" stroke-width="2"/>',
      whale(41, 42, 29),
      text('BLACK WHALE', 82, { y: 23, size: 13, max: 155, bold: true }),
      text('Ch. ' + chapter, 342, {
        y: 23,
        size: 12,
        max: 70,
        anchor: 'end',
        color: '#775019',
        bold: true,
      }),
      text(card.badge, 82, { y: 47, size: 18, max: 263, bold: true }),
      text(card.status, 82, { y: 68, size: 14, max: 263, color: '#775019' }),
    ].join(''),
  )
}

export function cardSvg(card: Card, chapter: number, art: string) {
  const { rows, size } = headline(card.title)
  const start = 293 - (rows.length - 1) * size * 0.56 + size * 0.34
  return canvas(
    1200,
    630,
    [
      `<image width="1200" height="630" xlink:href="data:image/png;base64,${art}"/>
    <rect x="147" y="126" width="906" height="386" rx="70" fill="#a3641c" opacity=".17"/>
    <rect x="147" y="120" width="906" height="386" rx="70" fill="#fffdfa" stroke="white" stroke-width="6"/>
    <rect x="158" y="131" width="884" height="364" rx="60" fill="none" stroke="#ecd29b" stroke-width="2"/>
    <path d="M208 222 H992" stroke="#ead8b9" stroke-width="2"/>`,
      whale(231, 180, 28),
      text('BLACK WHALE', 274, { y: 190, size: 28, max: 260, bold: true }),
      text(card.label, 560, { y: 188, size: 21, max: 276, color: '#87550d', bold: true }),
      text('Ch. ' + chapter, 988, { y: 188, size: 22, max: 140, anchor: 'end', bold: true }),
      ...rows.map((row, i) =>
        text(row, 600, {
          y: start + i * size * 1.12,
          size,
          max: 750,
          bold: true,
          anchor: 'middle',
        }),
      ),
      text(card.byline, 600, { y: 387, size: 25, max: 780, anchor: 'middle', color: '#594734' }),
      '<rect x="204" y="412" width="792" height="60" rx="30" fill="#181715"/>',
      text(card.status, 235, { y: 450, size: 22, max: 440, bold: true, color: gold }),
      text('exploreblackwhale.com', 932, {
        y: 449,
        size: 19,
        max: 271,
        color: '#fff9ec',
        anchor: 'end',
      }),
      '<path d="M948 442 H970 M961 433 L970 442 L961 451" stroke="#ffcf70" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    ].join(''),
  )
}
