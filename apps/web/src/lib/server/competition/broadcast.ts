import type { PvpSession } from '$lib/fighting/pvp/types'
import type { OnlineSeries } from '$lib/fighting/online/types'
import { requireCompetition } from './error'

// Keyed by the actual server session. Consent cannot survive a restart or a rematch.
export class TournamentBroadcast {
  private grants = new WeakMap<PvpSession, { players: Set<string>; live?: string }>()
  constructor(private random: () => string) {}
  change(host: PvpSession, profile: string, allow: boolean) {
    const grant = this.grants.get(host) ?? { players: new Set<string>(), live: undefined }
    if (allow) grant.players.add(profile)
    else grant.players.delete(profile)
    if (grant.players.size === 2) grant.live ??= this.random()
    else grant.live = undefined
    this.grants.set(host, grant)
  }
  status(host: PvpSession | undefined, profile: string) {
    const grant = host && this.grants.get(host)
    return { allowed: grant?.players.has(profile) ?? false, live: Boolean(grant?.live) }
  }
  publicId(host: PvpSession | undefined) {
    return host && this.grants.get(host)?.live
  }
  resolve(series: OnlineSeries, host: PvpSession | undefined, live: string) {
    const token = host?.watchHref?.split('#')[1]
    requireCompetition(
      series.status === 'active' && host && token && live && this.publicId(host) === live,
      'NOT_FOUND',
    )
    return { match: host.matchId, token }
  }
}
