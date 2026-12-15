import { error, fail, type ServerLoad, type Actions } from '@sveltejs/kit'
import { getPrisma } from '$lib/server/db'

function authorize(locals: App.Locals) {
  if (!locals.authenticated) error(403, 'Forbidden')
}

export const load = (async ({ locals, url }) => {
  authorize(locals)
  const state = url.searchParams.get('view') === 'approved' ? 'approved' : 'pending'
  const db = await getPrisma()
  const claims = await db.theoryClaim.findMany({
    where: { state },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      edition: true,
      author: true,
      source: true,
      challenge: true,
      createdAt: true,
    },
  })
  return { state, claims }
}) satisfies ServerLoad

function isConflict(e: unknown) {
  return e instanceof Error && 'code' in e && e.code === 'P2002'
}

export const actions = {
  default: async ({ locals, request }) => {
    authorize(locals)
    const form = await request.formData()
    const id = String(form.get('id'))
    const decision = String(form.get('decision'))
    if (!['approve', 'reject', 'revoke'].includes(decision)) error(400, 'Unknown decision')
    const db = await getPrisma()
    const row = await db.theoryClaim.findUnique({ where: { id }, select: { edition: true } })
    if (!row) return fail(409, { conflict: true })
    const approve = decision === 'approve'
    const state = decision === 'revoke' ? 'approved' : 'pending'
    try {
      const result = await db.theoryClaim.updateMany({
        where: { id, state },
        data: {
          state: approve ? 'approved' : 'rejected',
          approved: approve ? row.edition : null,
          reviewedAt: new Date(),
        },
      })
      if (!result.count) return fail(409, { conflict: true })
      return { ok: true }
    } catch (e) {
      if (isConflict(e)) return fail(409, { conflict: true })
      throw e
    }
  },
} satisfies Actions
