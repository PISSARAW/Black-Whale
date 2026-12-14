import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { DuoGame } from './duoGame'

const writes = new Map<string, Promise<unknown>>()

function storagePath() {
  return (
    process.env.GREED_ISLAND_DUO_DATA || join(homedir(), '.local', 'share', 'greed-island', 'duo')
  )
}

export async function withDuoRoom<T>(
  code: string,
  work: (game: DuoGame | undefined, save: (game: DuoGame) => Promise<void>) => T | Promise<T>,
): Promise<T> {
  const prior = writes.get(code)
  const task = (prior ?? Promise.resolve())
    .catch(() => undefined)
    .then(async () => {
      const directory = storagePath()
      const file = join(directory, code + '.json')
      let game: DuoGame | undefined
      try {
        game = JSON.parse(await readFile(file, 'utf8')) as DuoGame
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      }
      return work(game, async (updated) => {
        await mkdir(directory, { recursive: true, mode: 0o700 })
        const temporary = join(directory, code + '-' + randomUUID() + '.tmp')
        try {
          await writeFile(temporary, JSON.stringify(updated), { mode: 0o600 })
          await rename(temporary, file)
        } finally {
          await rm(temporary, { force: true })
        }
      })
    })
  writes.set(code, task)
  try {
    return await task
  } finally {
    if (writes.get(code) === task) writes.delete(code)
  }
}
