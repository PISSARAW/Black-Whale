import type { Handle, HandleServerError } from '@sveltejs/kit'
import { ADMIN_SESSION_COOKIE, verifySession } from '$lib/server/session'
import { describeError, errorReference, log } from '@black-whale/archive/server/log'

function harden(response: Response): Response {
  response.headers.set('x-content-type-options', 'nosniff')
  response.headers.set('x-frame-options', 'DENY')
  response.headers.set('referrer-policy', 'same-origin')
  response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()')
  // The back-office must never be indexed, and its responses must never sit in a
  // shared cache: they carry unpublished editorial data.
  response.headers.set('x-robots-tag', 'noindex, nofollow, noarchive')
  response.headers.set('cache-control', 'no-store, private')
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains')
  }
  return response
}

function unavailable(path: string): Response {
  const reference = errorReference()
  log.error('admin session verification unavailable', { reference, path })
  return harden(new Response('Service unavailable', { status: 503 }))
}

export const handle: Handle = async ({ event, resolve }) => {
  const path = event.url.pathname
  // Logout handles the cookie itself so even an ended session can be cleared.
  if (path === '/health' || (path === '/logout' && event.request.method === 'POST')) {
    event.locals.authenticated = false
    return harden(await resolve(event))
  }
  let authenticated: boolean
  try {
    authenticated = await verifySession(event.cookies.get(ADMIN_SESSION_COOKIE))
  } catch {
    return unavailable(path)
  }
  event.locals.authenticated = authenticated

  if (!authenticated && path !== '/login') {
    if (path.startsWith('/api/')) {
      return harden(
        new Response(JSON.stringify({ message: 'Unauthorized' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        }),
      )
    }
    // Built by hand rather than `throw redirect(...)`: a thrown redirect is
    // rendered by the framework and would skip the hardened headers.
    return harden(
      new Response(null, {
        status: 303,
        headers: { location: `/login?next=${encodeURIComponent(path)}` },
      }),
    )
  }

  return harden(await resolve(event))
}

/** Same contract as the public app: one JSON line, one reference, shown once. */
export const handleError: HandleServerError = ({ error: thrown, event, status, message }) => {
  const reference = errorReference()

  log.error('admin request failed', {
    reference,
    status,
    method: event.request.method,
    path: event.url.pathname,
    authenticated: event.locals.authenticated,
    ...describeError(thrown),
  })

  return { message, reference }
}

// No outbound requests while building or without explicit activation.
export async function init() {
  if (import.meta.env.DEV) return
  const { building } = await import('$app/environment')
  if (!building) (await import('$lib/server/discovery/queue')).startDiscovery()
}
