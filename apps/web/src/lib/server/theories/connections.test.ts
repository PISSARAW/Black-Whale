import { creatorSlug } from '../community/profiles'
import { describe, it, expect } from 'vitest'
import { relatedTheories, theoryReferences, archiveLimit } from './connections'
import { theories } from './catalog'
import { theoryPath } from './paths'
import { registryAt } from './registry'
import { theoryArchive } from './archive'
import { historyAt } from './history'

describe('reciprocal theory links', () => {
  it('links all visible actors, techniques, chapters and cited events back exactly once', async () => {
    const archive = await theoryArchive()
    const targets = new Set<string>()
    for (const entry of registryAt(theories, 420)) {
      const refs = await theoryReferences(entry.id, 420)
      expect(refs?.characters.length, entry.id).toBeGreaterThan(0)
      const paths = new Set(
        Object.values(refs!)
          .flat()
          .map((r) => r.path),
      )
      const { assessment } = historyAt(archive, entry, 420)
      for (const claim of assessment.claims)
        for (const e of claim.evidence) {
          paths.add(e.href)
          for (const extra of e.links ?? []) paths.add(extra.href)
        }
      for (const path of paths) {
        targets.add(path)
        const links = await relatedTheories(path)
        const matches = links.filter((l) => l.path === theoryPath(entry.id))
        expect(matches, path).toHaveLength(1)
        expect(matches[0].profile).toBe(
          '/theories/creators/' + creatorSlug(entry.current.sources[0]),
        )
      }
    }
    for (const group of ['characters', 'events', 'abilities', 'chapters']) {
      expect([...targets].some((path) => path.startsWith('/' + group + '/'))).toBe(true)
    }
  }, 20000)
  it('includes additional chapters and keeps editorial subjects separate from evidence', async () => {
    for (const [ability, id] of [
      ['parallel-future', 'bw-132'],
      ['parallel-future', 'bw-136'],
      ['emperor-time', 'bw-137'],
      ['silent-majority', 'bw-127'],
      ['camilla-guardian-coercion', 'bw-101'],
    ]) {
      expect((await relatedTheories('/abilities/' + ability)).map((row) => row.path)).toContain(
        theoryPath(id),
      )
    }
    const refs = await theoryReferences('bw-016', 420)
    expect(refs?.chapters.map((l) => l.path)).toContain('/chapters/414')
    const links = await relatedTheories('/abilities/silent-majority')
    expect(links.map((l) => l.path)).toContain(theoryPath('silent-majority-kurapika'))
    expect(await relatedTheories('/abilities/silent-majority', 385)).toEqual([])
    expect((await theoryReferences('silent-majority-kurapika', 385))?.abilities).toEqual([])
    expect(
      (await theoryReferences('silent-majority-kurapika', 386))?.abilities.map((a) => a.path),
    ).toContain('/abilities/silent-majority')
    expect(await relatedTheories('/abilities/unknown')).toEqual([])
  })
  it('honours the lower cap and isolates simultaneous requests', async () => {
    const path = '/characters/kurapika'
    expect(archiveLimit(369, new URL('https://example.org/?chapter=420'))).toBe(369)
    expect(archiveLimit(420, new URL('https://example.org/?chapter=369'))).toBe(369)
    const [later, early, first] = await Promise.all([
      relatedTheories(path, 420),
      relatedTheories(path, 369),
      relatedTheories(path, 370),
    ])
    expect(later.length).toBeGreaterThan(1)
    expect(early).toEqual([])
    expect(first.map((l) => l.path)).toEqual(['/theories/silent-majority-kurapika?chapter=370'])
    expect(first[0].profile).toBe('/theories/creators/oneeyedking-bbeebd45d150?chapter=370')
    expect(await theoryReferences('bw-024', 399)).toBeUndefined()
    expect(await relatedTheories('/events/ch-392-lynch-exposes-the-false-hisoka', 404)).toEqual([])
    expect(await relatedTheories('/chapters/414', 413)).toEqual([])
    expect(await relatedTheories(path, 369)).toEqual([])
  })
})
