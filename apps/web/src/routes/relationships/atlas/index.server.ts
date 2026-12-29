import { enrich, unawareActor } from './evidence.server'
import { accountsAt } from './review'
import { relation, assignment } from './relations'
import { readDataFile, type CatalogCharacter } from '$lib/server/data-files'
import { loadAbilityVisibility } from '$lib/server/ability-visibility'
import type { AbilityDetailRecord } from '$lib/server/ability-detail-safety'
import { publicText } from '$lib/i18n/publicText'
import type { Locale } from '$lib/i18n/config'
import { visibleRecords } from '$lib/server/voyage'
import { visiblePeople, movements, shipSpaces, positionLabel } from '$lib/server/warPeople'
import { visibleReadingKnowledge } from '$lib/server/reading'
import { parallelLanes } from '$lib/reading/storylines'
import { connections } from '../../characters/connections.server'
import type { Archive } from '../model'
import type { Atlas, RecordNode, Edge } from './graph'

export type Context = {
  data: Archive
  locale: Locale
  fr: boolean
  nodes: Map<string, RecordNode>
  edges: Edge[]
}
const first = (id?: string | null) => Number(id?.match(/^ch-(\d+)/)?.[1]) || undefined
type Source = { number: number; timeline?: { locationId?: string }[] }
function addPeople(c: Context, people: CatalogCharacter[]) {
  for (const p of people) {
    const chapter = first(p.firstAppearanceChapterId)
    c.nodes.set('p:' + p.id, {
      id: 'p:' + p.id,
      kind: 'person',
      name: publicText(p.canonicalName, c.locale),
      chapter,
      aliases: c.data.chapter === c.data.latest ? p.aliases : [],
      href: '/characters/' + p.id + '?chapter=' + c.data.chapter,
    })
  }
  addGroups(c)
  if (c.data.chapter === c.data.latest) {
    for (const link of connections(c.locale, people))
      c.edges.push({
        a: 'p:' + link.from,
        b: 'p:' + link.to,
        label: link.note,
        relation: relation(link.forward),
        status: 'index',
      })
  }
}
function addGroups(c: Context) {
  for (const f of c.data.factions) {
    const id = 'f:' + f.id
    const aliases = [f.name.replace(/^Famille | Family$/g, ''), f.id.replace('mafia-', '')]
    if (f.id === 'phantom-troupe') aliases.push('Brigade', 'Araignée', 'Spider', 'Troupe')
    c.nodes.set(id, { id, name: f.name, kind: 'group', aliases })
    for (const p of f.members) {
      const person = c.nodes.get('p:' + p.id)
      if (!person) continue
      if (!p.assigned) person.group = f.id
      c.edges.push({
        a: id,
        b: person.id,
        label: p.role,
        status: p.assigned && p.id === 'borksen' ? 'disputed' : 'post',
        chapter: p.assigned ? (p.since ?? undefined) : undefined,
      })
    }
  }
}
function addDeclarations(c: Context) {
  for (const row of c.data.relations) {
    const secret = ['prince-kacho', 'prince-fugetsu'].includes(row.from) && row.type === 'alliance'
    c.edges.push({
      a: 'f:' + row.from,
      b: 'f:' + row.to,
      label: row.evidence,
      relation: row.type,
      chapter: row.chapter,
      status: secret
        ? 'secret'
        : row.chapter === 417 && row.type === 'patronage'
          ? 'reported'
          : 'observed',
    })
  }
  for (const p of c.data.postings)
    c.edges.push({
      a: 'p:' + p.id,
      b: p.target,
      label: p.text,
      relation: assignment(p.id, p.target),
      status: p.status,
      chapter: p.chapter,
    })
}
async function addNen(c: Context) {
  const [abilities, visibility, uses] = await Promise.all([
    readDataFile<AbilityDetailRecord[]>('abilities/abilities.json'),
    loadAbilityVisibility(),
    readDataFile<{ abilityId: string; userId: string; chapter: number }[]>('abilities/uses.json'),
  ])
  const limit = c.data.chapter
  for (const a of abilities) {
    if (!visibility.isVisible(a.id, limit)) continue
    const id = 'n:' + a.id
    const chapter = visibility.firstVisibleChapter(a.id) ?? undefined
    const name = a.id === 'parallel-future' && limit < 419 ? 'Parallel Future' : a.name
    c.nodes.set(id, {
      id,
      name,
      kind: 'ability',
      chapter,
      href: '/abilities/' + a.id + '?chapter=' + limit,
      aliases: limit === c.data.latest ? a.alternateNames : [],
    })
    if (limit === c.data.latest && a.ownerId)
      c.edges.push({
        a: 'p:' + a.ownerId,
        b: id,
        label: c.fr ? 'Capacité de Nen' : 'Nen ability',
        status: 'index',
      })
  }
  addUses(c, uses)
}
function addUses(c: Context, uses: { abilityId: string; userId: string; chapter: number }[]) {
  const limit = c.data.chapter
  for (const u of uses) {
    if (u.chapter <= limit)
      c.edges.push({
        a: 'p:' + u.userId,
        b: 'n:' + u.abilityId,
        label: c.fr ? 'Utilisation du Nen' : 'Nen use',
        chapter: u.chapter,
        status: 'observed',
      })
  }
}
function readerFact(c: Context, fact: Awaited<ReturnType<typeof visibleReadingKnowledge>>[number]) {
  const actor = unawareActor(c, fact.fact)
  if (actor) {
    const key = 'k:' + fact.id
    c.nodes.set(key, {
      id: key,
      kind: 'fact',
      name: fact.fact,
      chapter: fact.chapter,
      href: fact.source.href,
    })
    c.edges.push({
      a: actor.id,
      b: key,
      label: fact.storyLabel,
      chapter: fact.chapter,
      status: 'unaware',
      href: fact.source.href,
    })
  }
}
async function addKnowledge(c: Context) {
  const facts = await Promise.all(
    parallelLanes.map((s) => visibleReadingKnowledge(s, c.data.chapter, c.locale)),
  )
  for (const fact of facts.flat()) {
    if (!fact.actor || fact.state === 'reader') {
      readerFact(c, fact)
      continue
    }
    const id = 'k:' + (fact.factId ?? fact.id)
    const actor = (c.nodes.has('p:' + fact.actor.id) ? 'p:' : 'f:') + fact.actor.id
    if (!c.nodes.has(actor)) continue
    if (!c.nodes.has(id))
      c.nodes.set(id, {
        id,
        name: fact.fact,
        kind: 'fact',
        chapter: fact.chapter,
        href: fact.source.href,
      })
    c.edges.push({
      a: actor,
      b: id,
      label: fact.factId ? fact.fact : fact.storyLabel,
      chapter: fact.chapter,
      status: fact.state,
      href: fact.source.href,
    })
  }
}
function place(c: Context, slug: string, name: string) {
  const id = 'l:' + slug
  const tier = slug.match(/^tier-\d/)?.[0]
  if (!c.nodes.has(id))
    c.nodes.set(id, {
      id,
      name,
      kind: 'place',
      href: '/ship?chapter=' + c.data.chapter + (tier ? '&tier=' + tier : '') + '&location=' + slug,
    })
  return id
}
async function addScenes(c: Context) {
  const { chapter: limit } = c.data,
    locale = c.locale
  const [records, catalog, spaces] = await Promise.all([
    visibleRecords({ locale, limit }),
    readDataFile<Source[]>('chapters/chapters.json'),
    shipSpaces(),
  ])
  for (const record of records) {
    const chapter = record.number
    const original = catalog.find((row) => row.number === chapter)?.timeline
    record.scenes.forEach((s, i) => {
      const id = 'e:' + chapter + '-' + (i + 1),
        href = '/chapters/' + chapter + '#scene-' + (i + 1)
      c.nodes.set(id, {
        id,
        name: s.text,
        kind: 'scene',
        chapter,
        href,
        aliases: [String(chapter)],
      })
      for (const p of s.people)
        c.edges.push({
          a: 'p:' + p.id,
          b: id,
          label: c.fr ? 'Dans la scène' : 'In the scene',
          chapter,
          status: 'observed',
          href,
        })
      const slug = original?.[i]?.locationId
      if (!slug) return
      const target = place(c, slug, positionLabel(slug, spaces, locale))
      c.edges.push({
        a: id,
        b: target,
        label: c.fr ? 'Lieu de la scène' : 'Scene location',
        chapter,
        status: 'observed',
        href,
      })
    })
  }
  await addPlaces(c, spaces)
}
async function addPlaces(c: Context, spaces: Awaited<ReturnType<typeof shipSpaces>>) {
  const limit = c.data.chapter,
    locale = c.locale
  const { hits } = await movements(
    { chapter: limit, since: 0, locale, room: '', actor: '', query: '' },
    spaces,
  )
  for (const h of hits) {
    if (!h.space || !c.nodes.has('p:' + h.id)) continue
    const chapter = Math.ceil(h.chapter)
    if (chapter > limit) continue
    const label = h.lastKnown
      ? c.fr
        ? 'Dernière position connue'
        : 'Last known position'
      : c.fr
        ? 'Position relevée'
        : 'Position'
    c.edges.push({
      a: 'p:' + h.id,
      b: place(c, h.space, h.place),
      label,
      chapter,
      status: h.probable ? 'inferred' : 'observed',
    })
  }
}
export async function buildAtlas(data: Archive, locale: Locale): Promise<Atlas> {
  const c: Context = { data, locale, fr: locale === 'fr', nodes: new Map(), edges: [] }
  if (data.chapter === 0) return { nodes: [], edges: [] }
  const people =
    data.chapter === data.latest
      ? await readDataFile<CatalogCharacter[]>('characters/characters.json')
      : await visiblePeople(data.chapter)
  addPeople(c, people)
  addDeclarations(c)
  await Promise.all([addNen(c), addKnowledge(c), addScenes(c)])
  await enrich(c)
  c.edges.push(...accountsAt(data.chapter, c.fr))
  const edges = c.edges.filter((e) => c.nodes.has(e.a) && c.nodes.has(e.b))
  return { nodes: [...c.nodes.values()], edges }
}
