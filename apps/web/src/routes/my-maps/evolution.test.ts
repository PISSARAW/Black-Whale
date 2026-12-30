import { describe, it, expect } from 'vitest'
import { cluster, legend } from './cartography'
import { sequence } from './chronology'
import { replay } from './playback'
import { changeColumn } from './columns'
import { safeLink, extras, maxPhoto } from './details'
import { fromCSV, toCSV } from './csv'
import { readPlan, encode, decode, newLayer, type Pin, type Plan } from './atlas'
import { Editor } from './editor.svelte'
import { project } from './narrative'
import { onlineHash, remoteHash } from './online'

const pin: Pin = {
  deck: 'tier-2',
  x: 200,
  y: 250,
  label: 'Hall',
  note: '',
  color: 1,
  icon: 'number',
  chapter: 400,
  storyChapter: 361,
  character: 'kurapika',
}
const plan: Plan = {
  name: 'Passages',
  chapter: 359,
  layers: [{ ...newLayer(), pins: [pin, { ...pin, x: 230, storyChapter: 365, chapter: 410 }] }],
}
const editor = () => {
  const e = new Editor(
    () => 420,
    () => {},
  )
  e.reset(plan)
  return e
}
describe('cartography', () => {
  it('regroups nearby points according to their screen coordinates without losing coincident pins', () => {
    const points = plan.layers[0].pins.map((pin, index) => ({ pin, layer: 0, index }))
    const dense = cluster(points, 700)
    expect(dense.groups[0]).toMatchObject({ x: 215, y: 250 })
    expect(dense.hidden.size).toBe(2)
    expect(cluster(points, 2000).groups).toHaveLength(0)
    expect(cluster([...points, { ...points[0], layer: 1 }], 3000).groups[0].members).toHaveLength(2)
  })
  it('assigns the colour of the CSV layer unless the row specifies one', () => {
    const input = 'deck,x,y,layer,color\n2,50,100,A,\n2,60,120,B,\n2,70,130,B,4'
    const { layers } = fromCSV(input, 'Couleurs', 420)
    expect(layers[1].pins.map((p) => p.color)).toEqual([1, 4])
    expect(layers[0].pins[0].color).toBe(0)
  })
  it('builds a counted legend from the active styling', () => {
    const layer = {
      ...newLayer(),
      style: 'status' as const,
      pins: [
        { ...pin, status: 'confirmed' as const },
        { ...pin, status: 'confirmed' as const },
      ],
    }
    expect(legend(layer, editor(), true)).toEqual([
      { key: 'confirmed', label: 'Confirmé', color: 1, count: 2 },
    ])
  })
})
describe('chronology and sharing', () => {
  it('filters by occurrence only after enforcing the actual reveal', () => {
    const e = editor()
    e.catalogue = {
      first: 359,
      cap: 405,
      events: [],
      characters: [{ id: 'kurapika', name: 'Kurapika', chapter: 359 }],
      factions: [],
    }
    const partial = project(plan, e.catalogue)
    e.reset(partial)
    expect(sequence(e).dates).toEqual([361])
    e.time = 361
    expect(e.allowed(pin)).toBe(true)
    expect(partial.layers[0].mode).toBe('manual')
    expect(
      project(
        { ...plan, layers: [{ ...newLayer(), pins: [{ ...pin, storyChapter: 420 }] }] },
        e.catalogue,
      ).layers[0].pins,
    ).toHaveLength(0)
  })
  it('uses the last known location and never draws movement across decks or hidden layers', () => {
    const e = editor()
    const { events, dates } = sequence(e)
    expect(dates).toEqual([361, 365])
    const range = { time: 365, compare: null }
    const same = replay(events, range, () => null)
    expect(same.lead).toMatchObject({ from: pin, to: plan.layers[0].pins[1] })
    expect(same.lead?.paths).toHaveLength(1)
    const separate = replay(
      [{ ...events[0], pin: { ...pin, deck: 'tier-1' } }, events[1]],
      range,
      () => null,
    )
    expect(separate.lead?.paths).toEqual([])
    e.visibility = { 0: false }
    expect(sequence(e).events).toEqual([])
  })
  it('accepts only expected permanent link formats', () => {
    const id = '7b083811-6e6c-4322-b9b2-0cac37a823a2',
      key = 'A'.repeat(43)
    expect(remoteHash(onlineHash(id, key))).toEqual({ id, key })
    expect(remoteHash(onlineHash(id, 'x'))).toBeNull()
    expect(remoteHash('#map2=x')).toBeNull()
  })
})
describe('table and narrative media', () => {
  it('renames and removes fields across layers in one undoable edit', () => {
    const e = editor()
    const layer = { ...newLayer(), pins: [{ ...pin, fields: { Indice: 'Trace' } }] }
    e.reset({ ...plan, columns: ['Indice'], layers: [layer, layer] })
    e.edit(changeColumn(e.plan, 0, 'Preuve'))
    expect(e.plan.layers[1].pins[0].fields).toEqual({ Preuve: 'Trace' })
    e.edit(changeColumn(e.plan, 0, null))
    expect(e.pin.fields).toEqual({})
    e.undo()
    expect(e.pin.fields).toEqual({ Preuve: 'Trace' })
    expect(() => changeColumn(e.plan, 1, 'Preuve')).toThrow()
    expect(() => changeColumn(e.plan, 1, '__proto__')).toThrow()
  })
  it('round-trips themes, HTTPS links, labels, dates and custom data in copies and CSV', () => {
    const url = 'https://example.com/note'
    const data: Plan = {
      ...plan,
      background: 'paper',
      columns: ['Piste, A'],
      layers: [{ ...newLayer(4), pins: [{ ...pin, url, fields: { 'Piste, A': '=2+2' } }] }],
    }
    expect(decode(encode(data))).toEqual(readPlan(data))
    const csv = toCSV(data)
    expect(csv).toContain("'=2+2")
    const restored = fromCSV(csv, 'Essai', 420)
    expect(restored.layers[0].color).toBe(4)
    expect(restored.layers[0].pins[0]).toMatchObject(data.layers[0].pins[0])
  })
  it('rejects active content, remote images, oversized uploads and invalid fields', () => {
    expect(safeLink('javascript:alert(1)')).toBeUndefined()
    expect(safeLink('https://user@example.com')).toBeUndefined()
    expect(() => extras({ photo: 'https://example.com/track' })).toThrow()
    expect(() => extras({ photo: 'data:image/jpeg;base64,/9j/' + 'a'.repeat(maxPhoto) })).toThrow()
    expect(() => extras({ fields: { a: 'x'.repeat(241) } })).toThrow()
  })
})
