import { describe, it, expect } from 'vitest'
import { theShip } from '$lib/tour/blueprint'
import { shipAtlas } from '$lib/server/shipRoutes'
import {
  decode,
  encode,
  library,
  maxLayers,
  maxVertices,
  newLayer,
  type Layer,
  type Pin,
} from './atlas'
import { Editor, blank } from './editor.svelte'
import { placeCatalogue } from './places.server'
import { withoutNotes } from './places'
import { planner } from './routing'

const make = () =>
  new Editor(
    () => 420,
    () => {},
  )
const at = { deck: 'tier-2' as const, x: 250, y: 200 }
describe('Layered maps', () => {
  it('migrates saved maps and map1 links, retaining visibility, notes and coordinates', () => {
    const old = {
      name: 'Carte',
      chapter: 410,
      route: false,
      pins: [{ ...at, label: 'Test', color: 1, note: 'Note' }],
    }
    const [saved] = library(JSON.stringify([old]))
    expect(saved.layers[0]).toMatchObject({
      mode: 'manual',
      pins: [{ ...old.pins[0], icon: 'number' }],
    })
    expect(decode('#map1=' + btoa(JSON.stringify(old)).replace(/=+$/, ''))).toEqual(saved)
    expect(decode(encode(saved))).toEqual(saved)
  })
  it('keeps duplicates independent, including across reorder, delete and undo', () => {
    const e = make()
    e.add(at, 'Original')
    e.update({ note: 'Private' })
    e.addLayer(true)
    e.restyle({ icon: 'eye', color: 3 })
    e.pick(0)
    e.update({ label: 'Copy' })
    e.moveLayer(-1)
    expect(e.layer.pins[0]).toMatchObject({ icon: 'eye', color: 3, label: 'Copy' })
    expect(e.plan.layers[1].pins[0]).toMatchObject({ icon: 'number', color: 0, label: 'Original' })
    e.activate(1)
    e.deleteLayer()
    expect(e.active).toBe(0)
    e.undo()
    expect(e.active).toBe(1)
    expect(e.layer.pins[0].label).toBe('Original')
    expect(withoutNotes(e.plan).layers.map((l) => l.pins[0].note)).toEqual(['', ''])
  })
  it('hides layers transiently in the viewer and blocks editing and history', () => {
    const e = make()
    e.add(at)
    e.addLayer()
    const plan = e.plan
    e.view(true)
    e.toggle(0)
    e.place(at)
    e.undo()
    e.deleteLayer()
    e.edit({ name: 'Changed' })
    expect(e.visible(0)).toBe(false)
    e.view(false)
    expect(e.visible(0)).toBe(true)
    expect(e.plan).toBe(plan)
  })
  it.each(['line', 'arrow', 'zone'] as const)(
    'commits %s vertices as one edit on one deck',
    (kind) => {
      const e = make()
      e.use(kind)
      e.place(at)
      e.place({ ...at, x: 300 })
      e.browse('tier-3')
      expect(e.deck).toBe('tier-2')
      e.undo()
      expect(e.canFinish).toBe(false)
      e.place({ ...at, x: 300 })
      expect(e.canFinish).toBe(kind !== 'zone')
      e.place({ ...at, y: 310 })
      e.finish()
      expect(e.layer.drawings[0]).toMatchObject({ deck: 'tier-2', kind })
      expect(decode(encode(e.plan))).toEqual(e.plan)
      e.undo()
      expect(e.layer.drawings).toEqual([])
      e.redo()
      expect(e.art.kind).toBe(kind)
    },
  )
  it('rejects invalid drawing data, styles and excessive layer counts', () => {
    const art = { kind: 'zone', deck: 'tier-2', color: 1, label: 'A', points: Array(3).fill(at) }
    for (const patch of [
      { icon: 'alien' },
      { mode: 'foo' },
      { visible: 0 },
      { color: 17 },
      ...[
        { deck: '__proto__' },
        { kind: 'path' },
        { points: [] },
        { points: Array(maxVertices + 1).fill(at) },
        { points: [at, at, { x: 9999, y: 99 }] },
      ].map((change) => ({ drawings: [{ ...art, ...change }] })),
    ]) {
      expect(() =>
        library(JSON.stringify([{ ...blank(420), layers: [{ ...newLayer(), ...patch }] }])),
      ).toThrow()
    }
    expect(() => encode({ ...blank(420), layers: Array(maxLayers + 1).fill(newLayer()) })).toThrow()
  })
})

describe('Routing on the same passages as Ship', () => {
  const atlas = shipAtlas(
    theShip().blueprint.spaces.flatMap((s) => (s.locationId ? [{ slug: s.locationId }] : [])),
    undefined,
    false,
  )
  const places = placeCatalogue({ limit: null, chapters: { last: 420 } })
  async function trip(from: string, to: string) {
    const list = await places
    const pins: Pin[] = [from, to].map((space) => {
      const p = list.find((p) => p.space === space)!
      return {
        space,
        x: p.x,
        y: p.y,
        deck: p.deck,
        color: 1,
        icon: 'number',
        label: p.nameFr,
        note: '',
      }
    })
    const layer: Layer = { ...newLayer(), mode: 'ship', pins }
    return { layer, nav: planner(atlas, list, true) }
  }
  it('distinguishes the main corridor from a straight line through the walls', async () => {
    const { nav, layer } = await trip('tier-2-screening-room', 'tier-2-ministry-of-justice')
    expect(nav.room(layer.pins[0])?.space).toBe(layer.pins[0].space)
    expect(nav.route({ ...layer, mode: 'direct' }).metres).toBe(86)
    const route = nav.route(layer)
    expect(route.metres).toBe(129)
    expect(route.legs[0].via).toContain('Couloir principal')
    expect(route.legs[0].inferred).toBeGreaterThan(0)
    expect(route.legs[0].segments).toHaveLength(2)
  })
  it('keeps landings separate and exposes partial measurements on deck transfers', async () => {
    const { nav, layer } = await trip('tier-3-central-hospital', 'tier-5-warehouse')
    const route = nav.route(layer)
    expect(route.transfers).toBe(2)
    expect(route.legs[0].decks).toHaveLength(3)
    expect(route.legs[0].partial).toBe(true)
  })
  it('never draws guessed routes from an arbitrary pin or hidden graph', async () => {
    const { nav, layer } = await trip('tier-2-screening-room', 'tier-2-ministry-of-justice')
    expect(planner(null, [], true).route(layer).missing).toEqual([0])
    layer.pins[0].x += 20
    expect(nav.route(layer)).toMatchObject({ legs: [], missing: [0], metres: 0 })
  })
})
