import { beforeAll, expect, it } from 'vitest'
import { recapEdition } from './edition.server'
import {
  lookup,
  montage,
  neighbors,
  peopleChanges,
  seconds,
  selected,
  type Edition,
} from './reading'

let data: Edition
beforeAll(async () => {
  data = await recapEdition(420, 'fr', 'all')
}, 30000)

it('keeps the original reading notes alongside all thirteen storylines', () => {
  expect(data.topics).toHaveLength(13)
  expect(data.scenes).toHaveLength(169)
  expect(data.scenes.filter((s) => s.story)).toHaveLength(29)
  expect(data.scenes.find((s) => s.code === '407.1')?.title).toBe('La proposition')
  expect(
    data.scenes.find((s) => s.code === '409.1')?.knowledge.some((k) => k.state === 'reader'),
  ).toBe(true)
  expect(data.ties.some((t) => t.ended)).toBe(true)
})
it('cuts two distinct lengths in revelation order and keeps the last scene', () => {
  const quick = montage(data.scenes, 'quick')
  const long = montage(data.scenes, 'long')
  expect(quick).toHaveLength(5)
  expect(seconds('quick', quick.length)).toBe(30)
  expect(seconds('long', long.length)).toBe(300)
  for (const list of [quick, long]) {
    expect(list.at(-1)).toBe(data.scenes.at(-1))
    expect(new Set(list).size).toBe(list.length)
    expect(list.map((s) => s.issue)).toEqual(list.map((s) => s.issue).sort((a, b) => a - b))
  }
  expect(montage([], 'long')).toEqual([])
})
it('finds characters, groups, decks and scenes without duplicating appearances', () => {
  const shots = lookup(data, 'chapitre 420 casino Hisoka')
  expect(shots.length).toBeGreaterThan(0)
  for (const key of ['actor:hisoka', 'deck:1'])
    expect(selected(data.scenes, key, 419)).toContain(shots[0])
  const people = peopleChanges(data, 390)
  expect(new Set(people.map((p) => p.actor.id)).size).toBe(people.length)
  expect(people.some((p) => p.actor.id === 'kurapika')).toBe(false)
})
it('connects actual causes and distinguishes adjacent events', () => {
  const s = data.scenes.find((s) => s.code === '407.1')!
  const links = neighbors(data, s, true)
  expect(links.some((l) => l.label === 'Croisement')).toBe(true)
  expect(links.find((l) => l.shot.code === '410.1')?.why).toMatch(/cartes|réponses/)
  expect(new Set(links.map((l) => l.shot.id)).size).toEqual(links.length)
})
it('gates retroactive facts, films and subjects by disclosure, including shared links', async () => {
  const early = await recapEdition(404, 'fr', 'morena-borksen')
  expect(early.active).toBe('')
  expect(JSON.stringify(early)).not.toMatch(
    /ch-393-bonolenov-kills-lynch|ch-392-lynch-exposes-the-false-hisoka|ch-407-morena-begins|morenas-game|morena-borksen/,
  )
  const later = selected(data.scenes, 'mafia-war', 404)
  expect(later.find((s) => s.number === 393)?.issue).toBe(405)
  expect(data.films.find((f) => f.href === data.filmHref)?.captions).toMatch(/fr.vtt/)
  expect((await recapEdition(0, 'en', 'all')).scenes).toHaveLength(0)
}, 30000)
