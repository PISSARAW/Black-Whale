import { error, json } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'
import { converse } from './reader.server'
import type { Context } from '../dialogue'

function context(value: unknown): Context {
  if (!value || typeof value !== 'object') return {}
  const { subject, chapter, kind } = value as Context
  return {
    subject: typeof subject === 'string' ? subject.slice(0, 85) : undefined,
    kind: typeof kind === 'string' ? kind.slice(0, 20) : undefined,
    chapter:
      typeof chapter === 'number' && Number.isSafeInteger(chapter) && chapter >= 0
        ? chapter
        : undefined,
  }
}
export const POST: RequestHandler = async ({ url, request, cookies, getClientAddress }) => {
  const address = getClientAddress()
  if (!rateLimit('site:bartender:' + address, 50, 60000).allowed) error(429)
  if (!request.headers.get('content-type')?.includes('application/json')) error(415)
  const input = await request.json().catch(() => null)
  if (typeof input?.message !== 'string' || input.message.length > 160 || !input.message.trim())
    error(400)
  const { locale } = parsePathname(url.pathname)
  const reply = await converse({
    message: input.message.trim(),
    previous: context(input.context),
    locale,
    limit: readSpoilerLimit(cookies),
    allowInference: () => rateLimit('site:search:' + address, 20, 60000).allowed,
  })
  return json(reply, { headers: { 'cache-control': 'private, no-store', vary: 'Cookie' } })
}
