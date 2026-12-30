import { expect, it } from 'vitest'
import { knowledge } from './warKnowledge'
import { readDataFile } from './data-files'
import { earlyAccounts } from './warAccounts'
import { laterAccounts } from './warLaterAccounts'
import { stage } from '$lib/war/knowledge/setting'
import { lookup } from '$lib/war/knowledge/search'
import type { Archive } from '$lib/war/knowledge/types'
const all = { chapter: 420, since: 340, locale: 'fr', actor: '', room: '', query: '' } as const
const rows = (data: Archive) => [...data.facts.flatMap((f) => f.edges), ...data.reader]
const scene = (data: Archive, prefix: string) =>
  data.facts.find((f) => f.id.startsWith(prefix))?.edges ?? []

it('cites the right chapter for each account and keeps disclosures separate from witnesses', async () => {
  const events = await readDataFile<{ id: string; chapter: number }[]>('events/events.json')
  const sources = new Map(events.map((e) => [e.id, e.chapter]))
  const data = await knowledge(all)
  const list = rows(data)
  expect(new Set(list.map((e) => e.id)).size).toBe(list.length)
  expect(data.reader.length).toBeGreaterThanOrEqual(5)
  for (const entry of list) {
    expect(entry.chapter).toBe(sources.get(entry.eventId))
    expect(entry.actor === null).toBe(entry.state === 'reader')
    expect(entry.revealed).toBeGreaterThanOrEqual(entry.chapter)
    expect(entry.source.href).toMatch(/^\//)
  }
  for (const [id, , , , , accounts] of [...earlyAccounts, ...laterAccounts]) {
    expect(
      list
        .filter((e) => e.topic === id)
        .map((e) => e.actor?.id ?? 'reader')
        .sort(),
      id,
    ).toEqual(accounts.map(([actor]) => actor).sort())
  }
  const en = rows(await knowledge({ ...all, locale: 'en' }))
  expect(en.map((e) => e.id)).toEqual(list.map((e) => e.id))
  expect(en.every((e, i) => e.fact !== list[i].fact)).toBe(true)
})
it('uses the release of each perspective, including delayed reveals of earlier scenes', async () => {
  const early = await knowledge({ ...all, chapter: 385 })
  expect(scene(early, 'ch-385-theta').map((e) => e.actor.id)).toEqual(['theta'])
  expect(
    scene(await knowledge({ ...all, chapter: 387 }), 'ch-385-theta').map((e) => e.chapter),
  ).toEqual([387, 385])
  const hidden = await knowledge({ ...all, chapter: 404 })
  expect(JSON.stringify(hidden)).not.toMatch(/lynch|false-hisoka|bonolenov|borksen/i)
  const later = rows(await knowledge({ ...all, chapter: 405, since: 405 }))
  expect(later.map((e) => e.chapter).sort()).toEqual([392, 393])
  expect(later.every((e) => e.revealed === 405)).toBe(true)
})
it('records named informants only when the exchange is documented', async () => {
  const data = await knowledge(all)
  const told = scene(data, 'ch-412-oito').filter((e) => e.state === 'reported')
  expect(told.map((e) => e.actor.id).sort()).toEqual(['bill', 'kurapika'])
  expect(told.every((e) => e.informant?.id === 'queen-oito')).toBe(true)
  const independent = scene(data, 'heil-ly-hideout-location')
  expect(independent.map((e) => e.chapter)).toEqual([409, 400])
  expect(independent.every((e) => !e.informant && e.state === 'inferred')).toBe(true)
})
it('answers questions by witness, date, theme and reader, in both languages', async () => {
  const data = await knowledge(all)
  const list = rows(data)
  const expected = list.filter((e) => e.revealed <= 380 && e.actor?.id === 'kurapika')
  for (const query of [
    'Que sait Kurapika au chapitre 380 ?',
    'What does Kurapika know in chapter 380?',
  ]) {
    const found = lookup(query, list, data.actors)
    expect(found.at).toBe(380)
    expect(found.hits).toEqual(expected)
  }
  expect(lookup('Qui connaît la planque des Heil-Ly ?', list, data.actors).hits).toEqual(
    scene(data, 'heil-ly-hideout-location'),
  )
  expect(lookup('Révélations du lecteur', list, data.actors).hits).toEqual(data.reader)
  expect(lookup('secrets de Kurapika', list, data.actors).hits).toEqual(
    list.filter((e) => e.actor?.id === 'kurapika' && e.secret),
  )
})

it('aligns the reader and the observer on the same scene without giving the reader disclosure to Morena', async () => {
  const data = await knowledge(all)
  const topic = 'ch-409-borksen-fulfills-a-condition-of-contagion'
  expect(scene(data, topic).map((e) => e.actor.id)).toEqual(['morena-prudo'])
  expect(data.reader.find((e) => e.topic === topic)?.fact).toContain('Contagion')
  expect(scene(data, topic)[0].fact).not.toContain('Contagion')
  const about = lookup('Que sait Kurapika sur Oito ?', rows(data), data.actors)
  expect(about.names.map((w) => w.id)).toEqual(['kurapika'])
  expect(about.hits.some((e) => e.chapter === 412)).toBe(true)
})

it('separates remote or independently reconstructed accounts of a shared fact', async () => {
  const data = await knowledge(all)
  const list = rows(data)
  for (const prefix of ['ch-348-', 'ch-385-theta', 'heil-ly-hideout-location']) {
    const accounts = scene(data, prefix)
    expect(accounts).toHaveLength(2)
    for (const e of accounts) {
      expect(stage(e, list, true).cast.map((part) => part.id)).toEqual(
        e.actor.collective ? [] : [e.actor.id],
      )
    }
  }
})

it('keeps the same room and witnesses when switching viewpoints on the cradle', async () => {
  const data = await knowledge(all)
  const list = rows(data)
  const accounts = scene(data, 'ch-412-oito')
  expect(accounts).toHaveLength(3)
  for (const e of accounts) {
    const set = stage(e, list, true)
    expect(set.prop).toBe('cradle')
    expect(set.location.name).toBe('Chambre 1014')
    expect(set.cast.map((part) => part.entry?.actor?.id)).toEqual([
      'bill',
      'kurapika',
      'queen-oito',
    ])
  }
  expect(stage(scene(data, 'ch-380-')[0], list, false).location.scene).toBe('station')
  expect(stage(scene(data, 'ch-388-')[0], list, false).prop).toBe('seed')
})
