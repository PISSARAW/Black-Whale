import { expect, it } from 'vitest'
import { readDataFile } from './data-files'
import { textKey } from '$lib/i18n/publicTextPatterns'
import translations from './public-content.json'

type RecordText = { id: string; description?: string; title?: string; summary?: string }

it('provides French copy for every chapter summary, ability, event title and event summary', async () => {
  const french: Record<string, string> = translations.fr
  const missing: string[] = []
  for (const collection of ['chapters', 'abilities', 'events']) {
    const records = await readDataFile<RecordText[]>(collection + '/' + collection + '.json')
    for (const record of records) {
      const fields = collection === 'events' ? [record.title, record.summary] : [record.description]
      for (const field of fields) {
        if (!field || !french[textKey(field)]?.trim()) missing.push(record.id)
      }
    }
  }
  expect(missing).toEqual([])
})
