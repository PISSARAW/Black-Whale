import { describe, it, expect } from 'vitest'
import { Editor, blank } from './editor.svelte'
import { newLayer, decode, encode, maxPins, type Plan } from './atlas'
import { routeStats, results, withoutNotes } from './places'
import { placeCatalogue } from './places.server'
import { compactLabels } from './labels'
import { centre, coordinates, home, pan, zoom } from './camera'

const here = { deck: 'tier-1' as const, x: 100, y: 120 }
const there = { deck: 'tier-2' as const, x: 120, y: 220 }
const example: Plan = {
  ...blank(410),
  layers: [
    {
      ...newLayer(),
      pins: [
        { ...here, label: 'Rendez-vous', note: 'Note confidentielle', color: 1, icon: 'number' },
      ],
    },
  ],
}
const make = () =>
  new Editor(
    () => 420,
    () => {},
  )

describe('editing a personal map', () => {
  it('coalesces typing but preserves the saved version on both sides of undo', () => {
    const editor = make()
    editor.reset(example)
    editor.update({ label: 'S' }, 'label')
    editor.update({ label: 'Salle' }, 'label')
    expect(editor.plan.chapter).toBe(420)
    expect(editor.dirty).toBe(true)
    editor.undo()
    expect(editor.pin.label).toBe('Rendez-vous')
    expect(editor.plan.chapter).toBe(410)
    expect(editor.dirty).toBe(false)
    editor.redo()
    editor.markSaved()
    editor.erase()
    editor.undo()
    expect(editor.dirty).toBe(false)
    expect(editor.pin.label).toBe('Salle')
    editor.update({ color: 2 })
    expect(editor.future).toEqual([])
    expect(example.layers[0].pins[0].color).toBe(1)
  })
  it('moves a pin across decks and restores its previous position without duplicating it', () => {
    const editor = make()
    editor.reset(example)
    editor.moving = true
    editor.browse(there.deck)
    editor.place(there)
    expect(editor.layer.pins).toHaveLength(1)
    expect(editor.pin).toMatchObject(there)
    editor.undo()
    expect(editor.pin).toMatchObject(here)
    expect(editor.deck).toBe(here.deck)
    editor.redo()
    expect(editor.deck).toBe(there.deck)
  })
  it('resets the edit history on switching maps and refuses excess pins', () => {
    const editor = make()
    for (let i = 0; i < maxPins; i++) expect(editor.place(here)).toBe(true)
    expect(editor.place(there)).toBe(false)
    editor.reset(blank(359))
    editor.undo()
    expect(editor.layer.pins).toEqual([])
    expect(editor.dirty).toBe(false)
  })
  it('omits private notes without modifying the saved map', () => {
    const safe = decode(encode(withoutNotes(example)))!
    expect(safe.layers[0].pins[0].note).toBe('')
    expect(safe.layers[0].pins[0].label).toBe('Rendez-vous')
    expect(example.layers[0].pins[0].note).toBe('Note confidentielle')
  })
  it('measures adjacent pins in metres and counts transfers separately', () => {
    const p = example.layers[0].pins[0]
    expect(routeStats([p, { ...p, x: p.x + 60, y: p.y + 80 }, { ...p, ...there }, p])).toEqual({
      metres: 35,
      transfers: 2,
    })
  })
})
describe('finding places', () => {
  it('finds a room across decks, in either language, without accents', async () => {
    const places = await placeCatalogue({ limit: null, chapters: { last: 420 } })
    const [justice] = results(places, [], { text: 'ministere justice', fr: true, deck: 'tier-1' })
    expect(justice).toMatchObject({ label: 'Ministère de la Justice', deck: 'tier-2' })
    const editor = make()
    editor.locate(justice)
    expect(editor.deck).toBe('tier-2')
    const [own] = results(places, editor.layer.pins, { text: 'justice', fr: true, deck: 'tier-1' })
    editor.locate(own)
    expect(editor.layer.pins).toHaveLength(1)
    expect(results(places, [], { text: 'screening', fr: true, deck: 'tier-1' })[0].label).toBe(
      'Salle de projection',
    )
    expect(decode(encode(editor.plan))).toEqual(editor.plan)
  })
  it('does not ship location names to readers using a cap or missing chapter data', async () => {
    expect(await placeCatalogue({ limit: 359, chapters: { last: 420 } })).toEqual([])
    expect(await placeCatalogue({ limit: null, chapters: null })).toEqual([])
    expect(
      results([], example.layers[0].pins, { text: 'rendez', fr: true, deck: 'tier-2' })[0].index,
    ).toBe(0)
  })
  it('reserves the pin footprint when placing mobile labels', () => {
    const place = {
      ...here,
      name: 'Hall',
      nameFr: 'Hall',
      short: ['Hall', 'Hall'] as [string, string],
    }
    expect(compactLabels([place], [], 400)).toHaveLength(1)
    expect(compactLabels([place], [here], 400)).toHaveLength(0)
  })
})
describe('chart camera', () => {
  it('keeps the cursor over the same point during zoom', () => {
    const view = zoom(home, 2, { x: 50, y: -40 })
    expect(view).toEqual({ scale: 2, x: -50, y: 40 })
    expect(zoom(view, 0.2, { x: 0, y: 0 })).toEqual(home)
    expect(zoom(home, 99, { x: 0, y: 0 }).scale).toBe(6)
  })
  it('keeps the frame reachable and clamps dropped pins to the plan', () => {
    const frame = { width: 500, height: 300 }
    expect(centre(frame, home, { x: 610, y: 385 })).toEqual(home)
    const view = pan(frame, { x: 9000, y: -8000, scale: 2 })
    expect(view.x).toBeLessThan(600)
    expect(centre(frame, view, { x: 500, y: 300 })).toEqual({ x: 0, y: 0, scale: 2 })
    const box = { left: -100, top: 50, width: 400, height: 240 } as DOMRect
    expect(coordinates(box, { x: 100, y: 170 })).toEqual({ x: 500, y: 300 })
    expect(coordinates(box, { x: -300, y: 700 })).toEqual({ x: 0, y: 600 })
  })
})
