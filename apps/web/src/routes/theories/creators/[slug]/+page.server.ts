import { parsePathname } from '$lib/i18n/config'
import { creatorMetadata } from '$lib/seo/creator'
import { restrictedView, viewHeaders } from '$lib/server/community/indexing'
import { artist, byWork } from '../../gallery/catalog'
import { creatorPairs } from '$lib/server/community/peers'
import { error, fail, type Actions, type ServerLoad } from '@sveltejs/kit'
import { directory, reader } from '$lib/server/community/reader'
import { claim, follow, profileState, vote } from '$lib/server/community/store'
import { rateLimit } from '$lib/server/rateLimit'

async function lookup(url: URL, cookies: Parameters<typeof reader>[0], slug?: string) {
  const { chapter, suffix, profiles } = await directory(url, cookies)
  const profile = profiles.find((p) => p.slug === slug)
  if (!profile) error(404, 'Profile unavailable')
  return { chapter, suffix, profile, profiles }
}

export const load = (async ({ url, params, cookies, setHeaders }) => {
  const { chapter, suffix, profile, profiles } = await lookup(url, cookies, params.slug)
  const noindex = restrictedView(url, suffix)
  setHeaders(viewHeaders(noindex))
  const state = await profileState(profile, reader(cookies)).catch(() => null)
  return {
    noindex,
    meta: creatorMetadata(profile, parsePathname(url.pathname).locale),
    chapter,
    suffix,
    profile,
    state,
    artists: profiles.map(artist).sort(byWork),
    pairs: creatorPairs(profile, chapter),
  }
}) satisfies ServerLoad

const operations = new Set([
  'yes',
  'no',
  'clear',
  'start',
  'submit',
  'cancel',
  'follow',
  'unfollow',
  'subscribe',
  'unsubscribe',
])

export const actions = {
  default: async ({ url, params, cookies, request, getClientAddress }) => {
    if (!rateLimit('theory-write:' + getClientAddress(), 30, 60000).allowed)
      return fail(429, { busy: true })
    const form = await request.formData()
    const op = String(form.get('op'))
    if (!operations.has(op)) error(400, 'Unknown operation')
    const { profile } = await lookup(url, cookies, params.slug)
    const visitor = reader(cookies, true)!
    if (op === 'subscribe' || op === 'unsubscribe') {
      await follow(visitor, 'creator/' + profile.slug, op === 'subscribe')
      return { ok: true }
    }
    const item = profile.items.find((row) => row.edition === form.get('edition'))
    if (!item) error(404, 'Theory unavailable')
    if (op === 'follow' || op === 'unfollow')
      await follow(visitor, 'theory/' + item.id, op === 'follow')
    else if (['yes', 'no', 'clear'].includes(op)) await vote(visitor, item.edition, op)
    else await claim(visitor, item, op)
    return { ok: true }
  },
} satisfies Actions
