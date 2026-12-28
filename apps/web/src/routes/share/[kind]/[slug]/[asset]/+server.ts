import { spanish } from '$lib/server/theories/spanish'
import { cardArt } from '$lib/server/theories/cardArt'
import { error } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { parsePathname } from '$lib/i18n/config'
import { directory, privateHeaders } from '$lib/server/community/reader'
import { cardPng } from '$lib/server/theories/cardPng'
import { badgeSvg, cardSvg, creatorCard, theoryCard } from '$lib/server/theories/shareCards'

function findCard(
  profiles: Awaited<ReturnType<typeof directory>>['profiles'],
  { kind, slug }: { kind: 'creator' | 'theory'; slug: string },
  locale: ReturnType<typeof parsePathname>['locale'],
) {
  const profile = kind === 'creator' ? profiles.find((p) => p.slug === slug) : undefined
  const item =
    kind === 'theory'
      ? profiles.flatMap((p) => p.items).find((i) => i.path === '/theories/' + slug)
      : undefined
  return profile ? creatorCard(profile, locale) : item ? theoryCard(item, locale) : null
}

export const GET: RequestHandler = async ({ url, params, cookies }) => {
  const { kind, slug, asset } = params
  if ((kind !== 'theory' && kind !== 'creator') || (asset !== 'badge.svg' && asset !== 'card.png'))
    error(404)
  const { locale } = parsePathname(url.pathname)
  const { chapter, profiles } = await directory(url, cookies)
  const card = findCard(profiles, { kind, slug }, locale)
  if (!card) error(404)
  const es = isSpanishCard(kind, url)
  if (es) {
    Object.assign(card, { chapterLabel: 'Cap.' })
    card.title = spanish(card.title)
    card.label = 'TEORÍA DE FANS'
    card.footer = 'Descubre la teoría'
  }
  const badge = asset === 'badge.svg'
  const language = es ? 'es' : locale
  const body = badge
    ? badgeSvg(card, chapter)
    : await cardPng(cardSvg(card, chapter, await cardArt()))
  return new Response(responseBody(body), {
    headers: {
      ...privateHeaders,
      'content-type': badge ? 'image/svg+xml; charset=utf-8' : 'image/png',
      'content-language': language,
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
    },
  })
}

function isSpanishCard(kind: string, url: URL) {
  return kind === 'theory' && url.searchParams.get('lang') === 'es'
}

function responseBody(body: string | Uint8Array) {
  return typeof body === 'string' ? body : new Uint8Array(body)
}
