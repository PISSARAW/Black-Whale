import {
  humanKm,
  scenarios,
  sphereModel,
} from '../../../../../../../packages/canon-compiler/src/geography/atlas/planet'
import { error, type RequestHandler } from '@sveltejs/kit'
import { earthTheoryChapter, earthTheoryPath } from '../../../earthTheory'
import { absoluteUrl, SITE_NAME } from '../../../seo/config'
import { theoryLanguages } from '../../../seo/theoryLanguages'
import { escapeXml as esc } from '../../../seo/xml'
import { theoryLimit } from '../readingLimit'
import editions from './editions.json'
import fieldwork from './fieldwork.json'
import fieldSources from './fieldSources.json'
import references from './references.json'
import { archiveHeader, documentStyles, languageLink } from '$lib/archive/document.server'
import css from './study.css?inline'
import original from './original.html?raw'

const languages = theoryLanguages(earthTheoryPath)
function copy(code: string) {
  if (!Object.hasOwn(editions, code)) error(404)
  return editions[code as keyof typeof editions]
}

function table(rows: string[][]) {
  return (
    '<table>' +
    rows
      .map(
        ([first, ...values]) =>
          '<tr><th scope="row">' +
          esc(first) +
          '</th>' +
          values.map((value) => '<td><bdi>' + esc(value) + '</bdi></td>').join('') +
          '</tr>',
      )
      .join('') +
    '</table>'
  )
}

function links(title: string, indexes: number[]) {
  return bibliography(
    title,
    indexes.map((index) => references[index]),
  )
}

function bibliography(title: string, entries: { name: string; url: string }[]) {
  return (
    '<details><summary>' +
    esc(title) +
    '</summary><ul>' +
    entries
      .map(({ url, name }) => {
        return '<li><a href="' + esc(url) + '"><bdi>' + esc(name) + '</bdi> ↗</a></li>'
      })
      .join('') +
    '</ul></details>'
  )
}

function originalPath(suffix: string) {
  return '/fr' + earthTheoryPath + (suffix ? suffix + '&amp;' : '?') + 'original=fr'
}

