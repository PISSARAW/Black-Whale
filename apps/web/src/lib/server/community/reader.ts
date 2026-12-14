import { createHash, randomBytes } from 'node:crypto'
import { error, type Cookies } from '@sveltejs/kit'
import { readChapterBounds } from '../effectiveLimit'
import { parseSpoilerChapter, readSpoilerLimit } from '../spoiler'
import { theoryArchive } from '../theories/archive'
import { profilesAt } from './profiles'

const cookie = 'theoryVisitor'
const digest = (token: string) => createHash('sha256').update(token).digest('hex')

export function reader(cookies: Cookies, create = false) {
  const raw = cookies.get(cookie)
  if (raw && /^[a-f0-9]{64}$/.test(raw)) return digest(raw)
  if (!create) return null
  const token = randomBytes(32).toString('hex')
  cookies.set(cookie, token, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 31536000 })
  return digest(token)
}

export async function directory(url: URL, cookies: Cookies) {
  const bounds = await readChapterBounds()
  if (!bounds) error(503, 'Catalogue unavailable')
  const max = Math.min(readSpoilerLimit(cookies) ?? bounds.last, bounds.last)
  const requested = parseSpoilerChapter(url.searchParams.get('chapter'))
  if (url.searchParams.has('chapter') && !requested) error(400, 'Invalid chapter')
  const chapter = Math.min(max, requested ?? max)
  return { chapter, profiles: profilesAt(chapter, await theoryArchive()) }
}

export const privateHeaders = { 'cache-control': 'private, no-store', vary: 'Cookie' }
