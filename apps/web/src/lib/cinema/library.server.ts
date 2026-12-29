import { readableFilms } from './catalog'
import type { Change, Library } from './library'
import { validName } from './library'

export function permissions(limit?: number) {
  const films = readableFilms(limit)
  const videos = new Set(films.flatMap(({ slug }) => [slug, slug + '/trailer']))
  const characters = new Set(films.flatMap(({ cast }) => cast.map((c) => c.id)))
  return { videos, characters }
}

type Access = ReturnType<typeof permissions>
type Input = Record<string, unknown>

function validList(input: Input, videos: Set<string>) {
  if (input.type !== 'list' || !validName(input.name)) return false
  return input.key === undefined || videos.has(String(input.key))
}

function listOperation(input: Input, data: Library, videos: Set<string>) {
  if (typeof input.id !== 'string' || !/^[a-zA-Z0-9-]{1,48}$/.test(input.id)) return false
  const exists = data.lists.some((list) => list.id === input.id)
  if (input.type === 'delete') return exists
  if (input.type === 'member')
    return exists && typeof input.on === 'boolean' && videos.has(String(input.key))
  return validList(input, videos) && (exists || data.lists.length < 50)
}

function validResume(input: Input) {
  return (
    typeof input.at === 'number' &&
    Number.isSafeInteger(input.at) &&
    input.at >= 0 &&
    input.at <= 86400 &&
    typeof input.source === 'string' &&
    /^[\w-]{1,80}$/.test(input.source)
  )
}

function isInput(change: unknown): change is Input {
  if (!change || typeof change !== 'object') return false
  const key = (change as Input).key
  return key === undefined || typeof key === 'string'
}

export function validChange(change: unknown, data: Library, access: Access): change is Change {
  if (!isInput(change)) return false
  const input = change
  const key = String(input.key)
  if (input.type === 'character') return access.characters.has(key) && typeof input.on === 'boolean'
  if (input.type === 'favorite') return access.videos.has(key) && typeof input.on === 'boolean'
  if (input.type === 'progress') return access.videos.has(key) && validResume(input)
  return listOperation(input, data, access.videos)
}

export function visibleLibrary(data: Library, access: Access): Library {
  const allowed = (key: string) => access.videos.has(key)
  return {
    favorites: data.favorites.filter(allowed),
    characters: data.characters.filter((id) => access.characters.has(id)),
    lists: data.lists.map((list) => ({ ...list, videos: list.videos.filter(allowed) })),
    progress: Object.fromEntries(Object.entries(data.progress).filter(([key]) => allowed(key))),
  }
}
