import { expect, it } from 'vitest'
import { theoryEntries } from '@black-whale/archive/theories/entries'
import type { Theory } from '@black-whale/archive/theories/definitions'
import { theories } from './catalog'

function sourceIdentities(entries: Theory[]) {
  return entries.flatMap((entry) =>
    entry.versions.flatMap((version) =>
      version.sources.map(({ platform, url }) => [platform, url]),
    ),
  )
}

it('keeps the discovery inbox and the enriched catalogue on the same sources', () => {
  expect(sourceIdentities(theories)).toEqual(sourceIdentities(theoryEntries))
})
