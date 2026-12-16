import { json } from '@sveltejs/kit'
import { clashBearer, clashBody, clashThrottle, clashPvpFailure } from '../clashPvpHttpShared'
import { readOnlineCommand, type OnlineCommand } from '$lib/fighting/online/protocol'
import { PVP_RULESET } from '$lib/fighting/pvp/types'
import type { ClashCompetition } from './service'
import { CompetitionError } from './error'
import type { RankedProfile } from '../clashSeasons'
import type { ReadableFighters } from '$lib/fighting/readingLimit'

interface CompetitionRequest {
  service: ClashCompetition
  ip: string
  chapter?: number | null
  hatsus?: readonly string[] | null
  fighters?: ReadableFighters
}

const headers = { 'cache-control': 'no-store' }
export async function competitionHttp(
  request: Request,
  options: CompetitionRequest,
): Promise<Response> {
  const limited = clashThrottle(`competition:${options.ip}`, 180)
  if (limited) return limited
  try {
    if (request.method === 'GET') return get(request, options)
    if (request.method !== 'POST') return json({ error: 'METHOD' }, { status: 405, headers })
    return await post(request, options)
  } catch (error) {
    return failure(error)
  }
}
async function post(request: Request, options: CompetitionRequest) {
  const body = await clashBody(request)
  if (!body || typeof body !== 'object' || !('ruleset' in body) || body.ruleset !== PVP_RULESET)
    return json({ error: 'VERSION' }, { status: 426, headers })
  const command = readOnlineCommand(body)
  if (!command) return json({ error: 'INVALID_COMMAND' }, { status: 400, headers })
  const profile = options.service.profile(clashBearer(request))
  const throttled = clashThrottle(
    `competition:${profile.id}:${command.kind}`,
    command.kind === 'probe' ? 30 : 60,
  )
  if (throttled) return throttled
  return json(dispatch(options, profile, command), { headers })
}
function get(request: Request, options: CompetitionRequest) {
  const { service, fighters } = options
  const live = new URL(request.url).searchParams.get('live')
  const id = new URL(request.url).searchParams.get('tournament')
  if (id) {
    if (live)
      return json(
        service.watchTournament(id, live, {
          fighters: fighters ?? null,
          chapter: options.chapter ?? null,
          hatsus: options.hatsus,
        }),
        { headers },
      )
    const tournament = service.tournament(id, fighters)
    return json(tournament ?? { error: 'NOT_FOUND' }, { status: tournament ? 200 : 404, headers })
  }
  return json(
    { ...service.view(service.profile(clashBearer(request)), fighters), ruleset: PVP_RULESET },
    { headers },
  )
}
function dispatch(
  context: Pick<CompetitionRequest, 'service' | 'fighters'>,
  profile: RankedProfile,
  command: OnlineCommand,
): unknown {
  const { service, fighters } = context
  const simple: Partial<Record<OnlineCommand['kind'], () => unknown>> = {
    probe: () => service.probe(profile),
    cancel: () => {
      service.cancel(profile)
      return service.view(profile, fighters)
    },
    continue: () => service.continue(profile, fighters),
    withdraw: () => service.withdraw(profile, fighters),
  }
  if (simple[command.kind]) return simple[command.kind]!()
  return detailed(context, profile, command)
}
function detailed(
  context: Pick<CompetitionRequest, 'service' | 'fighters'>,
  profile: RankedProfile,
  command: OnlineCommand,
): unknown {
  const { service, fighters } = context
  if (command.kind === 'broadcast') {
    service.consent(profile, command, fighters)
    return service.view(profile, fighters)
  }
  if (command.kind === 'queue') return service.enqueue(profile, command, fighters)
  if (command.kind === 'refresh') {
    service.refreshProbe(profile, command.nonce, fighters)
    return service.view(profile, fighters)
  }
  if (command.kind === 'report') return service.report(profile, command)
  if (command.kind === 'tournament-create')
    return service.createTournament(profile, { ...command, reading: fighters })
  if (command.kind === 'tournament-join')
    service.joinTournament(profile, { ...command, reading: fighters })
  else return tournamentAction(context, profile, command)
  return service.view(profile, fighters)
}
function tournamentAction(
  context: Pick<CompetitionRequest, 'service' | 'fighters'>,
  profile: RankedProfile,
  command: OnlineCommand,
) {
  const { service, fighters } = context
  if (command.kind === 'tournament-start') service.startTournament(profile, command.id)
  else if (command.kind === 'tournament-cancel') service.cancelTournament(profile, command.id)
  else if (command.kind === 'tournament-play')
    return service.playTournament(profile, command.id, fighters)
  else throw new CompetitionError('INVALID_COMMAND')
  return service.view(profile, fighters)
}
function failure(error: unknown) {
  if (!(error instanceof CompetitionError)) return clashPvpFailure(error)
  const statuses: Record<string, number> = {
    UNAUTHORIZED: 401,
    NOT_FOUND: 404,
    READING_LIMIT: 403,
    PICK_TAKEN: 409,
    BUSY: 409,
    NOT_READY: 409,
    TOURNAMENT: 409,
    ALREADY_REPORTED: 409,
    COMPETITION_STORAGE: 503,
    CAPACITY: 503,
    RATE_LIMITED: 429,
    CONNECTION: 422,
    INVALID_PROBE: 422,
  }
  return json({ error: error.code }, { status: statuses[error.code] ?? 400, headers })
}