export function studyPage(code: string, suffix: string, chapter: number) {
  const language = languages.find((item) => item.code === code)
  if (!language) error(404)
  const { tag, path } = language
  const c = copy(code)
  const f = fieldwork[code as keyof typeof fieldwork]
  const number = (value: number, precision = 0) =>
    new Intl.NumberFormat(tag, { maximumFractionDigits: precision }).format(value)
  const models = scenarios
  const distance = (height: number, circumference: number) =>
    number(sphereModel(circumference).horizonKm(height)) + ' km'
  const note = (chapters: string, content: string) =>
    `<p><small>${esc(c.chapter)} <bdi>${chapters}</bdi></small> · ${esc(content)}</p>`
  const fleet = chapter >= 398 ? note('398', f.fleet) : ''
  const coast = chapter >= 361 ? note('361', f.coast) : ''

  const canonical = absoluteUrl(path)
  const root = code === 'fr' ? '/fr' : ''
  const title = esc(c.title + ' · Hunter Earth · ' + SITE_NAME)
  const alternates = languages
    .map((item) => `<link rel="alternate" hreflang="${item.tag}" href="${absoluteUrl(item.path)}">`)
    .join('')
  const bar = archiveHeader({
    code,
    label: c.name,
    tools: `<a href="${root}/theories${suffix}">← ${esc(c.theories)}</a>`,
    languages: languages
      .map((item) =>
        languageLink({ ...item, path: item.path + suffix, label: copy(item.code).name }, code),
      )
      .join(''),
  })
  const sections = [
    c.shoreTitle,
    c.humanTitle,
    c.lakeTitle,
    c.arrivalTitle,
    c.planetTitle,
    c.skyTitle,
    f.horizonTitle,
    f.seasons,
    f.verdict,
  ]
  const contents = sections
    .map((name, i) => `<a href="#study-${i + 1}"><bdi>0${i + 1}</bdi> ${esc(name)}</a>`)
    .join('')
  const format = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 })
  const base = humanKm.width
  const calculator = [
    [c.world, 1],
    [c.limit + ' · ' + c.radius, 77.69 / 43],
    [c.lake + ' · ' + c.height, 501 / 43],
    ['Reddit · ' + c.width, 452 / 23],
  ] as const
  const output = calculator
    .map(
      ([name, factor]) =>
        `<div>${esc(name)} <bdi><output for="width" data-factor="${factor}">${format.format(base * factor)}</output> km</bdi></div>`,
    )
    .join('')
  const heading = (n: number, name: string) =>
    `<h2><span id="study-${n}">0${n}</span> ${esc(name)}</h2>`
  return `<!doctype html>
<html lang="${tag}" dir="${code === 'ar' ? 'rtl' : 'ltr'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${esc(c.intro)}">
<link rel="canonical" href="${canonical}">${alternates}
<link rel="alternate" hreflang="x-default" href="${absoluteUrl(earthTheoryPath)}">
<meta property="og:type" content="article"><meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(c.intro)}"><meta property="og:url" content="${canonical}">
${documentStyles(css)}<script defer src="/earth-theory.js"></script></head>
<body class="archive-reader" data-archive-view="planet-study">${bar}
<main class="archive-inner"><article>
<header class="document-hero">
<div><small class="ar-tag">Hunter Earth / ${esc(c.hypothesis)}</small><h1>${esc(c.title)}</h1>
<p class="by">Bruney · Explore Black Whale · <time datetime="2026-12-28">2026-12-28</time> · ${esc(c.chapter)} 359${chapter >= 398 ? ' · 361 · 398' : chapter >= 361 ? ' · 361' : ''}</p>
<p class="intro">${esc(c.intro)}</p>
<a class="ar-primary document-link" href="${root}/earth${suffix}">Hunter Earth ↗</a></div>
<img src="/earth/globe-preview.webp" alt="" width="580" height="580"></header>
<div class="study"><nav aria-label="${esc(c.title)}">${contents}<a href="#sources">${esc(c.sources)}</a></nav>
<div class="paper"><figure><svg viewBox="0 0 640 376" role="img" aria-label="${esc(c.diagram)}">
<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#7abcf0" stroke-opacity=".2"/></pattern>
<radialGradient id="ocean"><stop stop-color="#1b547d"/><stop offset="1" stop-color="#10283f"/></radialGradient></defs>
<rect x="20" y="18" width="600" height="340" rx="12" stroke="#82bee9" stroke-dasharray="6 4" fill="url(#ocean)"/>
<rect x="20" y="18" width="600" height="340" rx="12" fill="url(#grid)"/>
<circle cx="320" cy="188" r="52.83" fill="#101d26" stroke="#7ee5c9" stroke-dasharray="5 3"/>
<rect x="305.38" y="178.07" width="29.24" height="19.85" fill="#94ebd0"/>
<circle cx="347" cy="185.3" r="5" fill="#ffd076"/>
<path d="M347 185L410 223H465M48 297v10h100v-10" stroke="#ffd076" fill="none" stroke-width="2"/>
<g fill="#fff" font-size="21" direction="ltr"><text x="48" y="58">600 000 × 340 000 km</text><text x="48" y="338">100 000 km</text><text x="553" y="58">N ↑</text><text x="470" y="230">●</text></g></svg>
<figcaption>${esc(c.diagram)} · ${esc(c.lake)} <span>■ ${esc(c.world)}</span> ◯ ${esc(c.limit)} <b>● ${esc(c.landing)}</b></figcaption></figure>
${heading(1, c.shoreTitle)}<p>${esc(c.shore)}</p>
${table([
  ['338 → 342', '−15°', '≈ +6°'],
  ['148 → 342', '−34°', '≈ −7°'],
  [c.tree, '338', 'N + 11° →'],
])}
<p>341 · 342 · 344 / Ai · Brion · Hellbell · Pap · Zobae</p>
${heading(2, c.humanTitle)}<p>${esc(c.human)}</p>
${table([
  ['Greed Island', '60 km × 710 / 79', '≈ 539 km'],
  ['540 km', '× 81 / 16', '≈ 2 734 km'],
  [c.world, '× 246 / 23', '29 241 × 19 851 km'],
  ['≈ 29 198 km', '≈ 24 700 km', '24 000 – 32 000 km'],
])}
<p>${esc(c.travel)}</p>${table([
    ['Barusa', '≈ 29 216 km'],
    ['Pata – Kuen', '50.7 px → 78 km'],
    ['Pata – Dori', '117 px → 179 km'],
    ['Inninge – Dori', '316 km'],
    ['38 · 22', '98.7 px → 15.66%'],
    ['72 h × 41.7 km/h', '≈ 19 200 km'],
    ['72 h × 63.6 km/h', '≈ 29 241 km'],
    ['72 h × 65 km/h', '≈ 29 900 km'],
  ])}
${heading(3, c.lakeTitle)}<p>${esc(c.lakes)}</p>
${table([
  [c.scenario, c.width, c.height],
  ['A', '129 000 km', '78 600 km'],
  ['B', '156 000 km', '77 000 km'],
  ['C · Hunter Earth', '≈ 600 000 km', '≈ 340 000 km'],
  ['342 · 1 216 × 1 920 px', '825 px ≈ 561 000 km', '501 / 155.38 ≈ 3.224'],
  ['Reddit · 2022', '574 649 km', '452 / 23'],
  ['Hunter Earth · v0', '619 000 km', '342 300 km'],
])}
<p>${esc(c.scale)}</p>
<section class="calc"><label for="width">${esc(c.world)} · ${esc(c.width)} (km)</label>
<input id="width" type="range" min="24000" max="32000" step="1" value="${base}">
${output}<button type="button" id="reset" class="ar-primary">${esc(c.reset)}</button></section>
${heading(4, c.arrivalTitle)}<p>${esc(c.arrival)}</p>
${table([
  ['349 · 359', '→ E', '↑ N'],
  [c.explorers, '216 / 427 ≈ 0.51 R', '22 / 427 ≈ 0.05 R'],
  ['R ≈ 52 831 km', '26 800 km', '2 700 km'],
  [c.passengers, '32 100 km', '5 100 km'],
  ['359 ↔ 342', '3.2 ×', '1.8 ×'],
])}
<p>${esc(c.maps)}</p><p>${esc(c.sailing)}</p>
${table([
  ['21 × 24 h', '20 343 km', '40.36 km/h ≈ 21.8 kn'],
  ['(21 + 35) × 24 h', '≈ 54 250 km', '21.8 kn'],
  ['A / B / C ✕', '35 × 24 h', '9.2 / 11.5 / 66 kn'],
])}
${heading(5, c.planetTitle)}<p>${esc(c.planet)}</p>
${table([
  [c.circumference, '↕ 10 000 km', c.solar + ' · 29 241 km'],
  ['1 200 000 km', '3°', '35 min 05 s'],
  ['2 000 000 km', '1.8°', '21 min 03 s'],
  ['3 000 000 km', '1.2°', '14 min 02 s'],
])}
<p>${esc(c.simulation)} · <bdi>2 000 000 km / 2π ≈ 318 310 km</bdi> · ${esc(c.world)} ≈ 1.46%</p>
<p>${esc(c.horizon)} · <bdi>√(2Rh + h²) · h = 1 784 m → 1 066 km (R ≈ 318 310 km)</bdi></p>
${heading(6, c.skyTitle)}<p>${esc(c.sky)}</p>
${table([
  ['Zevil · 16', '65 / 845 px'],
  ['NGL · 84', '460 / 1 920 px'],
  [c.tree + ' · 338', '○'],
  ['1999-01-14 / 1999-01-31', '● 1999-01-17 · ○ 1999-01-31'],
  [c.whale + ' · 37', '(970,565) (1015,566) (1045,570)'],
])}
${table([
  ['64 · 338 · 37', '/ 12', c.trials + ' / 100'],
  [c.whale + ' – NGL', '4', '42'],
  [c.whale + ' – ' + c.tree, '4', '78'],
  ['NGL – ' + c.tree, '3', '100'],
  [c.whale + ' – ' + c.palace, '3', '100'],
])}
<p>${esc(c.random)}</p>
${heading(7, f.horizonTitle)}
<p>${esc(f.horizon)}</p>
${table([
  [c.circumference, c.tree + ' · 1 784 m', '991 m'],
  ...models.map((km) => [number(km) + ' km', distance(1.784, km), distance(0.991, km)]),
])}
${coast}${fleet}
${heading(8, f.seasons)}
${note('182', f.shadows)}
${note('1 · 39 · 64 · 265', f.climate)}
${note('13 · 114 · 146', f.clock)}
<p>${esc(f.bound)}</p>
${heading(9, f.verdict)}
<p>${esc(f.method)}</p>
${table([
  [c.circumference, 'Δφ = 360° × 19 851 / C', f.sunrise],
  ...models.map((km, i) => [
    number(km) + ' km',
    number((360 * humanKm.height) / km, 3) + '°',
    ['13 min 09 s', '7 min 53 s', '5 min 15 s'][i],
  ]),
])}
<p>${esc(f.result)}</p>
${table([
  [f.canon, c.tree + ' · 1 784 m', 'Kukuru · 3 722 m'],
  ...(chapter >= 398 ? [[f.canon, 'Black Whale', '1 500 × 800 × 800 m']] : []),
  [f.reconstruction, c.world, '≈ 29 241 × 19 851 km'],
  [f.reconstruction, c.lake, '≈ 600 000 × 340 000 km'],
  [f.choice, 'C ≈ 2 000 000 km', 'R ≈ 318 310 km'],
  [f.choice, 'Ø ≈ 636 620 km', '4πR² ≈ 1.273 × 10¹² km²'],
  [
    f.share,
    '29 241 × 19 851 km²',
    '≈ ' + number((100 * humanKm.width * humanKm.height * Math.PI) / models[1] ** 2, 3) + '%',
  ],
])}
<p>${esc(c.conclusion)}</p>
<h2><span id="sources">10</span> ${esc(c.sources)}</h2>
<p><a href="${root}/earth${suffix}">Hunter Earth ↗</a> · <a lang="${tag}" href="${originalPath(suffix)}">${esc(c.original)}</a></p>
${links(c.works, [1, 2, 3, 4, 5, 6, 20, 21, 22])}
${links(c.other, [0, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19])}
${links(
  c.skyTitle,
  Array.from({ length: 13 }, (_, i) => i + 23),
)}
${bibliography(
  f.horizonTitle + ' · ' + f.seasons,
  fieldSources.filter((ref) => ref.chapter <= chapter),
)}
${links(c.images, references.map((_, i) => i).slice(36))}
<p>${esc(c.names)} · anna-movies · hunter.noihjp · Springfield · RENOTE · Scribd · H-x-H Unlimited · Ameblo</p>
</div></div></article></main></body></html>`
}

export const GET: RequestHandler = async ({ url, cookies }) => {
  const { chapter, latest } = await theoryLimit(url, cookies)
  if (chapter < earthTheoryChapter) error(404)
  const language = languages.find((item) => item.path === url.pathname.replace(/\/$/, ''))
  if (!language) error(404)
  const suffix = chapter < latest ? '?chapter=' + chapter : ''
  const download = language.code === 'fr' && url.searchParams.get('original') === 'fr'
  return new Response(download ? original : studyPage(language.code, suffix, chapter), {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-language': language.tag,
      'cache-control': 'private, no-store',
      vary: 'Cookie',
      ...(suffix || download ? { 'x-robots-tag': 'noindex' } : {}),
      ...(download
        ? { 'content-disposition': 'attachment; filename="Hunter-Earth-Theorie-fondatrice.html"' }
        : {}),
    },
  })
}
