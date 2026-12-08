import { openClashPvpStream } from '$lib/server/clashPvpStream'
import { json } from '@sveltejs/kit'
import { clashPvpRegistry } from '$lib/server/clashPvp'
import {
  clashBearer,
  clashBody,
  clashPvpFailure,
  clashRollbackUnavailable,
  clashThrottle,
  updateClashLobbyForReader,
} from '$lib/server/clashPvpHttp'
import { fightReadingLimit } from '$lib/server/fight-reading-limit'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = async ({ params, request, getClientAddress, url, cookies }) => {
  if (url.searchParams.has('rollback')) return clashRollbackUnavailable()
  const reading = await fightReadingLimit(cookies)
  if (url.searchParams.has('stream') && !url.searchParams.has('watch'))
    return (
      clashThrottle(`stream:${getClientAddress()}`, 30) ??
      openClashPvpStream({
        id: params.matchId,
        token: clashBearer(request),
        signal: request.signal,
        reading,
      })
    )
  const limited = clashThrottle(`poll:${getClientAddress()}`, 3000)
  if (limited) return limited
  try {
    const token = clashBearer(request)
    const view = url.searchParams.has('watch')
      ? clashPvpRegistry.watch(params.matchId, token, reading)
      : clashPvpRegistry.view(params.matchId, token, reading)
    if ('rollback' in view && view.rollback) return clashRollbackUnavailable()
    return json(view, { headers: { 'cache-control': 'no-store' } })
  } catch (error) {
    return clashPvpFailure(error)
  }
}
export const POST: RequestHandler = async ({ params, request, getClientAddress, cookies }) =>
  clashThrottle(`input:${getClientAddress()}`, 3000) ??
  updateClashLobbyForReader(params.matchId, request, {
    body: await clashBody(request),
    reading: await fightReadingLimit(cookies),
  })
