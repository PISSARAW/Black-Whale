import { latest, site } from './catalog.mjs'

// The site renders quoted attributes. Inspect the server head only, before hydration.
function attributes(tag) {
  return Object.fromEntries(
    Array.from(tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs), (m) => [
      m[1].toLowerCase(),
      m[3].replaceAll('&amp;', '&'),
    ]),
  )
}
const blocked = (value) => /\b(noindex|none)\b/i.test(value ?? '')

const one = (list, value) => list.length === 1 && list[0] === value
function readHead(html, errors) {
  const head = html.split(/<\/head\s*>/i)[0].replace(/<!--[\s\S]*?-->/g, '')
  const schemas = []
  const tags = head.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, attrs, body) => {
    if (attributes(attrs).type === 'application/ld+json') {
      try {
        schemas.push(...[JSON.parse(body)].flat())
      } catch {
        errors.push('invalid JSON-LD')
      }
    }
    return ''
  })
  const links = (tags.match(/<link\b[^>]*>/gi) ?? []).map(attributes)
  const meta = (tags.match(/<meta\b[^>]*>/gi) ?? []).map(attributes)
  const values = (key) => meta.filter((m) => (m.property ?? m.name) === key).map((m) => m.content)
  return { schemas, tags, links, meta, values }
}

function checkLinks(links, { target, path }, errors) {
  if (
    !one(
      links.filter((l) => l.rel === 'canonical').map((l) => l.href),
      target,
    )
  )
    errors.push('canonical')
  for (const lang of ['en', 'fr', 'x-default']) {
    const urls = links
      .filter((l) => l.rel === 'alternate' && l.hreflang === lang)
      .map((l) => l.href)
    if (!one(urls, site + (lang === 'fr' ? '/fr' : '') + path)) errors.push('hreflang ' + lang)
  }
}

function checkMetadata({ tags, meta, values }, { robots, target }, errors) {
  if (
    blocked(robots) ||
    meta.some((m) => /^(robots|googlebot|bingbot)$/i.test(m.name) && blocked(m.content))
  )
    errors.push('noindex')
  if (!/<title>\s*[^\s<]/i.test(tags) || !values('description')[0]?.trim())
    errors.push('title or description')
  if (!one(values('og:url'), target)) errors.push('og:url')
}

function checkCard(values, { locale, creator, path }, errors) {
  const image = values('og:image')[0]
  const cardPath =
    (locale === 'fr' ? '/fr' : '') +
    '/share/' +
    (creator ? 'creator' : 'theory') +
    '/' +
    path.split('/').at(-1) +
    '/card.png'
  const card = URL.canParse(image) ? new URL(image) : null
  if (
    !card ||
    card.origin !== site ||
    card.pathname !== cardPath ||
    card.searchParams.get('chapter') !== String(latest) ||
    !one(values('og:image'), image) ||
    !one(values('twitter:image'), image)
  )
    errors.push('share image')
}

function checkCreator(schema, credit, errors) {
  const links = schema.mainEntity?.itemListElement
  if (
    schema.about?.name !== credit.name ||
    !Array.isArray(links) ||
    !links.length ||
    links.length !== credit.links.length ||
    credit.links.some((url) => !links.some((link) => link.url === url))
  )
    errors.push('creator attribution')
}

function checkSource(schema, credit, errors) {
  const citation = schema.citation?.[0]
  if (
    citation?.author?.name !== credit.name ||
    citation.author.url !== credit.profile ||
    citation.url !== credit.source
  )
    errors.push('source attribution')
}

function checkAttribution(schemas, item, errors) {
  const { target, locale, credit } = item
  const creator = item.topic === 'creators'
  const schema = schemas.find(
    (s) =>
      s?.url === target &&
      s.inLanguage === locale &&
      s['@type'] === (creator ? 'CollectionPage' : 'Article'),
  )
  if (!schema) errors.push('missing or mismatched JSON-LD')
  else if (creator) checkCreator(schema, credit, errors)
  else checkSource(schema, credit, errors)
}

export function pageErrors(item, html, robots) {
  const errors = []
  const head = readHead(html, errors)
  const { target, locale } = item
  const creator = item.topic === 'creators'
  const path = new URL(target).pathname.replace(/^\/fr\//, '/')
  checkLinks(head.links, { target, path }, errors)
  checkMetadata(head, { robots, target }, errors)
  checkCard(head.values, { locale, creator, path }, errors)
  checkAttribution(head.schemas, item, errors)
  return errors
}
