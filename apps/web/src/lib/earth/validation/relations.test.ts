import { it, expect } from 'vitest'
import { edition, limits } from './edition'
import { containers } from '../survey/relations.server'
import { records } from '../survey/records.server'
import type { Atlas, Pin } from '../types'

it('terminates every editorial containment chain', () => {
  for (const id of records.keys()) expect(containers(id, records)).not.toContain(id)
})

function checkDirectory(atlas: Atlas, pins: ReadonlyMap<string, Pin>) {
  for (const r of atlas.directory ?? []) {
    expect(pins.has(r.id), r.id).toBe(true)
    if (r.parent) expect(pins.has(r.parent), r.id).toBe(true)
    if (r.focus) expect(pins.has(r.focus), r.id).toBe(true)
    for (const id of r.adjacent ?? [])
      expect(atlas.directory?.find((d) => d.id === id)?.adjacent).toContain(r.id)
  }
}

function checkSurvey(p: Pin, pins: ReadonlyMap<string, Pin>) {
  if (!p.survey) return
  for (const neighbor of p.survey.country?.neighbors ?? [])
    expect(pins.get(neighbor)?.survey?.country?.neighbors).toContain(p.id)
  for (const link of p.survey.links ?? []) expect(pins.has(link.id)).toBe(true)
}

it.each(limits)('links only visible parents, neighbors and focus points at %s', (cap) => {
  const { atlas } = edition(cap)
  const pins = new Map(atlas.pins.map((p) => [p.id, p]))
  checkDirectory(atlas, pins)
  for (const p of pins.values()) checkSurvey(p, pins)
})
