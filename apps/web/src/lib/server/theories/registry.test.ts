import { describe, expect, it, vi } from 'vitest'
import { load } from '../../../routes/theories/+page.server'
import { theoryContext } from '../theoryContext'
import { theories } from './catalog'
import { registryAt, validateRegistry } from './registry'

function sample() {
  const idea = structuredClone(theories[0])
  const next = structuredClone(idea.versions[0])
  next.chapter = 401
  next.title.en = 'Hidden revision'
  next.sources[0].published = '2024-10-10'
  next.sources[0].author = 'LaterAuthor'
  idea.versions.push(next)
  return idea
}

describe('fan theory registry', () => {
  it('filters before search, count, attribution and version history', () => {
    const rows = validateRegistry([sample()])
    expect(registryAt(rows, 369)).toEqual([])
    expect(registryAt(rows, 400, 'LaterAuthor')).toEqual([])
    expect(JSON.stringify(registryAt(rows, 400))).not.toContain('Hidden revision')
    expect(registryAt(rows, 401)[0].previous).toEqual([rows[0].versions[0]])
    expect(registryAt(rows, 400)[0].previous).toEqual([])
  })

  it('searches both languages, people, authors and platforms', () => {
    for (const q of ['kurapika youtube', 'OneEyedKing', 'Loberry', 'controlait', 'silent majority'])
      expect(registryAt(theories, 370, q)[0].id).toBe('silent-majority-kurapika')
    expect(registryAt(theories, 409, 'rvanime')).toEqual([])
    expect(registryAt(theories, 410, 'rvanime')[0].current.hypotheses).toHaveLength(2)
  })

  it('links every hypothesis to an available P0 dossier at its first visible chapter', async () => {
    for (const entry of theories)
      for (const version of entry.versions) {
        for (const { actors } of version.hypotheses) {
          const context = await theoryContext({ actors, chapter: version.chapter })
          expect(context?.characters.map((c) => c.id)).toEqual(actors)
          expect(JSON.stringify(context)).not.toContain(version.sources[0].url)
        }
      }
  })

  it('rejects duplicate keys, reversed history, empty claims and invalid dates', () => {
    const row = sample()
    expect(() => validateRegistry([row, row])).toThrow()
    expect(() => validateRegistry([{ ...row, versions: [...row.versions].reverse() }])).toThrow()
    const first = row.versions[0]
    first.sources[0].published = '2018-02-31'
    expect(() => validateRegistry([row])).toThrow()
    first.sources[0].published = '2018-02-01'
    first.hypotheses[0].claim.fr = ' '
    expect(() => validateRegistry([row])).toThrow()
  })

  it('accepts direct citations and requires explicit Discord approval', () => {
    const idea = sample()
    const sources = idea.versions[0].sources
    const base = { author: 'Fan', published: '2018-01-18' }
    sources.push(
      {
        ...base,
        platform: 'Reddit',
        url: 'https://www.reddit.com/r/HunterXHunter/comments/17yiuwd/',
      },
      { ...base, platform: 'X', url: 'https://x.com/fan/status/123' },
      {
        ...base,
        platform: 'Discord',
        url: 'https://discord.com/channels/1/2/3',
        publicationApproved: true,
      },
    )
    expect(validateRegistry([idea])).toHaveLength(1)
    Reflect.deleteProperty(sources.at(-1)!, 'publicationApproved')
    expect(() => validateRegistry([idea])).toThrow()
    sources.pop()
    sources[0].url = 'https://youtube.com.example.org/watch?v=YmuXNuEB_dM'
    expect(() => validateRegistry([idea])).toThrow()
  })

  it('clamps the server response to the reader limit and rejects malformed chapters', async () => {
    const setHeaders = vi.fn()
    const event = (chapter: string) =>
      ({
        setHeaders,
        cookies: { get: () => '370' },
        url: new URL('https://example.org/theories?chapter=' + chapter),
      }) as unknown as Parameters<typeof load>[0]
    const result = await load(event('420'))
    expect(result.chapter).toBe(370)
    expect(JSON.stringify(result)).not.toContain('RVANIME')
    expect(setHeaders).toHaveBeenCalledWith(
      expect.objectContaining({ 'cache-control': 'private, no-store' }),
    )
    await expect(load(event('x'))).rejects.toMatchObject({ status: 400 })
  })
})
