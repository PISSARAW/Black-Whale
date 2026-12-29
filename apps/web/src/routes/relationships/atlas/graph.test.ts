import { describe, expect, it } from 'vitest'
import { explorer } from '../explorer.server'
import { buildAtlas } from './index.server'
import { indexGraph, interpret, route, matches } from './graph'
import { reporting } from '../assignments'

const load = async (chapter: number) => {
  const data = await explorer({ locale: 'fr', chapter })
  return buildAtlas(data, 'fr')
}
describe('evidence graph', () => {
  it('traverses visible evidence between people, organisations, places and scenes', async () => {
    const data = await load(420)
    const graph = indexGraph(data)
    expect(graph.nodes.has('p:erikkusu')).toBe(true)
    expect(data.nodes.filter((n) => n.kind === 'scene').length).toBeGreaterThan(240)
    expect(data.nodes.filter((n) => n.kind === 'person').length).toBeGreaterThan(210)
    expect(data.edges.every((e) => graph.nodes.has(e.a) && graph.nodes.has(e.b))).toBe(true)
    expect(interpret(graph, 'Quel lien entre Kurapika et Morena ?')).toMatchObject({
      focus: 'p:kurapika',
      end: 'p:morena-prudo',
    })
    expect(interpret(graph, 'Que sait Borksen ?')).toMatchObject({
      focus: 'p:borksen',
      filter: 'fact',
    })
    expect(interpret(graph, 'Qui dirige la Brigade fantôme ?')).toMatchObject({
      focus: 'f:phantom-troupe',
      filter: 'leader',
    })
    expect(
      graph.links
        .get('f:phantom-troupe')
        ?.filter((row) => matches(row, 'leader'))
        .map((h) => h.node.id),
    ).toEqual(['p:chrollo-lucilfer'])
    expect(graph.links.get('p:kurapika')?.some((h) => h.node.id === 'n:emperor-time')).toBe(true)
    const path = route(graph, 'p:kurapika', { end: 'p:morena-prudo', strict: true })
    expect(path?.at(-1)?.node.name).toBe('Morena Prudo')
    expect(path?.every((r) => matches(r, 'confirmed'))).toBe(true)
    expect(graph.links.get('p:borksen')?.some((h) => h.node.kind === 'fact')).toBe(true)
    expect(graph.nodes.get('l:tier-1-royal-residential-sector-room-1014')?.href).toContain('/ship?')
  })
  it('withholds corrections, hidden identities, and ambiguous sightings before disclosure', async () => {
    const older = await load(399)
    expect(older.edges.every((e) => !e.chapter || e.chapter <= 399)).toBe(true)
    expect(older.nodes.every((n) => !n.chapter || n.chapter <= 399)).toBe(true)
    expect(older.edges.some((e) => e.status === 'correction')).toBe(false)
    expect(JSON.stringify(older)).not.toMatch(/oito-nephew|TSK-17|ch-410|ch-405|neveu d.Oito/)
    expect(JSON.stringify(await explorer({ locale: 'fr', chapter: 399 }))).not.toContain('erikkusu')
    const after = await load(405)
    expect(after.edges.some((e) => e.status === 'correction' && e.b === 'p:hisoka')).toBe(true)
    expect(await load(0)).toEqual({ edges: [], nodes: [] })
  })
  it('rewinds reassignments and distinguishes successive levels', async () => {
    const early = await explorer({ locale: 'en', chapter: 359 })
    const current = await explorer({ locale: 'en', chapter: 420 })
    const camp = (data: typeof early, id: string) =>
      data.factions.find((f) => f.members.some((p) => p.id === id))?.id
    expect(camp(early, 'hanzo')).toBe('prince-momoze')
    expect(camp(current, 'hanzo')).toBe('prince-marayam')
    const f = current.factions.find((x) => x.id === 'mafia-char')!
    const chart = reporting(f, f.members[0])
    expect(chart.direct.map((p) => p.id)).toEqual(['tajao'])
    expect(chart.indirect).toHaveLength(f.members.length - 2)
    expect(reporting(f, chart.indirect[0]).manager?.id).toBe('tajao')
  })
})
