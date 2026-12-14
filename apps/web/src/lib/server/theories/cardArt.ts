import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { dataRoot } from '../data-files'

// Use the same artwork as DEFAULT_IMAGE. Adapter-node copies static assets into client.
let artwork: Promise<string> | undefined
export function cardArt() {
  const root = import.meta.env.PROD
    ? (import.meta.env.THEORY_OUTPUT ?? 'build') + '/client'
    : 'static'
  artwork ??= readFile(resolve(dataRoot(), '../apps/web', root, 'og-default.png'), 'base64').catch(
    (error) => {
      artwork = undefined
      throw error
    },
  )
  return artwork
}
