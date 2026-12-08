import { error } from '@sveltejs/kit'
import { readableFilms } from '$lib/cinema/catalog'
import { subtitles } from '$lib/cinema/transcript.server'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = ({ cookies }) => {
  if (!readableFilms(readSpoilerLimit(cookies)).some(({ slug }) => slug === 'morenas-game')) {
    error(404, 'Subtitles not found')
  }

  return new Response(subtitles, {
    headers: {
      'content-type': 'text/vtt; charset=utf-8',
      'cache-control': 'private, no-store',
      'x-robots-tag': 'noindex',
    },
  })
}
