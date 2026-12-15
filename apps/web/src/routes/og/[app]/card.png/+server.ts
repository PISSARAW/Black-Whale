import type { RequestHandler } from './$types'
import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { appCover } from '$lib/server/appCards'
import { coverSvg } from '$lib/server/appCardSvg'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import { cardPng } from '$lib/server/theories/cardPng'
import { DEFAULT_IMAGE } from '$lib/seo/config'

export const GET: RequestHandler = async ({ url, params, cookies }) => {
  const { locale } = parsePathname(url.pathname)
  const limit = await cinemaLimit(cookies)
  const cover = appCover(params.app, { url, locale, limit })
  if (!cover) error(404)
  try {
    const png = await cardPng(
      await coverSvg(
        limit === undefined || params.app === 'cinema' ? cover : { ...cover, poster: undefined },
      ),
    )
    return new Response(new Uint8Array(png), {
      headers: {
        'content-type': 'image/png',
        'content-language': locale,
        'cache-control': limit === undefined ? 'public, max-age=3600' : 'private, no-store',
        vary: 'Cookie',
      },
    })
  } catch {
    return new Response(null, {
      status: 302,
      headers: { location: DEFAULT_IMAGE, 'cache-control': 'no-store' },
    })
  }
}
