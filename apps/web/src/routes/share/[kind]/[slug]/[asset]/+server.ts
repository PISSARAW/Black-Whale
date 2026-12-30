import { translationFor } from '$lib/server/theories/translations'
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
  if (kind !== 'theory' && kind !== 'creator') error(404)
  if (!['badge.svg', 'card.png', 'card.svg'].includes(asset)) error(404)
  const { locale } = parsePathname(url.pathname)
  const { chapter, profiles } = await directory(url, cookies)
  const card = findCard(profiles, { kind, slug }, locale)
  if (!card) error(404)
  const lang = cardLanguage(kind, url)
  if (lang) localizeCard(card, lang)
  const badge = asset === 'badge.svg'
  const language = lang ?? locale
  const svg = badge ? badgeSvg(card, chapter) : cardSvg(card, chapter, await cardArt())
  const png = asset === 'card.png'
  const body = png ? await cardPng(svg) : svg
  return new Response(responseBody(body), {
    headers: {
      ...privateHeaders,
      'content-type': png ? 'image/png' : 'image/svg+xml; charset=utf-8',
      'content-language': language,
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; img-src data:; sandbox",
    },
  })
}

function cardLanguage(kind: string, url: URL) {
  const lang = url.searchParams.get('lang')
  if (kind === 'theory' && lang && Object.hasOwn(cardText, lang))
    return lang as keyof typeof cardText
}

function responseBody(body: string | Uint8Array) {
  return typeof body === 'string' ? body : new Uint8Array(body)
}

const cardText = {
  'zh-Hant': { label: '讀者推論', footer: '閱讀推論' },
  ko: { label: '팬 가설', footer: '가설 읽기' },
  de: { label: 'FANTHEORIE', footer: 'Theorie lesen' },
  it: { label: 'TEORIA DEI FAN', footer: 'Leggi la teoria' },
  id: { label: 'TEORI PENGGEMAR', footer: 'Baca teori' },
  ar: { label: 'نظرية من القرّاء', footer: 'اقرأ النظرية' },
  ja: { label: 'ファン考察', footer: '考察を読む' },
  ru: { label: 'ТЕОРИЯ ФАНАТОВ', footer: 'Читать теорию' },
  'pt-BR': { label: 'TEORIA DE FÃS', footer: 'Conheça a teoria' },
  es: { label: 'TEORÍA DE FANS', footer: 'Descubre la teoría' },
}

function localizeCard(card: NonNullable<ReturnType<typeof findCard>>, lang: keyof typeof cardText) {
  Object.assign(card, cardText[lang], {
    edition: lang === 'zh-Hant' ? 'zh' : lang === 'pt-BR' ? 'pt-br' : lang,
  })
  card.title = translationFor(lang)!(card.title)
}
