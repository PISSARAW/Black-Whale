import type { OnlineTicket } from '$lib/fighting/online/types'
import type { RankedProfile } from '../clashSeasons'
import { admitsFighters } from '$lib/fighting/readingLimit'
import { requireCompetition } from './error'

/** A nonce round trip measures server→client→server time; no client clock is trusted. */
export class CompetitionQueue {
  tickets = new Map<string, OnlineTicket>()
  private recent = new Map<string, { peer: string; until: number }>()
  paired(a: string, b: string) {
    const until = this.now() + 180000
    this.recent.set(a, { peer: b, until })
    this.recent.set(b, { peer: a, until })
  }
  private score(ticket: OnlineTicket, other: OnlineTicket) {
    // Prefer a new opponent when two eligible connections are otherwise comparable.
    const rematch = this.recent.get(ticket.profile.id)?.peer === other.profile.id
    return cost(ticket, other) + (rematch ? 40 : 0)
  }
  private probes = new Map<string, { owner: string; at: number }>()
  constructor(
    private now: () => number,
    private random: () => string,
  ) {}
  probe(profile: RankedProfile) {
    this.sweep()
    requireCompetition(this.probes.size < 1000, 'CAPACITY')
    for (const [id, p] of this.probes) if (p.owner === profile.id) this.probes.delete(id)
    const nonce = this.random()
    this.probes.set(nonce, { owner: profile.id, at: this.now() })
    return { nonce }
  }
  measure(profile: RankedProfile, nonce: string) {
    const probe = this.probes.get(nonce)
    requireCompetition(probe?.owner === profile.id, 'INVALID_PROBE')
    this.probes.delete(nonce)
    const elapsed = this.now() - probe.at
    requireCompetition(elapsed >= 0 && elapsed <= 1000, 'CONNECTION')
    return Math.ceil(elapsed)
  }
  measureRefresh(profile: RankedProfile, nonce: string, ticket: OnlineTicket) {
    // A failed measurement must never leave the old fast sample eligible.
    ticket.measuredAt = null
    const rtt = this.measure(profile, nonce)
    requireCompetition(rtt <= ticket.maxRtt, 'CONNECTION')
    return rtt
  }
  sweep() {
    for (const [id, row] of this.recent) if (row.until <= this.now()) this.recent.delete(id)
    for (const [id, p] of this.probes) if (this.now() - p.at > 30_000) this.probes.delete(id)
    for (const [id, t] of this.tickets) if (this.now() - t.seenAt > 15_000) this.tickets.delete(id)
  }
  opponent(ticket: OnlineTicket): OnlineTicket | undefined {
    this.sweep()
    const now = this.now()
    const eligible = [...this.tickets.values()].filter((other) => compatible(ticket, other, now))
    const oldest = Math.min(...eligible.map((other) => other.joinedAt))
    return eligible
      .filter((other) => other.joinedAt - oldest < 10000)
      .sort((a, b) => this.score(ticket, a) - this.score(ticket, b) || a.joinedAt - b.joinedAt)[0]
  }
}
function compatible(a: OnlineTicket, b: OnlineTicket, now: number) {
  if (!fresh(a, now) || !fresh(b, now)) return false
  if (a.profile.id === b.profile.id || a.queue !== b.queue) return false
  if (!mutuallyReadable(a, b)) return false
  if (a.rtt + b.rtt > Math.min(a.maxRtt, b.maxRtt)) return false
  if (a.queue === 'casual') return true
  const waited = now - Math.min(a.joinedAt, b.joinedAt)
  return Math.abs(a.rating - b.rating) <= Math.min(400, 150 + 25 * Math.floor(waited / 15000))
}

function mutuallyReadable(a: OnlineTicket, b: OnlineTicket) {
  return (
    admitsFighters(a.readerFighters ?? null, [b.fighter]) &&
    admitsFighters(b.readerFighters ?? null, [a.fighter])
  )
}

// Preserve the hard latency and rating limits. Prefer stability, then waiting time on ties.
function cost(ticket: OnlineTicket, other: OnlineTicket) {
  const gap = ticket.queue === 'ranked' ? Math.abs(ticket.rating - other.rating) : 0
  return Math.max(other.rtt, other.latency.median) + (other.latency.jitter ?? 0) + gap / 2
}

export function fresh(ticket: OnlineTicket, now: number) {
  return ticket.measuredAt !== null && now >= ticket.measuredAt && now - ticket.measuredAt <= 30000
}
