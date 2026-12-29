import { describe, expect, it } from 'vitest'
import type { OnlineTicket } from '$lib/fighting/online/types'
import { latencyWindow } from '$lib/fighting/pvp/latency'
import { CompetitionQueue } from './queue'

function ticket(id: string, now: number, rtt = 25): OnlineTicket {
  return {
    profile: { id, name: id },
    fighter: 'theta',
    rating: 1000,
    queue: 'ranked',
    maxRtt: 100,
    rtt,
    latency: latencyWindow([], rtt),
    measuredAt: now,
    joinedAt: now,
    seenAt: now,
  }
}

describe('recent opponents', () => {
  it('prefers variety without preventing a rematch, relaxing latency, or persisting forever', () => {
    let now = 1000
    const queue = new CompetitionQueue(
      () => now,
      () => String(now),
    )
    queue.paired('a', 'b')
    queue.tickets.set('b', ticket('b', now))
    expect(queue.opponent(ticket('a', now))?.profile.id).toBe('b')
    queue.tickets.set('c', ticket('c', now, 27))
    expect(queue.opponent(ticket('a', now))?.profile.id).toBe('c')
    queue.tickets.set('c', ticket('c', now, 76))
    expect(queue.opponent(ticket('a', now))?.profile.id).toBe('b')
    now += 181000
    queue.tickets.set('b', ticket('b', now))
    queue.tickets.set('c', ticket('c', now, 27))
    expect(queue.opponent(ticket('a', now))?.profile.id).toBe('b')
  })
})
