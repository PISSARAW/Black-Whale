export type Playlist = { id: string; name: string; videos: string[] }
export type Progress = { at: number; source: string; updated: number }
export type Library = {
  favorites: string[]
  characters: string[]
  lists: Playlist[]
  progress: Record<string, Progress>
}
export type Change =
  | { type: 'favorite' | 'character'; key: string; on: boolean }
  | { type: 'progress'; key: string; at: number; source: string }
  | { type: 'list'; id: string; name: string; key?: string }
  | { type: 'delete'; id: string }
  | { type: 'member'; id: string; key: string; on: boolean }

export function emptyLibrary(): Library {
  return { favorites: [], characters: [], lists: [], progress: {} }
}

export function readLibrary(value: unknown): Library {
  const data = value as Library | null
  if (
    !data ||
    !Array.isArray(data.lists) ||
    !Array.isArray(data.favorites) ||
    !Array.isArray(data.characters) ||
    !data.progress
  )
    return emptyLibrary()
  return data
}

function toggle(items: string[], key: string, on: boolean) {
  if (on) return [...new Set([...items, key])]
  return items.filter((item) => item !== key)
}

function saveList(lists: Playlist[], change: Extract<Change, { type: 'list' }>) {
  const { id, key } = change
  const name = change.name.trim()
  if (lists.some((list) => list.id === id))
    return lists.map((list) => (list.id === id ? { ...list, name } : list))
  return [...lists, { id, name, videos: key ? [key] : [] }]
}

export function updateLibrary(data: Library, change: Change): Library {
  switch (change.type) {
    case 'favorite':
      return { ...data, favorites: toggle(data.favorites, change.key, change.on) }
    case 'character':
      return { ...data, characters: toggle(data.characters, change.key, change.on) }
    case 'list':
      return { ...data, lists: saveList(data.lists, change) }
    case 'delete':
      return { ...data, lists: data.lists.filter((list) => list.id !== change.id) }
    case 'member':
      return {
        ...data,
        lists: data.lists.map((list) =>
          list.id === change.id
            ? { ...list, videos: toggle(list.videos, change.key, change.on) }
            : list,
        ),
      }
    case 'progress': {
      const progress = { ...data.progress }
      const { at, key, source } = change
      if (at > 0) progress[key] = { at, source, updated: Date.now() }
      else delete progress[key]
      return { ...data, progress }
    }
  }
}

export function validName(name: unknown): name is string {
  return typeof name === 'string' && !!name.trim() && name.length <= 60 && !/\p{C}/u.test(name)
}

export function resumeAt(progress: Progress | undefined, source: string, seconds: number) {
  if (
    !progress ||
    progress.source !== source ||
    progress.at >= seconds ||
    !Number.isSafeInteger(progress.at) ||
    progress.at < 1
  )
    return 0
  return progress.at
}
