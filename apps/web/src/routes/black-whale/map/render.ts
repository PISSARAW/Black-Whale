import {
  archiveFooter,
  archiveHeader,
  documentStyles,
  languageLink,
  marks,
  tourLink,
} from '$lib/archive/document.server'
import { mapEditions, type MapEdition } from '$lib/server/mapEditions'
import { mapAlternates } from '$lib/reading/mapLanguages'
import { absoluteUrl } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import { relations } from '$lib/server/warRelations'
import { guideLanguages } from '$lib/reading/guideLanguages'
import names from '../../../../../../data/reading/voyage-names.json'
import styles from './map.css?inline'

const regions = ['banquet-hall', 't2-justice', 't3-hospital', 't4-xiyu', 't5-warehouses']
const kinds = { conflict: 0, alliance: 1, cooperation: 2, control: 3, patronage: 3 }
function labels({ code, copy }: MapEdition) {
  const factions: Record<string, string> = {
    'justice-bureau': copy.justice,
    'phantom-troupe': copy.troupe,
    'mafia-xiyu': 'Xi-Yu',
    'mafia-char': 'Cha-R',
    'mafia-heilly': 'Heil-Ly',
  }
  const script =
    code === 'ja' || code === 'ko' || code === 'ar' || code === 'zh' || code === 'ru'
      ? code
      : 'latin'
  const people = new Map(Object.entries(names).map(([id, row]) => [id, row[script]]))
  return (id: string) => people.get(id) ?? factions[id]
}

export function shipMap(edition: MapEdition, limit = Infinity) {
  const { copy, code } = edition
  const name = labels(edition)
  const guide = guideLanguages.find((item) => item.code === code)?.path
  const decks = regions.flatMap((region, i) => {
    if (limit < (i === 3 ? 384 : 359)) return []
    const tier = i + 1
    return [
      {
        tier,
        label: copy.tier + ' ' + tier,
        place: copy.places[i],
        path: '/ship?tier=tier-' + tier + '&location=' + region,
      },
    ]
  })
  const edges = relations('en')
    .filter((row) => row.chapter <= limit)
    .sort((a, b) => a.chapter - b.chapter)
    .map((row) => ({
      from: name(row.from),
      to: name(row.to),
      kind: copy.links[kinds[row.type]],
      chapter: row.chapter,
      href:
        guide && row.chapter >= 359
          ? guide + '#ch-' + row.chapter
          : (code === 'fr' ? '/fr' : '') + '/chapters/' + row.chapter,
    }))
  return { edition, guide, decks, edges }
}
type MapPage = ReturnType<typeof shipMap>

function metadata({ edition: { path, tag, copy }, decks }: MapPage) {
  const title = esc(copy.title + ' · ' + copy.graph)
  const url = absoluteUrl(path)
  const alternates = mapAlternates
    .map((item) => `<link rel="alternate" hreflang="${item.tag}" href="${absoluteUrl(item.path)}">`)
    .join('\n')
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    url,
    inLanguage: tag,
    name: copy.title,
    description: copy.description,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: decks.length,
      itemListElement: decks.map((deck, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: deck.label + ' · ' + deck.place,
        url: url + '#tier-' + deck.tier,
      })),
    },
  }
  return `<title>${title}</title><meta name="description" content="${esc(copy.description)}">
 <link rel="canonical" href="${url}">${alternates}<link rel="alternate" type="text/plain" href="${url}.txt">
 <meta property="og:title" content="${title}"><meta property="og:url" content="${url}">
 <meta property="og:description" content="${esc(copy.description)}">
 <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`
}

function both(path: string) {
  const link = esc(path)
  return `<span dir="ltr"><a hreflang="en" href="${link}">EN</a> · <a hreflang="fr" href="/fr${link}">FR</a></span>`
}
const rooms = [
  'tier-1-banquet-hall',
  'tier-2-ministry-of-justice',
  'tier-3-central-hospital',
  'tier-4-xi-yu-family-office',
  'tier-5-warehouse',
]
function floors({ decks, edition: { copy } }: MapPage) {
  if (!decks.length) return ''
  const entries = decks
    .map(
      ({ tier, path, label, place }) =>
        `<details id="tier-${tier}"><summary>
      <img alt="" width="90" height="58" src="/photos/rooms/${rooms[tier - 1]}.webp">
      <span><small>${esc(label)}</small><strong>${esc(place)}</strong></span>
    </summary><div>${marks.map} ${both(path)}</div></details>`,
    )
    .join('')
  return `<section class="decks" aria-label="${esc(copy.title)}">${entries}</section>`
}

function chart({ edges, edition: { copy } }: MapPage) {
  const rows = edges
    .map(
      ({ from, to, kind, chapter, href }) =>
        `<li><bdi>${esc(from)}</bdi><span>${esc(kind)}</span><bdi>${esc(to)}</bdi><a href="${href}">${esc(copy.chapter)} <bdi>${chapter}</bdi></a></li>`,
    )
    .join('')
  return `<section class="chart" id="relationships">
    <div><h2>${esc(copy.graph)}</h2>${both('/relationships')}</div><ol>${rows}</ol>
    </section>`
}

export function mapHtml(map: MapPage) {
  const {
    edition: { copy, path, code, tag },
    guide,
  } = map
  const tools = `<a href="${path}.txt">TXT ↓</a>`
  const languages = mapEditions
    .map((item) => languageLink({ ...item, label: item.copy.label }, code))
    .join('')
  const back = guide
    ? `<a class="document-link" href="${guide}">${marks.route} ${esc(copy.label)} · Black Whale 01</a>`
    : ''
  return `<!doctype html><html lang="${tag}" dir="${code === 'ar' ? 'rtl' : 'ltr'}"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${metadata(map)}${documentStyles(styles)}</head>
 <body class="archive-reader" data-archive-view="deck-map">${archiveHeader({ code, label: copy.label, languages, tools })}
 <div class="archive-inner"><main>
 <section class="document-hero"><div>
 <small class="ar-tag" dir="ltr">Black Whale 01 / ${esc(copy.tier)}${map.decks.length ? ` × ${map.decks.length}` : ''}</small>
 <h1>${esc(copy.title)}</h1><p>${esc(copy.description)}</p>
 <div class="map-tools"><a href="#relationships" class="ar-primary">${esc(copy.graph)} ↓</a>
 <div>${marks.map} ${both('/ship')}</div></div>
 ${back}${tourLink(code)}</div>${floors(map)}</section>
 ${chart(map)}</main>${archiveFooter()}</div></body></html>`
}
export function mapText({ edition: { copy, path }, decks, edges }: MapPage) {
  return [
    '# ' + copy.title,
    absoluteUrl(path),
    copy.description,
    ...decks.map((d) => d.label + ' · ' + d.place + ' · ' + absoluteUrl(d.path)),
    '## ' + copy.graph,
    ...edges.map((row) =>
      [row.from, row.kind, row.to, copy.chapter + ' ' + row.chapter, absoluteUrl(row.href)].join(
        ' · ',
      ),
    ),
    'Hunter × Hunter © Yoshihiro Togashi / Shueisha · Ginks · CC BY 4.0',
  ].join('\n')
}
