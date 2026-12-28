import { it, expect } from 'vitest'
import { edition } from '../../validation/edition'
import { beforeVoyage } from './ship'
const all = edition(null).journey.trails
const prior = (key: string) => beforeVoyage(all.find((t) => t.key === key)!)!
it('indexes only personal observations in the manga', () => {
  expect(all.filter(beforeVoyage)).toHaveLength(26)
  expect(prior('troupe')).toBeUndefined()
  expect(prior('last-mission-kurapika')).toBeUndefined()
  expect(prior('beyond').last).toBeUndefined()
  expect(prior('kurapika').last?.id).not.toBe('he-104')
  expect(prior('chrollo').last?.id).toBe('he-045')
  expect(prior('morena').memories.map((s) => s.id)).toEqual(['he-008'])
  expect(prior('morena').last).toBeUndefined()
})
it('keeps the Zazan detachment separate', () => {
  for (const key of ['phinks', 'feitan', 'bonolenov', 'shizuku', 'kalluto'])
    expect(prior(key).last?.id).toBe('he-162')
  for (const key of ['franklin', 'nobunaga']) expect(prior(key).last?.id).toBe('he-047')
})
it.each([
  ['melody', 366],
  ['phinks', 371],
  ['hanzo', 372],
  ['shizuku', 377],
  ['cheadle', 380],
  ['morena', 407],
] as const)('gates the supplement for %s at %i', (key, ch) => {
  const find = (limit: number) => edition(limit).journey.trails.find((t) => t.key === key)
  expect(find(ch - 1)).toBeUndefined()
  expect(beforeVoyage(find(ch)!)?.first).toBeDefined()
})
it('keeps a later disclosure out of an earlier edition', () => {
  const early = edition(407).journey.trails.find((t) => t.key === 'morena')!
  expect(beforeVoyage(early)?.memories).toEqual([])
})
