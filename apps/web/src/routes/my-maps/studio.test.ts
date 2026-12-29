import { describe, it, expect } from 'vitest'
import { Editor, blank } from './editor.svelte'
import { decode, encode, newLayer, readPlan, type Plan, type Pin } from './atlas'
import { fromCSV, toCSV } from './csv'
import { measurement, project, markerColor, emptyFilters, accepts } from './narrative'
import { storyCatalogue } from './narrative.server'
import { remember } from './shelf'

const pin: Pin = {
  x: 100,
  y: 120,
  deck: 'tier-2',
  color: 1,
  icon: 'person',
  character: 'kurapika',
  label: 'Kurapika',
  note: 'Surveillance',
  chapter: 359,
}
const plan: Plan = {
  ...blank(359),
  layers: [{ ...newLayer(), pins: [pin, { ...pin, chapter: 402, label: 'Future' }] }],
}
const make = () => {
  const editor = new Editor(
    () => 420,
    () => {},
  )
  editor.reset(plan)
  return editor
}
describe('Investigations', () => {
  it('serializes sources and evidence and preserves separate visibility thresholds', () => {
    const e = make()
    e.update({ source: 'Tome 35', status: 'deduction', event: 'ch-359', faction: 'prince-woble' })
    expect(e.plan.chapter).toBe(359)
    expect(decode(encode(e.plan))).toEqual(e.plan)
    expect(accepts(e.pin, { ...emptyFilters(), character: 'kurapika', status: 'deduction' })).toBe(
      true,
    )
    expect(accepts(e.pin, { ...emptyFilters(), chapter: 420 })).toBe(false)
    expect(markerColor({ ...e.layer, style: 'status' }, e.pin)).toBe(0)
  })
  it('does not expose premature events, character identities or names in the projected document', async () => {
    const story = await storyCatalogue({ chapters: { last: 420 }, limit: 395 }, 'fr')
    expect(
      story.events.find((s) => s.id === 'ch-392-lynch-exposes-the-false-hisoka'),
    ).toBeUndefined()
    expect(story.factions).toEqual([])
    const layer = plan.layers[0]
    const late = { ...pin, event: 'ch-392-lynch-exposes-the-false-hisoka', label: 'Spoiler' }
    const safe = project(
      {
        ...plan,
        layers: [{ ...layer, pins: [...layer.pins, late, { ...pin, character: 'unknown' }] }],
      },
      story,
    )
    expect(safe.layers[0].pins).toEqual([pin])
    expect(safe.layers[0].mode).toBe('manual')
    expect(JSON.stringify(safe)).not.toMatch(/Future|Spoiler|unknown/)
    expect(plan.layers[0].pins).toHaveLength(2)
  })
  it('protects legacy items when lowering a map threshold', () => {
    const e = make()
    e.reset({ ...blank(420), layers: [{ ...newLayer(), pins: [{ ...pin, chapter: undefined }] }] })
    e.setThreshold(359)
    expect(e.layer.pins[0].chapter).toBe(420)
    e.undo()
    e.filters.chapter = 420
    expect(e.allowed(e.pin)).toBe(true)
    e.redo()
    expect(e.plan.chapter).toBe(359)
  })
  it('rejects invalid categories, out-of-range chapters and excessive metadata', () => {
    for (const bad of [
      { chapter: -1 },
      { status: 'rumor' },
      { character: 42 },
      { source: 'x'.repeat(201) },
    ]) {
      expect(() =>
        readPlan({ ...plan, layers: [{ ...newLayer(), pins: [{ ...pin, ...bad } as Pin] }] }),
      ).toThrow()
    }
  })
  it('measures a polygon in the same frame as the map scale', () => {
    expect(
      measurement(
        {
          color: 0,
          label: '',
          deck: 'tier-2',
          kind: 'zone',
          points: [
            { x: 0, y: 0 },
            { x: 20, y: 0 },
            { x: 20, y: 20 },
            { x: 0, y: 20 },
          ],
        },
        true,
      ),
    ).toBe('Périmètre 28 m · 49 m²')
  })
})
describe('Selection and local storage', () => {
  it('moves a mixed selection as one undoable edit', () => {
    const e = make()
    e.use('line')
    e.place(pin)
    e.place({ ...pin, y: 150 })
    e.finish()
    e.addLayer()
    e.activate(0)
    e.items.start()
    e.items.toggle({ kind: 'pin', index: 0 })
    e.items.toggle({ kind: 'drawing', index: 0 })
    e.browse('tier-3')
    expect(e.items.rows).toHaveLength(2)
    e.items.transfer(1)
    expect(e.layer.pins).toEqual([pin])
    expect(e.layer.drawings).toHaveLength(1)
    expect(e.plan.layers[0].pins[0].label).toBe('Future')
    e.undo()
    expect(e.layer.pins).toHaveLength(2)
    expect(e.layer.drawings).toHaveLength(1)
  })
  it('duplicates items while respecting read only mode', () => {
    const e = make()
    e.items.menu({ kind: 'pin', index: 0 }, 0, { x: 10, y: 15 })
    e.items.transfer(0)
    expect(e.layer.pins).toHaveLength(3)
    expect(e.pin.x).not.toBe(pin.x)
    e.view(true)
    e.items.menu({ kind: 'pin', index: 1 }, 0, { x: 10, y: 15 })
    e.items.transfer(null)
    expect(e.layer.pins).toHaveLength(3)
  })
  it('bounds local snapshots without changing the saved plan', () => {
    let shelf = remember({ last: -1, entries: [] }, [plan], { slot: 0, automatic: false })
    for (let i = 0; i < 8; i++)
      shelf = remember(shelf, [{ ...plan, name: 'Map ' + i }], { slot: 0, automatic: false })
    expect(shelf.entries[0].versions).toHaveLength(6)
    expect(shelf.entries[0].versions[0].name).toBe('Map 7')
    expect(JSON.stringify(decode(encode(plan)))).not.toContain('versions')
  })
})
describe('Pin CSV', () => {
  it('round trips quotes, Unicode, multi-line notes and formula-like input', () => {
    const row = { ...pin, label: '=test', note: 'Il dit "Oui", 鯨\n2e ligne', source: "'A" }
    const text = toCSV({ ...plan, layers: [{ ...newLayer(), pins: [row] }] })
    expect(text).toContain("'=test")
    expect(fromCSV(text, 'Test', 420).layers[0].pins[0]).toEqual(row)
  })
  it('accepts semicolon files and rejects damaged input', () => {
    expect(fromCSV('deck;x;y;label\n3A;80;150;Salle', 'A', 420).layers[0].pins[0].deck).toBe(
      'tier-3',
    )
    for (const text of [
      'deck,x,y\n2,1400,0',
      'name,deck\na,1A',
      'deck,x,y\n2,40,"70',
      'deck,x,y\n__proto__,0,0',
    ])
      expect(() => fromCSV(text, 'A', 420)).toThrow()
  })
})
