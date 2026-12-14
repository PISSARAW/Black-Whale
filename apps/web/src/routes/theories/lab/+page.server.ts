import { ollamaConfig } from '$lib/server/ollama'
import { error, fail, type Actions, type ServerLoad, type Cookies } from '@sveltejs/kit'
import { readChapterBounds } from '$lib/server/effectiveLimit'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'
import { analyzeTheory } from '$lib/server/theories/lab'

async function horizon(cookies: Cookies) {
  const bounds = await readChapterBounds()
  if (!bounds) error(503, 'Catalogue unavailable')
  return Math.min(bounds.last, readSpoilerLimit(cookies) ?? bounds.last)
}

export const load = (async ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie', 'x-robots-tag': 'noindex' })
  const max = await horizon(cookies)
  const params = url.searchParams.getAll('chapter')
  const chapter = parseSpoilerChapter(params[0]) ?? (params.length ? NaN : max)
  if (!Number.isSafeInteger(chapter) || params.length > 1) error(400, 'Invalid chapter')
  return { chapter: Math.min(chapter, max), max, aiAvailable: Boolean(ollamaConfig()) }
}) satisfies ServerLoad

function assistance(form: FormData, address: string) {
  if (form.getAll('semantic').length !== 1 || form.get('semantic') !== 'yes') return
  if (!rateLimit('theory-ai:' + address, 5, 60000).allowed) return null
  return ollamaConfig()
}

export const actions = {
  default: async ({ cookies, request, getClientAddress }) => {
    if (!rateLimit('theory-lab:' + getClientAddress(), 30, 60000).allowed)
      return fail(429, { issue: 'busy' as const })
    const form = await request.formData()
    const text = form.get('theory')
    const raw = form.get('chapter')
    if (
      typeof text !== 'string' ||
      typeof raw !== 'string' ||
      form.getAll('theory').length !== 1 ||
      form.getAll('chapter').length !== 1
    )
      return fail(400, { issue: 'invalid' as const })
    const chapter = Math.min(parseSpoilerChapter(raw) ?? 0, await horizon(cookies))
    const result = await analyzeTheory(text, chapter, assistance(form, getClientAddress()))
    if (!result) return fail(400, { issue: 'invalid' as const })
    return { text, result }
  },
} satisfies Actions
