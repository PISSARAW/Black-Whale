import { cardArt } from '$lib/server/theories/cardArt'
import { error, type RequestHandler } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { directory, privateHeaders } from '$lib/server/community/reader'
import { cardPng } from '$lib/server/theories/cardPng'
import { badgeSvg, cardSvg, creatorCard, theoryCard } from '$lib/server/theories/shareCards'

export const GET: RequestHandler = async ({ url, params, cookies }) => {
  const { kind, slug, asset } = params
  if ((kind !== 'theory' && kind !== 'creator') || (asset !== 'badge.svg' && asset !== 'card.png'))
    error(404)
  const { locale } = parsePathname(url.pathname)
  const { chapter, profiles } = await directory(url, cookies)
  const profile = kind === 'creator' ? profiles.find((p) => p.slug === slug) : undefined
  const item =
    kind === 'theory'
      ? profiles.flatMap((p) => p.items).find((i) => i.path === '/theories/' + slug)
      : undefined
  const card = profile ? creatorCard(profile, locale) : item ? theoryCard(item, locale) : null
  if (!card) error(404)
  const badge = asset === 'badge.svg'
  const body = badge
    ? badgeSvg(card, chapter)
    : await cardPng(cardSvg(card, chapter, await cardArt()))
  return new Response(typeof body === 'string' ? body : new Uint8Array(body), {
    headers: {
      ...privateHeaders,
      'content-type': badge ? 'image/svg+xml; charset=utf-8' : 'image/png',
      'content-language': locale,
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
    },
  })
}
