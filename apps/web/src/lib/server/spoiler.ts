import type { Cookies } from '@sveltejs/kit'

export const SPOILER_COOKIE = 'userSpoilerLimit'
/** Older sessions carry the previous cookie name; honour it until they rotate. */
const LEGACY_SPOILER_COOKIE = 'spoiler_limit'

export function parseSpoilerChapter(raw: string | null | undefined): number | undefined {
  if (!raw || !/^\d+$/.test(raw)) return undefined
  const chapter = Number(raw)
  return Number.isSafeInteger(chapter) ? chapter : undefined
}

const PREFIX = SPOILER_COOKIE + '_'
const CLEAR = 'clear'
let lastRevision = 0

// Assign the order synchronously on entry to POST, before parsing either body.
// Only the clock is shared. No reader identifiers or preferences live in memory.
export function beginSpoilerChange() {
  const micros = Math.floor((performance.timeOrigin + performance.now()) * 1000)
  lastRevision = Math.max(lastRevision + 1, micros)
  return lastRevision
}

function choices(cookies: Cookies) {
  return (cookies.getAll?.() ?? []).filter(
    ({ name }) => name.startsWith(PREFIX) && /^\d{16}$/.test(name.slice(PREFIX.length)),
  )
}

/** Different cookie names prevent a delayed Set-Cookie overwriting a newer choice. */
export function readSpoilerLimit(cookies: Cookies): number | undefined {
  let latest = ''
  let limit: number | undefined
  for (const { name, value } of choices(cookies)) {
    if (name <= latest) continue
    const chapter = parseSpoilerChapter(value)
    if (chapter === undefined && value !== CLEAR) continue
    latest = name
    limit = chapter
  }
  if (latest) return limit
  return (
    parseSpoilerChapter(cookies.get(SPOILER_COOKIE)) ??
    parseSpoilerChapter(cookies.get(LEGACY_SPOILER_COOKIE))
  )
}

/** The same cap shaped as a spoiler-engine profile, or undefined when unset. */
export function readSpoilerProfile(cookies: Cookies): { maxChapter: number } | undefined {
  const maxChapter = readSpoilerLimit(cookies)
  return maxChapter === undefined ? undefined : { maxChapter }
}

// A clear needs its own revision too. Only retire versions this request actually saw.
// Concurrent POSTs cannot delete each other's cookies. The next edit compacts the jar.
export function saveSpoilerChoice(cookies: Cookies, revision: number, chapter: number | undefined) {
  const name = PREFIX + revision
  for (const previous of choices(cookies)) {
    if (previous.name < name) cookies.delete(previous.name, { path: '/' })
  }
  for (const old of [SPOILER_COOKIE, LEGACY_SPOILER_COOKIE]) {
    if (cookies.get(old) !== undefined) cookies.delete(old, { path: '/' })
  }
  cookies.set(name, chapter === undefined ? CLEAR : String(chapter), {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    expires: new Date(Math.floor(revision / 1000) + 365 * 86400000),
  })
}
