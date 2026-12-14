import { createHash, randomBytes } from 'node:crypto'
import type { Cookies } from '@sveltejs/kit'
import { theoryLimit } from '../theories/readingLimit'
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
  const { chapter, latest } = await theoryLimit(url, cookies)
  return {
    chapter,
    suffix: chapter === latest ? '' : '?chapter=' + chapter,
    profiles: profilesAt(chapter, await theoryArchive()),
  }
}

export const privateHeaders = { 'cache-control': 'private, no-store', vary: 'Cookie' }
