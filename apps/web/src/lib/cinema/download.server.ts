import { error } from '@sveltejs/kit'
import { readableFilms } from '$lib/cinema/catalog'
import { subtitleFiles } from '$lib/cinema/transcript.server'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import type { Cookies } from '@sveltejs/kit'
import type { Locale } from '$lib/i18n/config'

export async function subtitleResponse(cookies: Cookies, lang: Locale) {
  if (!readableFilms(await cinemaLimit(cookies)).some(({ slug }) => slug === 'morenas-game')) {
    error(404, 'Subtitles not found')
  }

  return new Response(subtitleFiles[lang], {
    headers: {
      'content-type': 'text/vtt; charset=utf-8',
      'cache-control': 'private, no-store',
      'content-language': lang,
      'x-robots-tag': 'noindex',
    },
  })
}
