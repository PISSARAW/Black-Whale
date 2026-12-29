import { parsePathname } from '$lib/i18n/config'
import { TOUR_MODE_PATHS } from '$lib/tour/modePaths'

export const gamePaths = { ...TOUR_MODE_PATHS, island: '/greed-island' } as const
export type GameId = keyof typeof gamePaths
export type Library = { favorites: GameId[]; recent: GameId[] }
export const libraryKey = 'black-whale:games:v1'

export function emptyLibrary(): Library {
  return { favorites: [], recent: [] }
}

function games(input: unknown): GameId[] {
  if (!Array.isArray(input)) return []
  return [
    ...new Set(
      input.filter((id): id is GameId => typeof id === 'string' && Object.hasOwn(gamePaths, id)),
    ),
  ]
}

export function parseLibrary(raw: string | null): Library {
  try {
    const data = JSON.parse(raw ?? 'null')
    return { favorites: games(data?.favorites), recent: games(data?.recent) }
  } catch {
    return emptyLibrary()
  }
}

// Only keep catalogue IDs. In particular, never persist a private invitation or a match URL.
export function gameAt(url: URL): GameId | undefined {
  const path = parsePathname(url.pathname).path.replace(/\/$/, '')
  if (path === '/tour') return url.searchParams.get('world') === 'free' ? 'free' : undefined
  if (/^\/fighting\/(battle|characters|pvp|teams|tournament|island-duel)(\/|$)/.test(path))
    return 'clash'
  if (/^\/arena\/pvp(\/|$)/.test(path)) return 'arena'
  if (path.startsWith('/investigation/')) return 'investigation'
  return (Object.keys(gamePaths) as GameId[]).find((key) => gamePaths[key] === path)
}

// A browser can allow reads while denying writes. Keep changes in this tab in that case.
let temporary: Library | undefined

export function readLibrary(): Library {
  try {
    return temporary ?? parseLibrary(localStorage.getItem(libraryKey))
  } catch {
    return emptyLibrary()
  }
}

export function saveLibrary(library: Library) {
  try {
    localStorage.setItem(libraryKey, JSON.stringify(library))
    temporary = undefined
    return true
  } catch {
    temporary = library
    return false
  }
}

export function rememberGame(url: URL) {
  const id = gameAt(url)
  if (!id) return
  const library = readLibrary()
  if (library.recent[0] === id) return
  saveLibrary({ ...library, recent: [id, ...library.recent.filter((key) => key !== id)] })
}
