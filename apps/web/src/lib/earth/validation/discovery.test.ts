import { it, expect } from 'vitest'
import { edition, limits } from './edition'
import { searchIndex } from '../access/search'
import { pickPlace } from '../bridge/selection'
import { register } from '../export/register'
it.each(limits)('finds and resolves every exported entry at %s', (cap) => {
  const { atlas, journey } = edition(cap)
  const index = searchIndex(atlas)
  const rows = register(atlas, { scope: 'world' })
  expect(new Set(index.find('').map((p) => p.id))).toEqual(new Set(rows.map((r) => r.id)))
  for (const row of rows) {
    expect(
      index.find(row.label).some((r) => r.id === row.id),
      row.label,
    ).toBe(true)
    expect(pickPlace(row.id, atlas, journey).pin?.id).toBe(row.id)
  }
})
