import { describe, expect, it, vi } from 'vitest'
import { maxPins, newLayer, readPlan, type Pin, type Plan } from './atlas'
import { changeColumn } from './columns'
import { imported, mergePlans, type MergeOptions } from './merge'
import { markerColor, project, type Story } from './narrative'
import { evidence, moment, synchronise, type Track } from './investigation'
import { replay } from './playback'
import { Editor, blank } from './editor.svelte'
import { sequence } from './chronology'

const pin: Pin = {
  x: 100,
  y: 300,
  deck: 'tier-1',
  icon: 'person',
  color: 1,
  label: 'Suite',
  note: 'Surveillance',
  fields: { Risque: '12' },
  chapter: 370,
}
const plan: Plan = {
  name: 'Dossier',
  chapter: 359,
  columns: ['Risque'],
  formats: { Risque: { kind: 'number' } },
  layers: [
    { ...newLayer(), pins: [pin], rule: { column: 'Risque', op: 'above', value: '10', color: 3 } },
  ],
}
const story: Story = {
  first: 358,
  cap: 420,
  characters: [{ id: 'kurapika', name: 'Kurapika', chapter: 358 }],
  events: [],
  factions: [],
}
const update: MergeOptions = { mode: 'update', key: 'label', source: 0, target: 0 }

describe('layer data', () => {
  it('renames typed fields together with their conditional legend and validates all stored cells', () => {
    const edited = readPlan({ ...plan, ...changeColumn(plan, 0, 'Niveau') })
    const layer = edited.layers[0]
    expect(edited.formats?.Niveau.kind).toBe('number')
    expect(markerColor(layer, layer.pins[0])).toBe(3)
    expect(markerColor(layer, { ...pin, fields: { Niveau: '2' } })).toBe(0)
    expect(() => readPlan({ ...edited, formats: { Niveau: { kind: 'date' } } })).toThrow()
    const removed = changeColumn(edited, 0, null)
    expect(removed.layers?.[0].rule).toBeUndefined()
  })
  it('accepts leap days, enforces option lists and rejects malformed formats', () => {
    const withValue = (value: string) => ({
      ...plan,
      layers: [{ ...newLayer(), pins: [{ ...pin, fields: { Risque: value } }] }],
    })
    const date = { Risque: { kind: 'date' as const } }
    expect(() => readPlan({ ...withValue('2024-02-29'), formats: date })).not.toThrow()
    expect(() => readPlan({ ...withValue('2026-02-29'), formats: date })).toThrow()
    expect(() =>
      readPlan({ ...plan, formats: { Risque: { kind: 'choice', values: ['A', 'B'] } } }),
    ).toThrow()
    expect(() => readPlan({ ...plan, formats: [] as never })).toThrow()
  })
  it('merges by stable key without overwriting annotations, styling or earlier protections', () => {
    const changed = {
      ...pin,
      x: 320,
      chapter: 360,
      icon: 'star' as const,
      note: '',
      fields: { Risque: '9' },
    }
    const input = {
      ...plan,
      layers: [{ ...newLayer(), pins: [changed, { ...pin, label: 'Hall' }] }],
    }
    const result = mergePlans(plan, input, update)
    expect(result).toMatchObject({ added: 1, updated: 1, removed: 0 })
    expect(result.plan.layers[0].pins[0]).toMatchObject({
      x: 320,
      chapter: 370,
      note: pin.note,
      icon: 'person',
      fields: { Risque: '9' },
    })
    expect(plan.layers[0].pins[0].x).toBe(100)
    expect(mergePlans(plan, input, { ...update, mode: 'layers' }).plan.layers).toHaveLength(2)
    expect(mergePlans(plan, input, { ...update, mode: 'replace' }).removed).toBe(1)
  })
  it('rejects duplicate keys, overflow and a partially concealed source atomically', () => {
    const input = { ...plan, layers: [{ ...newLayer(), pins: [pin, pin] }] }
    expect(() => mergePlans(plan, input, update)).toThrow('ambiguous')
    expect(() => imported(input, { ...story, cap: 365 })).toThrow('spoiler')
    const full = { ...plan, layers: [{ ...newLayer(), pins: Array(maxPins).fill(pin) }] }
    expect(readPlan(full).layers[0].pins).toHaveLength(250)
    expect(() => mergePlans(full, plan, { ...update, mode: 'append' })).toThrow()
  })
})

