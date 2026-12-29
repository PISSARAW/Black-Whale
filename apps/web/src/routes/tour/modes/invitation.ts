import { parsePathname } from '$lib/i18n/config'

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i

function localLink(url: URL, origin: string) {
  return url.origin === origin && !url.username && !url.password && !url.search
}

// Accept only the two private lobby URL shapes emitted by the game servers.
// Leave Clash's join key in the fragment so it never travels in an HTTP URL.
export function invitationPath(input: string, origin: string) {
  try {
    const url = new URL(input.trim(), origin)
    if (!localLink(url, origin)) return null
    const { path } = parsePathname(url.pathname)
    const match = /^\/(arena|fighting)\/pvp\/([^/]+)$/.exec(path)
    if (!match || !uuid.test(match[2])) return null
    if (match[1] === 'arena') return url.hash ? null : path
    return uuid.test(url.hash.slice(1)) ? path + url.hash : null
  } catch {
    return null
  }
}
