import { createHash } from 'node:crypto'
import { accountsFor } from '../community/identity'
import { creatorSlug } from '../community/profiles'
import { voyagePath } from '../voyageNotes'
import { editionTitle } from './editions'
import type { editionContext } from './editionAnswers'
import { theories } from './catalog'
import { theoryReferences } from './connections'
import { mysteriesAt } from './mysteries'
import { theoryPath } from './paths'
import type { publicationContext } from './publications'
import { registryAt, type Revision } from './registry'

type Context = Awaited<ReturnType<typeof publicationContext>>
type Source = Revision['sources'][number]
type Ref = { '@id': string }
type Node = Ref & { '@type': string; name: string; url: string; [key: string]: unknown }
const ref = (id: string): Ref => ({ '@id': id })

// A forum thread may contain posts by several people. Conversely a single
// video may be cited by several theories. Keep each dated credit distinct.
function publicationKey(source: Source) {
  const { url, platform, author, published } = source
  return createHash('sha256')
    .update(JSON.stringify([url, platform, author, published]))
    .digest('hex')
    .slice(0, 24)
}

type ShortEdition = ReturnType<typeof editionContext>

function markdown(url: string) {
  return { '@type': 'MediaObject', encodingFormat: 'text/markdown', contentUrl: url }
}

export async function knowledgeGraph({ chapter, locale, link }: Context, edition?: ShortEdition) {
  // Only theory and creator documents have short editions. Archive entities
  // and mystery pages retain their real URLs in the reference language.
  const documentLink = edition?.link ?? link
  const language = edition?.tag ?? locale
  const graph = documentLink('/theories/graph.jsonld')
  const nodes = new Map<string, Node>()
  const rows = registryAt(theories, chapter).flatMap((row) => {
    const title = edition
      ? editionTitle(edition.copy, row.id, row.previous.length + 1)
      : row.current.title[locale]
    return title ? [{ ...row, title }] : []
  })
  const articlesById = new Map<string, Ref>()
  const referenceText = (value: string) =>
    edition ? { '@value': value, '@language': locale } : value
  const profiles = new Set(rows.map(({ current }) => creatorSlug(current.sources[0])))
  function add(node: Node) {
    const id = node['@id']
    if (!nodes.has(id)) nodes.set(id, node)
    return ref(id)
  }
  function publication(source: Source) {
    const slug = creatorSlug(source)
    const profile = documentLink('/theories/creators/' + slug)
    const id = graph + '#publication-' + publicationKey(source)
    const author = profiles.has(slug)
      ? ref(profile + '#creator')
      : add({
          '@id': graph + '#contributor-' + slug,
          '@type': 'Thing',
          url: source.url,
          name: source.author,
        })
    return add({
      '@id': id,
      '@type': 'CreativeWork',
      name:
        source.originalTitle ?? source.author + ' · ' + source.platform + ' · ' + source.published,
      url: source.url,
      datePublished: source.published,
      author,
    })
  }
  const visible = await Promise.all(rows.map((row) => theoryReferences(row.id, chapter, locale)))
  const groups = new Map<string, { source: Source; articles: Ref[] }>()
  function addArticles() {
    for (const [index, { id, current, previous, title }] of rows.entries()) {
      const refs = visible[index]
      if (!refs) throw Error('Missing visible theory references for ' + id)
      const source = current.sources[0]
      const url = documentLink(theoryPath(id))
      const about = [
        ...refs.characters.map((c) =>
          add({ '@id': link(c.path), '@type': 'Thing', url: link(c.path), name: c.label }),
        ),
        ...refs.abilities.map((a) =>
          add({ '@id': link(a.path), '@type': 'DefinedTerm', url: link(a.path), name: a.label }),
        ),
      ]
      const chapters = refs.chapters.map((c) =>
        add({ '@id': link(c.path), '@type': 'Chapter', url: link(c.path), name: c.label }),
      )
      const mentions = refs.events.map((e) => {
        const path = voyagePath(e.chapter)
        return add({
          '@id': link(e.path),
          '@type': 'Event',
          name: e.label,
          url: link(e.path),
          ...(path ? { subjectOf: ref(link(path)) } : {}),
        })
      })
      const article = add({
        '@id': url,
        '@type': 'Article',
        url,
        name: title,
        inLanguage: language,
        identifier: id,
        version: previous.length + 1,
        genre: edition?.copy.label ?? (locale === 'fr' ? 'Théorie de fan' : 'Fan theory'),
        description: referenceText(current.summary[locale]),
        ...(edition ? { encoding: markdown(documentLink(theoryPath(id) + '/source.md')) } : {}),
        about,
        mentions,
        citation: [...current.sources.map(publication), ...chapters],
        ...(source.credit ? { creditText: referenceText(source.credit[locale]) } : {}),
      })
      articlesById.set(id, article)
      const slug = creatorSlug(source)
      const group = groups.get(slug) ?? { source, articles: [] }
      group.articles.push(article)
      groups.set(slug, group)
    }
  }
  addArticles()
  function addCreators() {
    for (const [slug, { source, articles }] of groups) {
      const url = documentLink('/theories/creators/' + slug)
      const sameAs = accountsFor(source)
        .filter((a) => a.origin === 'channel' || a.origin === 'declared')
        .map((a) => a.url)
      const creator = add({
        '@id': url + '#creator',
        '@type': 'Thing',
        url,
        name: source.author,
        ...(sameAs.length ? { sameAs } : {}),
      })
      add({
        '@id': url,
        '@type': 'CollectionPage',
        url,
        name: source.author + ' · ' + source.platform,
        inLanguage: language,
        ...(edition
          ? { encoding: markdown(documentLink('/theories/creators/' + slug + '/source.md')) }
          : {}),
        about: creator,
        hasPart: articles,
      })
    }
  }
  addCreators()
  for (const mystery of mysteriesAt(chapter)) {
    const hasPart = mystery.rows.flatMap(({ id }) => articlesById.get(id) ?? [])
    if (!hasPart.length) continue
    const url = link(mystery.path)
    add({
      '@id': url,
      '@type': 'CollectionPage',
      url,
      inLanguage: locale,
      name: mystery.question[locale],
      hasPart,
    })
  }
  return { '@context': 'https://schema.org', '@graph': [...nodes.values()] }
}
