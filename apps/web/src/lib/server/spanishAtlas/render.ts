import { alternateQuestions, regionalQuestions } from './variants'
import { catalogueUrl, licenceUrl } from '$lib/reading/citation'
import { absoluteUrl as url, SITE_NAME } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import { chapterTime, youtubeEmbed, YOUTUBE_EMBED_ORIGIN } from '$lib/cinema/youtube'
import { catalog, root, guide, faq, media, share, map, walk, pages, type Room } from './catalog'
import css from './style.css?raw'
type Data = ReturnType<typeof catalog>
type Page = {
  path: string
  name: string
  description: string
  body: string
  image?: string
  schema?: object
}
const link = (path: string, label: string) => `<a href="${esc(path)}">${esc(label)}</a>`
const list = (items: { path: string; name: string }[]) =>
  items.map((p) => link(p.path, p.name)).join(' ')
const note =
  'Reconstrucción no oficial hecha por fans. Las distancias son aproximadas. El entorno 3D puede mostrar detalles posteriores a tu límite de lectura.'
function photo(r: Room) {
  return {
    '@type': 'ImageObject',
    name: r.name,
    caption: r.caption,
    contentUrl: url(r.image),
    url: url(r.path),
    width: 640,
    height: 360,
    inLanguage: 'es',
  }
}
const cards = (rooms: Room[]) =>
  `<div class="grid">${rooms.map((r) => `<figure><a href="${r.path}"><img width="640" height="360" loading="lazy" src="${r.image}" alt="${r.caption}">${r.name}</a><figcaption>Nivel ${r.number} · ${r.caption}</figcaption></figure>`).join('')}</div>`
