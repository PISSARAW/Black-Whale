import { subtitles } from '$lib/cinema/transcript.server'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = () =>
  new Response(subtitles, {
    headers: {
      'content-type': 'text/vtt; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'x-robots-tag': 'noindex',
    },
  })
