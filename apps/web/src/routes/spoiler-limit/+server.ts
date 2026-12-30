import { redirect, type RequestHandler } from '@sveltejs/kit'
import { readChapterBounds } from '$lib/server/effectiveLimit'
import {
  beginSpoilerChange,
  parseSpoilerChapter,
  readSpoilerLimit,
  saveSpoilerChoice,
} from '$lib/server/spoiler'

/**
 * The only writer of the reader's spoiler cap. It is an endpoint rather than a
 * page action so the control can live in the root layout — a layout cannot host
 * a form action — and a plain form POST still works with JavaScript disabled.
 */
export const POST: RequestHandler = async ({ request, cookies }) => {
  const revision = beginSpoilerChange()
  const form = await request.formData()
  const raw = form.get('chapter')
  const parsed = typeof raw === 'string' ? parseSpoilerChapter(raw.trim()) : undefined

  // A blank profile sync means full access. A blank manual edit must keep the existing cap.
  const intent = form.get('intent')
  if (intent === 'clear' || (intent === null && raw === '')) {
    saveSpoilerChoice(cookies, revision, undefined)
  } else if (parsed !== undefined && (intent === 'apply' || intent === null)) {
    // An excessive number would silently grant full access. A pre-archive
    // chapter, including zero, is a legitimate restrictive profile choice.
    const bounds = await readChapterBounds()
    if (bounds && parsed <= bounds.last) saveSpoilerChoice(cookies, revision, parsed)
  }
  // Anything else is junk from a hand-made request: leave the current cap alone
  // rather than widening it, and send the reader back where they were.

  redirect(303, returnPath(sameOriginPath(form.get('redirectTo')), readSpoilerLimit(cookies)))
}

function returnPath(path: string, limit?: number) {
  // A newly hidden chapter still returns 404 on direct visits, so leave it via its index.
  const detail = path.match(/^(\/(?:fr\/)?chapters)\/(\d+)\/?(?:[?#].*)?$/)
  return detail && Number(detail[2]) > (limit ?? Infinity) ? detail[1] : path
}

/**
 * The form carries the page to return to, so any route can host the control. It
 * is attacker-controllable input, so only a path on this site is honoured —
 * `//evil.example` included, which a browser reads as another origin.
 */
function sameOriginPath(value: FormDataEntryValue | null): string {
  const path = typeof value === 'string' ? value : ''
  return path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/\\') ? path : '/'
}
