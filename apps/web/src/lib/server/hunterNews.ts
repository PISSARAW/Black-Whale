import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import type { Locale } from '$lib/i18n/config'
import type { Story } from '../../routes/discover/feed/feed'

const titles = {
  manuscript: ['Togashi shares a manuscript update', 'Togashi donne des nouvelles du manuscrit'],
  publication: ['Togashi comments on publication', 'Togashi évoque la publication du manga'],
  illustration: ['Togashi shares an illustration', 'Togashi partage une illustration'],
}
type Entry = { id: string; created: string; published: string; kind: keyof typeof titles }
type Brief = Story & { source: string }
const empty = { notice: '', active: false, contact: '', items: [] as Brief[] }
function approved(p: Entry, now: number) {
  if (typeof p?.id !== 'string' || !/^[1-9]\d{0,19}$/.test(p.id)) return false
  if (typeof p.kind !== 'string' || !Object.hasOwn(titles, p.kind)) return false
  const created = Date.parse(p.created),
    published = Date.parse(p.published)
  return created > now - 7 * 86400000 && created <= published && published <= now
}
function brief(p: Entry, locale: Locale): Brief {
  const fr = locale === 'fr'
  const id = createHash('sha256')
    .update('hunter-news/' + p.id)
    .digest('hex')
    .slice(0, 20)
  return {
    kind: 'news',
    id,
    path: '/news#n-' + id,
    author: 'Yoshihiro Togashi',
    chapter: null,
    date: new Date(p.published).toISOString(),
    title: titles[p.kind][fr ? 1 : 0],
    text: fr
      ? 'Hunter × Hunter · Brève vérifiée par la rédaction. Voir la publication originale sur X.'
      : 'Hunter × Hunter · Reviewed by the editors. See the original post on X.',
    source: 'https://x.com/Un4v5s8bgsVk9Xp/status/' + p.id,
  }
}
export function bulletin(raw: string, locale: Locale, now: number) {
  const state = JSON.parse(raw)
  if (!Number.isFinite(state?.expires) || state.expires <= now || state.expires > now + 7200000)
    return empty
  if (!Array.isArray(state.items) || !/^([\w.+-]+)@[\w.-]+\.[a-z]{2,}$/i.test(state.contact))
    return empty
  if (typeof state.notice !== 'string' || !state.notice.startsWith('https://')) return empty
  const items: Brief[] = state.items
    .filter((p: Entry) => approved(p, now))
    .map((p: Entry) => brief(p, locale))
  items.sort((a, b) => Date.parse(b.date!) - Date.parse(a.date!))
  return { notice: String(state.notice), active: true, contact: String(state.contact), items }
}
export async function hunterNews(locale: Locale) {
  try {
    const path = '/var/lib/black-whale/state/hunter-news/state.json'
    return bulletin(await readFile(path, 'utf8'), locale, Date.now())
  } catch {
    return empty
  }
}
