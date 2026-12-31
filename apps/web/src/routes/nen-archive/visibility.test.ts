import { expect, it } from 'vitest'
import { load } from './+page.server'
import { catalogue, search, initialEntry, commandFor } from './catalogue'
async function entries(limit?: number) {
  const data = await load({
    cookies: { get: () => limit?.toString() },
    setHeaders: () => {},
  } as unknown as Parameters<typeof load>[0])
  if (!data || !data.entryIds) return catalogue
  return catalogue.filter((entry) => data.entryIds?.includes(entry.id))
}

it('gates the model, text search, commands and direct links at the same chapter', async () => {
  const options = { query: 'N-014', filter: 'all', sort: 'number', locale: 'fr' } as const
  const cat = catalogue.find((e) => e.id === 'cats-name')!
  for (const limit of [359, 372, 373, 420, undefined]) {
    const pool = await entries(limit)
    const unlocked = limit === undefined || limit >= 373
    expect(search(options, pool)).toEqual(unlocked ? [cat] : [])
    expect(initialEntry(cat.id, pool) === cat).toBe(unlocked)
    expect(commandFor(cat.name.en, pool) === cat).toBe(unlocked)
  }
  expect(await entries(0)).toEqual([])
  expect(await entries(420)).toHaveLength(36)
})
