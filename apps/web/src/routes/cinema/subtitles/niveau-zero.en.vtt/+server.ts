import { error } from '@sveltejs/kit'
import { readableFilms } from '$lib/cinema/catalog'
import { subtitles } from '$lib/cinema/transcript.server'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = async ({ cookies }) => {
  if (!readableFilms(await cinemaLimit(cookies)).some(({ slug }) => slug === 'morenas-game')) {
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
