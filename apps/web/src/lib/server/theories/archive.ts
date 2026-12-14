import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { dataRoot } from '../data-files'
import { buildHistory, type Archive } from './history'

async function readArchive(): Promise<Archive> {
  if (!import.meta.env.PROD) return buildHistory()
  const file = resolve(
    dataRoot(),
    '../apps/web',
    import.meta.env.THEORY_OUTPUT ?? 'build',
    'theory-history.json',
  )
  return JSON.parse(await readFile(file, 'utf8'))
}

let pending: Promise<Archive> | undefined
export function theoryArchive() {
  pending ??= readArchive().catch((error) => {
    pending = undefined
    throw error
  })
  return pending
}
