import { existsSync, readFileSync } from 'node:fs'
import { it, expect } from 'vitest'
import { theories } from '$lib/server/theories/catalog'
import { theoryPath } from '$lib/server/theories/paths'
import { FILMS } from './catalog'
import { connections } from './links'

function records(name: string): { id: string; chapter: number; firstVisibleChapterId: string }[] {
  return JSON.parse(readFileSync('../../data/' + name + '/' + name + '.json', 'utf8'))
}

function revealChapters() {
  const chapters = new Map<string, number>()
  for (const film of FILMS)
    chapters.set('/cinema/' + film.slug, film.spoilerThrough ?? film.chapters?.[1] ?? Infinity)
  for (const row of records('events')) chapters.set('/events/' + row.id, row.chapter)
  for (const row of records('abilities'))
    chapters.set('/abilities/' + row.id, Number(row.firstVisibleChapterId?.slice(3)))
  for (const row of theories) chapters.set(theoryPath(row.id), row.versions[0].chapter)
  return chapters
}

it('links every film to real destinations at or after their reveal', () => {
  const chapters = revealChapters()
  const characters = new Set(records('characters').map((row) => row.id))
  for (const film of FILMS) {
    for (const person of film.cast) expect(characters.has(person.id), person.id).toBe(true)
    const items = connections(film)
    expect(items.length, film.slug).toBeGreaterThan(0)
    expect(new Set(items.map((item) => item.path)).size).toBe(items.length)
    for (const item of items) {
      const min = chapters.get(item.path)
      if (min === undefined)
        expect(
          existsSync('src/routes' + item.path.split('?')[0] + '/+page.svelte'),
          item.path,
        ).toBe(true)
      else expect(item.chapter, item.path).toBeGreaterThanOrEqual(min)
    }
  }
})
