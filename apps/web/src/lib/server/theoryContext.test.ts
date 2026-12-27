import { describe, expect, it } from 'vitest'
import { theoryContext } from './theoryContext'
import { GET } from '../../routes/theories/context/+server'

function request(query: string, limit?: string) {
  return GET({
    url: new URL('https://example.org/theories/context?' + query),
    cookies: { get: () => limit },
    getClientAddress: () => '127.0.0.1',
  } as unknown as Parameters<typeof GET>[0])
}

describe('theory evidence', () => {
  it('keeps individual knowledge distinct from the reader and other actors', async () => {
    const result = await theoryContext({ chapter: 409, actors: ['borksen', 'kurapika', 'borksen'] })
    expect(result?.characters.map((c) => c.id)).toEqual(['borksen', 'kurapika'])
    const [a, b] = result!.characters
    expect(a.knowledge.map((k) => k.state)).toEqual(['reported', 'reported', 'inferred'])
    expect(b.knowledge.every((k) => k.actorId === 'kurapika')).toBe(true)
    expect(a.states.some((s) => s.kind === 'possession' && s.sourceIds.length)).toBe(true)
    expect(result?.readerFacts.at(-1)?.eventId).toBe(result?.targetEventId)
    expect(a.position).toMatchObject({
      status: 'PROBABLE',
      sourceIds: ['409.0'],
      locationId: 'tier-2-heilly-secret-hideout',
    })
  })
  it('distinguishes a sighting from a historical trace', async () => {
    const actors = ['furykov', 'loberry']
    const current = await theoryContext({ chapter: 369, actors })
    expect(current?.characters.map((c) => c.position.status)).toEqual(['CONFIRMED', 'LAST_KNOWN'])
    for (const actor of current!.characters) {
      expect(actor.position.locationId).toContain('room-1014')
      expect(actor.position.sourceIds.length).toBeGreaterThan(0)
      expect(
        actor.position.eventIds.every((id) => current!.readerFacts.some((f) => f.eventId === id)),
      ).toBe(true)
    }
    const later = await theoryContext({ chapter: 380, actors })
    expect(later?.characters[1].position.status).toBe('LAST_KNOWN')
  })
  it('withholds retrospective revelations, including the slug', async () => {
    const actors = ['lynch-fullbokko']
    const before = await theoryContext({ chapter: 404, actors })
    expect(before?.characters[0].knowledge).toEqual([])
    expect(JSON.stringify(before)).not.toContain('lynch-exposes-the-false-hisoka')
    const after = await theoryContext({ chapter: 405, actors })
    expect(after?.characters[0].knowledge).toMatchObject([{ chapter: 392, revealedAtChapter: 405 }])
  })
  it('rejects invalid requests and prevents identity probing beyond the cap', async () => {
    expect((await request('actor=borksen')).status).toBe(400)
    expect((await request('actor=borksen&chapter=409&chapter=408')).status).toBe(400)
    for (const query of [
      'actor=borksen&chapter=409',
      'actor=missing&chapter=400',
      'actor=kurapika&chapter=9999',
    ]) {
      const response = await request(query, '408')
      expect(response.status).toBe(404)
      expect(await response.json()).toEqual({ error: 'unavailable' })
    }
    const ok = await request('actor=kurapika&chapter=408', '408')
    expect(ok.status).toBe(200)
    expect(ok.headers.get('cache-control')).toContain('no-store')
  })
})

it('resolves every voyage chapter with only visible citations', async () => {
  for (let chapter = 359; chapter <= 420; chapter++) {
    const dossier = await theoryContext({ chapter, actors: ['kurapika'] }, chapter)
    expect(dossier, 'chapter ' + chapter).toBeTruthy()
    const facts = dossier!.readerFacts
    expect(facts.at(-1)?.eventId).toBe(dossier!.targetEventId)
    expect(facts.every((f) => f.chapter <= chapter)).toBe(true)
    const cited = new Set(facts.map((f) => f.eventId))
    for (const actor of dossier!.characters) {
      expect(actor.position.eventIds.every((id) => cited.has(id))).toBe(true)
      expect(actor.states.every((s) => s.eventIds.every((id) => cited.has(id)))).toBe(true)
      expect(actor.knowledge.every((k) => cited.has(k.eventId))).toBe(true)
    }
  }
}, 20000)
