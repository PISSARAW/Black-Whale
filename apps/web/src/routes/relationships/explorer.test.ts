import { describe, expect, it } from 'vitest'
import { explorer } from './explorer.server'
import { collapse, connections, kinds, linked, network, organisation, results } from './model'
import { connector, framing } from './geometry'

describe('faction explorer', () => {
  it('only serializes people, identities and evidence known at the stricter reading limit', async () => {
    const empty = await explorer({ locale: 'fr', chapter: 420, cap: 0 })
    expect(empty.factions).toEqual([])
    expect(empty.relations).toEqual([])
    const early = await explorer({ locale: 'fr', chapter: 420, cap: 376 })
    expect(early.chapter).toBe(376)
    expect(early.chapters[0]).toBe(376)
    expect(early.contacts).toEqual([])
    const payload = JSON.stringify(early)
    for (const future of [
      'mafia-xiyu',
      'morena-prudo',
      'illumi',
      'oito-nephew-fake-woble',
      'post-mortem',
      'TSK-17',
      'biography',
    ])
      expect(payload).not.toContain(future)
    expect(early.relations.every((e) => e.chapter <= 376)).toBe(true)
    const earlier = await explorer({ locale: 'en', chapter: 411, cap: 419 })
    expect(earlier.chapter).toBe(411)
    expect(JSON.stringify(earlier)).not.toContain('oito-nephew-fake-woble')
    const after = await explorer({ locale: 'en', chapter: 412 })
    expect(JSON.stringify(after)).toContain('oito-nephew-fake-woble')
  })
  it('groups both directions and keeps every dated source in reading order', async () => {
    const data = await explorer({ locale: 'fr' })
    const all = connections(data.relations)
    expect(all.length).toBeLessThan(data.relations.length)
    const timeline = all.find((t) => t.id === 'mafia-char:phantom-troupe')!
    expect(timeline.history.map((e) => e.chapter)).toEqual([406, 384, 380])
    expect(linked(all, 'phantom-troupe')).toContain(timeline)
    expect(linked(all, 'mafia-char')).toContain(timeline)
    expect(
      all.find((t) => t.id === 'mafia-xiyu:prince-zhanglei')?.history.map((e) => e.chapter),
    ).toEqual([417, 378])
    const old = await explorer({ locale: 'en', chapter: 380 })
    expect(connections(old.relations).find((t) => t.id === timeline.id)?.label).toBe(
      'Surveillance footage',
    )
    expect(
      data.relations.every((r) => data.chapters.includes(r.chapter) && kinds.includes(r.type)),
    ).toBe(true)
  })
  it('finds local names, aliases and accentless queries without exposing hidden aliases', async () => {
    const { factions } = await explorer({ locale: 'fr' })
    expect(results(factions, 'Brigade fantome').groups[0].id).toBe('phantom-troupe')
    expect(results(factions, 'xi yu').groups[0].id).toBe('mafia-xiyu')
    expect(results(factions, 'Kuroro Lucifer').people[0].person.id).toBe('chrollo-lucilfer')
    expect(
      results((await explorer({ locale: 'fr', chapter: 376 })).factions, 'Kuroro Lucifer').people,
    ).toEqual([])
  })
  it('connects each visible member once and uses a faction as root when no leader is established', async () => {
    const { factions, relations } = await explorer({ locale: 'en' })
    expect(factions).toHaveLength(23)
    expect(factions.find((f) => f.id === 'prince-woble')?.rank).toBe(14)
    expect(factions.find((f) => f.id === 'phantom-troupe')?.leader).toBe('chrollo-lucilfer')
    const family = factions.find((f) => f.id === 'mafia-xiyu')!
    const tree = organisation(family, false)
    const folded = collapse(tree, ['root'])
    expect(folded.items.map((item) => item.id)).toEqual(['root'])
    expect(folded.lines).toEqual([])
    expect(collapse(tree, ['hinrigh-biganduffno']).items).toHaveLength(2)
    expect(tree.lines).toContainEqual({ from: 'root', to: 'hinrigh-biganduffno' })
    expect(tree.lines).toContainEqual({ from: 'hinrigh-biganduffno', to: 'lynch-fullbokko' })
    expect(factions.find((f) => f.id === 'justice-bureau')?.leader).toBeUndefined()
    for (const f of factions) {
      for (const narrow of [false, true]) {
        const chart = organisation(f, narrow)
        expect(
          chart.items
            .map((item) => item.person?.id)
            .filter(Boolean)
            .sort(),
        ).toEqual(f.members.map((m) => m.id).sort())
        const map = network(f, factions, { ties: connections(relations), narrow })
        expect(map.lines.filter((l) => !l.secondary)).toHaveLength(
          linked(connections(relations), f.id).length,
        )
        for (const layout of [map, chart]) {
          const nodes = new Map(layout.items.map((n) => [n.id, n]))
          expect(nodes.size).toBe(layout.items.length)
          for (const line of layout.lines) {
            const path = connector(nodes.get(line.from)!, nodes.get(line.to)!, line)
            expect(path.d).not.toContain('NaN')
          }
          expect(framing(layout.items, { x: 375, y: 600 }, layout === chart).zoom).toBeGreaterThan(
            0,
          )
        }
      }
    }
  })
})
