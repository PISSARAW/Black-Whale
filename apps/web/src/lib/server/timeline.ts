import { AsyncLocalStorage } from 'node:async_hooks'
import { prisma } from '$lib/server/db'
import { createSnapshotStore, TimelineEngine, type WorldSnapshot } from '@black-whale/canon-engine'

const publication = new AsyncLocalStorage<number>()
const snapshots = createSnapshotStore<WorldSnapshot>()

export function withTimelineGeneration<T>(generation: number, load: () => T): T {
  return publication.run(generation, load)
}

function generationKey(key: string) {
  return `${publication.getStore() ?? 'local'}:${key}`
}

// A loader that started before a publication can only warm its old generation.
// The shared LRU still limits the total number of resident snapshots.
export const timeline = new TimelineEngine(prisma, {
  ...snapshots,
  get size() {
    return snapshots.size
  },
  get: (key) => snapshots.get(generationKey(key)),
  set: (key, snapshot) => snapshots.set(generationKey(key), snapshot),
})
