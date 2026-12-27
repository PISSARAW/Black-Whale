import { json } from '@sveltejs/kit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { edition } from '$lib/earth/history/edition'
import { lookup } from '$lib/earth/bridge/index.server'
import { gallery } from '$lib/earth/views/library.server'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = ({ cookies, url }) => {
  const cap = edition(readSpoilerLimit(cookies) ?? null, url.searchParams.get('chapter'))
  const id = url.searchParams.get('place') ?? ''
  const entry = gallery(id, cap)
  return json(entry && lookup(cap, false).has(id) ? entry : null, {
    headers: { 'cache-control': 'private, no-store' },
  })
}
