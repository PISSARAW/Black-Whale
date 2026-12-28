import { it, expect } from 'vitest'
import { locationNote, streetName } from '../region-labels'
import { edition } from './edition'
it.each([true, false])('labels every unknown pin as a simulation marker in French=%s', (fr) => {
  const { atlas } = edition(null, fr)
  const unknown = atlas.pins.filter((p) => p.survey?.precision === 'unknown')
  expect(unknown).toHaveLength(35)
  expect(streetName({ pin: unknown[0]!, dx: 0, dy: 0, zoom: 70 }, fr)).toContain(
    fr ? 'Repère de simulation' : 'Simulation marker',
  )
  for (const pin of unknown)
    expect(locationNote(pin, fr)).toContain(fr ? 'Position inconnue' : 'Location unknown')
})
