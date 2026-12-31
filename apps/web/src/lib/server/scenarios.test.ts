import { expect, it, vi } from 'vitest'
import { scenarios } from './scenarios'
import { load } from '../../routes/scenarios/+page.server'
import * as files from './data-files'
import { log } from '@black-whale/archive/server/log'
import { load as layout } from '../../routes/+layout.server'
import * as bounds from './effectiveLimit'

const run = (chapter: number, query = '') => scenarios(chapter, 'fr', new URLSearchParams(query))

it('keeps projected positions separate from the reference and the evidence', async () => {
  const input = 'source=prince-benjamin&steps=2'
  const result = await run(370, input)
  expect(result.rows.find((a) => a.id === 'prince-tserriednich')).toMatchObject({
    baseline: [0, -50, -75],
    values: [0, -75, -94],
    delta: -19,
  })
  const removed = await run(370, input + '&omit=benjamin-tserriednich-rivalry')
  expect(removed.ties).toEqual(result.ties)
  expect(removed.rows.find((a) => a.id === 'prince-tserriednich')).toMatchObject({
    baseline: [0, -50, -75],
    values: [0, 0, 0],
    delta: 75,
  })
  expect(await run(370, input)).toEqual(result)
})
it('propagates through intermediate actors one step at a time', async () => {
  const output = await run(384, 'source=mafia-xiyu&steps=90&stance=against')
  expect(output.model.steps).toBe(6)
  const row = output.rows.find((a) => a.id === 'phantom-troupe')
  expect(row?.values[1]).toBe(0)
  expect(row?.values[2]).toBeLessThan(0)
  expect(output.rows.flatMap((a) => a.values).every((v) => Math.abs(v) <= 100)).toBe(true)
})
it('keeps control directional and avoids projecting an unavailable actor', async () => {
  expect((await run(380, 'source=prince-fugetsu')).rows.map((a) => a.id)).toEqual([
    'prince-fugetsu',
  ])
  const forward = await run(380, 'source=justice-bureau&steps=2')
  expect(forward.rows.find((row) => row.id === 'justice-bureau')).toMatchObject({
    values: [100, 100, 100],
    baseline: [100, 100, 100],
  })
  expect(forward.rows.find((row) => row.id === 'prince-fugetsu')).toMatchObject({
    values: [0, 75, 94],
    baseline: [0, 50, 75],
  })
  expect((await run(347)).actors).toEqual([])
})
const request = () =>
  load({
    url: new URL(
      'https://example.test/fr/scenarios?chapter=411&source=mafia-char&omit=benjamin-luzurus-martial-law',
    ),
    cookies: { get: () => '370' },
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof load>[0])
it('caps shared URLs before returning any names, relations or scores', async () => {
  const page = await request()
  expect(page).toMatchObject({
    chapter: 370,
    panel: { model: { source: '', omitted: '' }, rows: [] },
  })
  expect(JSON.stringify(page)).not.toMatch(/mafia|luzurus|justice-bureau/i)
})
it('returns no scenario without a validated catalogue', async () => {
  const spy = vi.spyOn(bounds, 'readChapterBounds').mockResolvedValue(null)
  try {
    expect(await request()).toEqual({ panel: null })
  } finally {
    spy.mockRestore()
  }
})
it.each(
  [new Error('missing'), new SyntaxError('invalid JSON'), {}, [], [{}]].map((failure) => ({
    failure,
  })),
)('keeps scenarios available on character data failure %#', async ({ failure }) => {
  const read = files.readDataFile
  const spy = vi.spyOn(files, 'readDataFile').mockImplementation(async (path) => {
    if (path !== 'characters/characters.json') return read(path)
    if (failure instanceof Error) throw failure
    return failure
  })
  const report = vi.spyOn(log, 'error').mockImplementation(() => {})
  try {
    expect(await request()).toEqual({ panel: null })
    expect(report).toHaveBeenCalledWith(
      'Scenario character catalogue unavailable',
      expect.any(Object),
    )
    const root = await layout({
      url: new URL('https://example.test/fr/scenarios'),
      cookies: { get: () => '370' },
    } as unknown as Parameters<typeof layout>[0])
    expect(root).toMatchObject({ playable: { hatsus: [], fighters: [] } })
  } finally {
    spy.mockRestore()
    report.mockRestore()
  }
})
