import type { createAtlas } from './catalog'
import { catalogueUrl, licenceUrl } from '$lib/reading/citation'
import { absoluteUrl as url, SITE_NAME } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import { chapterTime, youtubeEmbed, YOUTUBE_EMBED_ORIGIN } from '$lib/cinema/youtube'
type Atlas = Pick<
  ReturnType<typeof createAtlas>,
  'catalog' | 'root' | 'guide' | 'faq' | 'media' | 'share' | 'map' | 'walk' | 'pages'
>
type Language = {
  alternateQuestions: (id: string) => string[]
  regionalQuestions: { region: string; id: string; query: string }[]
  labels: typeof import('../spanishAtlas/labels').labels
  tag: string
  prefix: string
}

import css from './style.css?raw'
type Data = ReturnType<Atlas['catalog']>
type Room = Data['stops'][number]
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
export function createRenderer(
  { catalog, root, guide, faq, media, share, map, walk, pages }: Atlas,
  { labels, tag, prefix, alternateQuestions, regionalQuestions }: Language,
) {
  const note = labels.note
  function photo(r: Room) {
    return {
      '@type': 'ImageObject',
      name: r.name,
      caption: r.caption,
      contentUrl: url(r.image),
      url: url(r.path),
      width: 640,
      height: 360,
      inLanguage: tag,
    }
  }
  const cards = (rooms: Room[]) =>
    `<div class="grid">${rooms.map((r) => `<figure><a href="${r.path}"><img width="640" height="360" loading="lazy" src="${r.image}" alt="${r.caption}">${r.name}</a><figcaption>${labels.level} ${r.number} · ${r.caption}</figcaption></figure>`).join('')}</div>`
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
    return `<details id="${path.split('/').pop()}"><summary>${name}</summary>${link(path, labels.preview)}${formats.map(([label, value]) => `<div class="snippet"><label><bdi>${label}</bdi><textarea readonly rows="3">${esc(value)}</textarea></label><button hidden type="button">Copiar</button></div>`).join('')}</details>`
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
            inLanguage: tag,
          },
        },
        body: `<p class="cta">${link(walk, labels.enter)}</p><h2>${labels.start}</h2>${d.tiers.map((t) => `<section><h3>${link(t.path, t.name)}</h3><p>${t.description}</p>${list(t.stops)}</section>`).join('')}
<h2>${labels.controls}</h2><p>${labels.instructions}</p>
<h2>${labels.ship}</h2><p>${labels.tips}</p><h2>${labels.regional}</h2><ul>${regionalQuestions.map((q) => `<li lang="${tag.split('-')[0]}-${q.region}">${link(faq + '#' + q.id, q.query)}</li>`).join('')}</ul>
${link(prefix + '/llms.txt', labels.index)} ${link(root + '/source.md', labels.markdown)} ${link(root + '/answers.json', labels.json)}`,
      }),
      [share]: () => ({
        ...pages[3],
        body: `<p>${labels.credit}</p>${d.resources.map(snippets).join('')}<output role="status" aria-live="polite"></output><script src="/arabic-share.js" defer></script>`,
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
              `<section id="${q.id}"><h2>${link('#' + q.id, q.question)}</h2><p>${q.answer}</p>${q.room ? link(q.room.path, q.room.name) : link(walk, labels.enter)}</section>`,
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
      body: `<iframe title="${v.title}" src="${youtubeEmbed(v.release.id, selected)}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>${clips.map((c) => link(c.url, chapterTime(c.startOffset) + ' · ' + c.name)).join(' ')}<p>${link(room.walk, labels.enter + ' · ' + room.name)}</p>`,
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
      body: `${link(floor.path, floor.name)}<p class="cta">${link(r.walk, labels.enter)}</p>${cards([r])}<h2>${labels.visit}</h2><p>${r.look}</p><h2>${labels.chapter} ${r.chapter}</h2><p>${r.evidence}</p>${link(faq + '#' + r.slug + '-place', labels.room)} ${link(share + '#' + r.slug, labels.share)}<nav>${list(floor.stops)}</nav>`,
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
      inLanguage: tag,
      ...p.schema,
    }
    return `<!doctype html><html lang="${tag}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.name} | ${SITE_NAME}</title><meta name="description" content="${p.description}"><link rel="canonical" href="${address}">
${p.path === root || p.path === faq ? `<link rel="alternate" type="text/markdown" href="${url(root + '/source.md')}"><link rel="alternate" type="application/json" href="${url(root + '/answers.json')}">` : ''}
<link rel="alternate" hreflang="pt-BR" href="${url('/pt-br' + p.path.slice(prefix.length))}"><link rel="alternate" hreflang="es" href="${url('/es' + p.path.slice(prefix.length))}">
<meta property="og:url" content="${address}"><meta property="og:title" content="${p.name}"><meta property="og:description" content="${p.description}"><meta property="og:image" content="${p.image ?? url('/og-default.png')}">
<style>${css}</style><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script></head>
<body><header>${link('/', SITE_NAME)}<nav>${link(root, 'Visita 3D')} ${link(map, 'Mapa')} ${link(faq, labels.questions)} ${link(media, labels.gallery)} ${link(share, labels.shareNav)}</nav></header>
<main><h1>${p.name}</h1><p>${p.description}</p>${p.body}</main><footer>${note} ${link(prefix + '/black-whale', labels.limit)}</footer></body></html>`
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
          language: tag,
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
    if (path === prefix + '/llms.txt')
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
              `## [${a.question}](${a.url})\n\n${a.answer}\n\n[${labels.source}${a.chapter ? ' · cap. ' + a.chapter : ''}](${a.source}) · [Visita](${a.walk})`,
          ),
        ].join('\n\n'),
      ]
  }
  return function response(path: string, cap?: number, start = 0) {
    const d = catalog(cap)
    const source = sources(d, path)
    const page = source ? undefined : findPage(d, path, start)
    const [type, body] =
      source ?? (page ? ['text/html', html(page)] : ['text/plain', labels.missing])
    const found = Boolean(source || page)
    const hidden = cap !== undefined || !found
    return new Response(body, {
      status: found ? 200 : 404,
      headers: {
        'content-type': type + '; charset=utf-8',
        'content-language': tag,
        vary: 'Cookie',
        'cache-control': hidden ? 'private, no-store' : 'public, max-age=900',
        ...(hidden ? { 'x-robots-tag': 'noindex' } : {}),
        'content-security-policy': `default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; frame-src ${YOUTUBE_EMBED_ORIGIN}; img-src 'self'; base-uri 'none'; frame-ancestors 'none'`,
      },
    })
  }
}
