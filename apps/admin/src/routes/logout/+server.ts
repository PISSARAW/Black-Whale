import { redirect, type RequestHandler } from '@sveltejs/kit'
import { ADMIN_SESSION_COOKIE, revokeSession } from '$lib/server/session'

export const POST: RequestHandler = async ({ cookies }) => {
  await revokeSession(cookies.get(ADMIN_SESSION_COOKIE))
  cookies.delete(ADMIN_SESSION_COOKIE, { path: '/' })
  throw redirect(303, '/login')
}