const stop = (step: number, scene: number): Pin => ({
  ...pin,
  fields: undefined,
  character: 'kurapika',
  chapter: 420,
  storyChapter: 359,
  source: 'Ship · ch-359.' + scene,
  space: 'suite-' + step,
  ship: { step, scene, certainty: 'CONFIRMED' },
  x: 100 + step * 20,
})
const person = { id: 'p:kurapika', name: 'Kurapika' }
const track: Track = {
  id: 'kurapika',
  name: 'Kurapika',
  pins: [stop(0, 1), stop(1, 2), stop(3, 3)],
  missing: 1,
}
describe('Ship investigation', () => {
  it('syncs one layer, keeps user notes and manual pins and can be undone as a unit', () => {
    const { plan } = synchronise(blank(420), [track], person)
    plan.layers[0].pins[0].note = 'Indice'
    plan.layers[0].pins.push(pin)
    const e = new Editor(
      () => 420,
      () => {},
    )
    e.reset(plan)
    e.edit(synchronise(e.plan, [track], person).plan)
    expect(e.plan.layers).toHaveLength(1)
    expect(e.layer.pins).toHaveLength(4)
    expect(e.layer.pins[0].note).toBe('Indice')
    e.undo()
    expect(e.plan).toBe(plan)
  })
  it('shows only the last position in a scene, independent of the spoiler threshold', () => {
    const e = new Editor(
      () => 420,
      () => {},
    )
    e.reset(synchronise(blank(420), [track], person).plan)
    const { dates } = sequence(e)
    expect(dates).toHaveLength(3)
    e.time = dates[1]
    expect(e.layer.pins.filter((p) => e.allowed(p))).toEqual([track.pins[1]])
    expect(project(e.plan, { ...story, cap: 419 }).layers).toEqual([])
    expect(
      evidence({ ...pin, ship: { step: 0, scene: 1, certainty: 'LAST_KNOWN' } }, true),
    ).toContain('Dernière')
  })
  it('conceals the tracked identity and source when the atlas is unavailable, even with a lowered map threshold', () => {
    const saved = synchronise(blank(359), [track], person).plan
    const masked = project(saved, { ...story, cap: 410, fullAtlas: false })
    expect(masked.layers[0]).toMatchObject({ name: '', pins: [] })
    expect(JSON.stringify(masked)).not.toContain('kurapika')
  })
  it('plays planned corridors across decks and never connects a missing stop', () => {
    const events = track.pins.map((pin) => ({ pin, date: moment(pin, 359) }))
    const leg = vi.fn(
      () =>
        ({
          decks: ['tier-1', 'tier-2', 'tier-3'],
          segments: [{ deck: 'tier-1', points: '100,300 120,300 120,320' }],
        }) as never,
    )
    const planned = replay(events, { time: events[1].date, compare: null }, leg)
    expect(planned.decks).toHaveLength(3)
    expect(planned.lead?.paths[0].d).toContain('120,300 120,320')
    const gap = replay(events, { time: events[2].date, compare: null }, leg)
    expect(gap.lead).toMatchObject({ unknown: true, paths: [] })
    expect(leg).toHaveBeenCalledTimes(1)
    const compared = replay(events, { time: events[2].date, compare: events[0].date }, leg)
    expect(compared.lead?.from).toBe(events[0].pin)
    expect(compared.lead?.unknown).toBe(true)
  })
})
