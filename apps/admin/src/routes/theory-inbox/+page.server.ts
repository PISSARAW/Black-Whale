import { error, fail, type Actions, type ServerLoad } from '@sveltejs/kit'
import { getPrisma } from '$lib/server/db'
import { providers } from '$lib/server/discovery/sources'

function authorize(locals: App.Locals) {
  if (!locals.authenticated) error(403, 'Forbidden')
}
const views = ['pending', 'selected', 'dismissed']
export const load = (async ({ locals, url }) => {
  authorize(locals)
  const db = await getPrisma()
  const view = url.searchParams.get('view') ?? 'pending'
  if (!views.includes(view)) error(400, 'Unknown view')
  const page = Number(url.searchParams.get('page') ?? 1)
  if (!Number.isInteger(page) || page < 1 || page > 10000) error(400, 'Invalid page')
  const [items, last] = await Promise.all([
    db.theoryCandidate.findMany({
      where: { state: view },
      orderBy: [{ createdAt: 'desc' }, { key: 'asc' }],
      take: 31,
      skip: (page - 1) * 30,
    }),
    db.theoryScan.findFirst({ orderBy: { createdAt: 'desc' } }),
  ])
  return {
    view,
    page,
    more: items.length > 30,
    items: items.slice(0, 30),
    last,
    enabled: process.env.THEORY_DISCOVERY === 'true' && !import.meta.env.DEV,
    sources: providers(process.env).map((j) => j.platform),
  }
}) satisfies ServerLoad

export const actions = {
  default: async ({ locals, request }) => {
    authorize(locals)
    const form = await request.formData()
    const key = String(form.get('key')),
      state = String(form.get('state')),
      from = String(form.get('from'))
    if (!views.includes(state) || !views.includes(from)) error(400, 'Invalid state')
    const db = await getPrisma()
    const result = await db.theoryCandidate.updateMany({
      where: { key, state: from },
      data: { state },
    })
    if (!result.count) return fail(409, { stale: true })
    return { ok: true }
  },
} satisfies Actions