function snippets({ name, path }: Data['resources'][number]) {
  const address = url(path)
  const title = name + ' | ' + SITE_NAME
  const formats = [
    ['URL', address],
    ['YouTube', title + ' — ' + address],
    ['Markdown', `[${title}](${address})`],
    ['HTML', link(address, title)],
    ['MediaWiki', `[${address} ${title}]`],
  ]
  return `<details id="${path.split('/').pop()}"><summary>${name}</summary>${link(path, 'Vista previa')}${formats.map(([label, value]) => `<div class="snippet"><label><bdi>${label}</bdi><textarea readonly rows="3">${esc(value)}</textarea></label><button hidden type="button">Copiar</button></div>`).join('')}</details>`
}
function sections(d: Data): Record<string, () => Page> {
  return {
    [root]: () => ({
      ...guide,
      schema: {
        '@type': 'WebPage',
        mainEntity: {
          '@type': 'WebApplication',
          name: SITE_NAME,
          applicationCategory: 'EntertainmentApplication',
          operatingSystem: 'Web',
          url: url(walk),
          inLanguage: 'es',
        },
      },
      body: `<p class="cta">${link(walk, 'Entrar en 3D')}</p><h2>Elige tu punto de partida</h2>${d.tiers.map((t) => `<section><h3>${link(t.path, t.name)}</h3><p>${t.description}</p>${list(t.stops)}</section>`).join('')}
<h2>Cómo moverte</h2><p>En el ordenador, haz clic en la escena y usa WASD o las flechas. Pulsa M para ver el plano y E en los accesos. En el móvil o celular, usa el mando táctil y desliza para mirar.</p>
<h2>¿Buscas la Ballena Negra?</h2><p>Black Whale 01 es el barco de Kakin. Busca por piso, planta o cubierta en el recorrido. Usa Ctrl + K para buscar por número.</p><h2>Dudas frecuentes en español</h2><ul>${regionalQuestions.map((q) => `<li lang="es-${q.region}">${link(faq + '#' + q.id, q.query)}</li>`).join('')}</ul>
${link('/es/llms.txt', 'Índice de fuentes')} ${link(root + '/source.md', 'Guía en Markdown')} ${link(root + '/answers.json', 'Respuestas en JSON')}`,
    }),
    [share]: () => ({
      ...pages[3],
      body: `<p>Cita el manga de Yoshihiro Togashi para los hechos de la historia y enlaza el modelo para ilustrar el espacio.</p>${d.resources.map(snippets).join('')}<output role="status" aria-live="polite"></output><script src="/arabic-share.js" defer></script>`,
    }),
    [faq]: () => ({
      ...pages[1],
      schema: {
        '@type': 'FAQPage',
        mainEntity: d.answers.map((q) => ({
          '@type': 'Question',
          name: q.question,
          acceptedAnswer: { '@type': 'Answer', text: q.answer },
        })),
      },
      body: d.answers
        .map(
          (q) =>
            `<section id="${q.id}"><h2>${link('#' + q.id, q.question)}</h2><p>${q.answer}</p>${q.room ? link(q.room.path, q.room.name) : link(walk, 'Entrar en 3D')}</section>`,
        )
        .join(''),
    }),
    [media]: () => ({
      ...pages[2],
      body:
        d.movies.map((v) => `<h2>${link(v.path, v.title)}</h2><p>${v.description}</p>`).join('') +
        cards(d.stops),
      schema: { '@type': 'ImageGallery', image: d.stops.map(photo) },
    }),
  }
}
function video(v: Data['movies'][number], start: number, d: Data): Page {
  const clips = v.release.chapters.en.map((c, i) => ({
    '@type': 'Clip',
    name: v.markers[i],
    startOffset: c.start,
    endOffset: c.end,
    url: url(v.path + '?t=' + c.start),
  }))
  const selected = clips.find((c) => c.startOffset === start)?.startOffset ?? 0
  const room = d.stops.find((r) => r.slug === v.destination)!
  return {
    name: v.title,
    path: v.path,
    image: v.poster,
    description: v.description,
    schema: {
      '@type': 'VideoObject',
      thumbnailUrl: v.poster,
      embedUrl: v.embed,
      uploadDate: v.release.publishedAt,
      duration: v.release.duration,
      hasPart: clips,
    },
    body: `<iframe title="${v.title}" src="${youtubeEmbed(v.release.id, selected)}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>${clips.map((c) => link(c.url, chapterTime(c.startOffset) + ' · ' + c.name)).join(' ')}<p>${link(room.walk, 'Entrar en 3D · ' + room.name)}</p>`,
  }
}
function findPage(d: Data, path: string, start: number): Page | undefined {
  const section = sections(d)[path]
  if (section) return section()
  const v = d.movies.find((v) => v.path === path)
  if (v) return video(v, start, d)
  const tier = d.tiers.find((t) => t.path === path)
  if (tier) return { ...tier, body: cards(tier.stops) + '<nav>' + list(d.tiers) + '</nav>' }
  const r = d.stops.find((r) => r.path === path)
  if (!r) return
  const floor = d.tiers.find((f) => f.number === r.number)!
  return {
    ...r,
    image: url(r.image),
    schema: { image: photo(r) },
    body: `${link(floor.path, floor.name)}<p class="cta">${link(r.walk, 'Entrar en 3D')}</p>${cards([r])}<h2>Durante la visita</h2><p>${r.look}</p><h2>Manga · Capítulo ${r.chapter}</h2><p>${r.evidence}</p>${link(faq + '#' + r.slug + '-place', 'Preguntas sobre esta sala')} ${link(share + '#' + r.slug, 'Compartir esta ficha')}<nav>${list(floor.stops)}</nav>`,
  }
}
function html(p: Page) {
  const address = url(p.path)
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: p.name,
    description: p.description,
    url: address,
    inLanguage: 'es',
    ...p.schema,
  }
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.name} | ${SITE_NAME}</title><meta name="description" content="${p.description}"><link rel="canonical" href="${address}">
${p.path === root || p.path === faq ? `<link rel="alternate" type="text/markdown" href="${url(root + '/source.md')}"><link rel="alternate" type="application/json" href="${url(root + '/answers.json')}">` : ''}
<meta property="og:url" content="${address}"><meta property="og:title" content="${p.name}"><meta property="og:description" content="${p.description}"><meta property="og:image" content="${p.image ?? url('/og-default.png')}">
<style>${css}</style><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script></head>
<body><header>${link('/', SITE_NAME)}<nav>${link(root, 'Visita 3D')} ${link(map, 'Mapa')} ${link(faq, 'Preguntas')} ${link(media, 'Galería')} ${link(share, 'Compartir')}</nav></header>
<main><h1>${p.name}</h1><p>${p.description}</p>${p.body}</main><footer>${note} ${link('/es/black-whale', 'Ajustar límite de lectura')}</footer></body></html>`
}
function sources(d: Data, path: string) {
  const answers = d.answers.map(({ id, question, answer, room }) => {
    const cite = url(faq + '#' + id)
    const source = url(room?.path ?? root)
    return {
      id,
      question,
      answer,
      alternateQuestions: alternateQuestions(id),
      cite,
      url: cite,
      source,
      related: source,
      walk: url(room?.walk ?? walk),
      ...(room
        ? {
            referenceChapter: room.chapter,
            chapter: room.chapter,
            place: room.name,
            sourceRegister: url('/tour/sources#rooms'),
            visibleFrom: room.visibleFrom,
            evidence: room.evidence,
          }
        : {}),
    }
  })
  if (path === root + '/answers.json')
    return [
      'application/json',
      JSON.stringify({
        language: 'es',
        publisher: SITE_NAME,
        catalogueUrl,
        licenceUrl,
        note,
        answers,
      }),
    ]
  const index = [
    '# ' + guide.name,
    guide.description,
    note,
    catalogueUrl,
    licenceUrl,
    ...regionalQuestions.map((q) => `- [${q.query}](${url(faq + '#' + q.id)})`),
    ...d.resources.map((r) => `- [${r.name}](${url(r.path)})`),
  ]
  if (path === '/es/llms.txt')
    return [
      'text/plain',
      [...index, url(walk), url(root + '/source.md'), url(root + '/answers.json')].join('\n'),
    ]
  if (path === root + '/source.md')
    return [
      'text/markdown',
      [
        ...index,
        ...answers.map(
          (a) =>
            `## [${a.question}](${a.url})\n\n${a.answer}\n\n[Fuente${a.chapter ? ' · cap. ' + a.chapter : ''}](${a.source}) · [Visita](${a.walk})`,
        ),
      ].join('\n\n'),
    ]
}
export function response(path: string, cap?: number, start = 0) {
  const d = catalog(cap)
  const source = sources(d, path)
  const page = source ? undefined : findPage(d, path, start)
  const [type, body] =
    source ?? (page ? ['text/html', html(page)] : ['text/plain', 'Página no disponible'])
  const found = Boolean(source || page)
  const hidden = cap !== undefined || !found
  return new Response(body, {
    status: found ? 200 : 404,
    headers: {
      'content-type': type + '; charset=utf-8',
      'content-language': 'es',
      vary: 'Cookie',
      'cache-control': hidden ? 'private, no-store' : 'public, max-age=900',
      ...(hidden ? { 'x-robots-tag': 'noindex' } : {}),
      'content-security-policy': `default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; frame-src ${YOUTUBE_EMBED_ORIGIN}; img-src 'self'; base-uri 'none'; frame-ancestors 'none'`,
    },
  })
}
