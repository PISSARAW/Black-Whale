import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { editions } from './editions'
import { initialView, prefs, route, findBriefs, related } from './journal'

const defaults = { ...initialView(), ...prefs(null) }
describe('Hunter News', () => {
  it('has dated, bilingual stories with distinct links, local artwork and named external sources', () => {
    const dates = editions.map((i) => i.date)
    expect(dates).toEqual([...dates].sort().reverse())
    expect(new Set(editions.map(route)).size).toBe(editions.length)
    for (const story of editions) {
      expect(new Date(story.date).toISOString().slice(0, 10)).toBe(story.date)
      expect(story.fr.title).not.toEqual(story.en.title)
      expect(story.sources.length).toBeGreaterThan(0)
      for (const source of story.sources) {
        expect(source.name).toBeTruthy()
        expect(new URL(source.href).protocol).toBe('https:')
      }
      for (const size of ['', '-small'])
        expect(existsSync('static/news/' + story.image + size + '.webp')).toBe(true)
      expect(related(story)).not.toContain(story)
      expect(related(story).every((i) => i.section === story.section)).toBe(true)
    }
  })
  it('finds accents, publishers and chapter numbers without matching in the wrong language', () => {
    const find = (query: string) => findBriefs({ ...defaults, query }, 'fr').map((i) => i.slug)
    expect(find('termine togashi 430')).toEqual(['togashi-430'])
    expect(find('KANA 9782505140023')).toEqual(['kana-39'])
    expect(find('bookshops')).toEqual([])
    expect(findBriefs({ ...defaults, query: 'bookshops' }, 'en')[0].slug).toBe('kana-39')
  })
  it('merges followed topics and sources once, then applies unread and topic filters', () => {
    const list = findBriefs(
      {
        ...defaults,
        mode: 'following',
        sources: ['Kana'],
        topics: ['books'],
        read: ['kana-39'],
        unread: true,
        filter: 'books',
      },
      'fr',
    )
    expect(list.map((i) => i.slug)).toEqual(['jump-39', 'viz-38', 'kana-38'])
    expect(findBriefs({ ...defaults, mode: 'following' }, 'en')).toEqual([])
  })
  it('recovers from invalid stored data and drops unknown or duplicate keys', () => {
    expect(prefs('{oops')).toEqual(prefs(null))
    const local = prefs(
      JSON.stringify({
        topics: ['wrong', 'studio', 'studio'],
        saved: ['fake', 'togashi-430'],
        read: [null],
        sources: 5,
      }),
    )
    expect(local).toEqual({ topics: ['studio'], saved: ['togashi-430'], read: [], sources: [] })
    expect(findBriefs({ ...defaults, ...local, mode: 'saved' }, 'fr').map((i) => i.slug)).toEqual([
      'togashi-430',
    ])
  })
})
