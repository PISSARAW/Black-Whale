import { describe, it, expect } from 'vitest'
import { competitionFixture } from './testFixture'
describe('connection and identity filters', () => {
  it('uses single-use identity-bound server probes instead of a client ping number', () => {
    const f = competitionFixture()
    const { nonce } = f.service.probe(f.profiles[0])
    const prefs = { nonce, fighter: 'theta' as const, queue: 'ranked' as const, maxRtt: 300 }
    expect(() => f.service.enqueue(f.profiles[1], prefs)).toThrow('INVALID_PROBE')
    f.advance(40)
    f.service.enqueue(f.profiles[0], prefs)
    expect(f.service.view(f.profiles[0]).ticket?.rtt).toBe(40)
    f.service.cancel(f.profiles[0])
    expect(() => f.service.enqueue(f.profiles[0], prefs)).toThrow('INVALID_PROBE')
  })
  it('separates ranked and casual search, supports cancellation and expires vanished waiters', () => {
    const f = competitionFixture()
    f.enqueue(0, { queue: 'casual' })
    f.enqueue(1, { queue: 'ranked' })
    expect(f.service.view(f.profiles[0]).series).toBeNull()
    f.service.cancel(f.profiles[1])
    f.enqueue(1, { queue: 'casual' })
    expect(f.service.view(f.profiles[0]).series).not.toBeNull()
    f.enqueue(2)
    f.advance(15001)
    expect(f.service.view(f.profiles[2]).ticket).toBeNull()
  })
  it('honours both latency limits and rejects an already slow individual connection', () => {
    const f = competitionFixture()
    f.enqueue(0, { maxRtt: 100, rtt: 70 })
    f.enqueue(1, { maxRtt: 300, rtt: 60 })
    expect(f.service.view(f.profiles[0]).series).toBeNull()
    f.service.cancel(f.profiles[1])
    f.enqueue(1, { maxRtt: 300, rtt: 20 })
    expect(f.service.view(f.profiles[0]).series).not.toBeNull()
    expect(() => f.enqueue(2, { maxRtt: 100, rtt: 101 })).toThrow('CONNECTION')
  })
  it('initially matches nearby ratings, then widens only to the documented ceiling', () => {
    const f = competitionFixture()
    for (let i = 0; i < 30; i++)
      f.seasons.record({
        id: `past-${i}`,
        player: f.profiles[0],
        opponent: f.profiles[2],
        winner: 'player',
      })
    f.enqueue(0)
    f.enqueue(1)
    expect(f.service.view(f.profiles[0]).series).toBeNull()
    for (let i = 0; i < 20 && !f.service.view(f.profiles[0]).series; i++) {
      f.advance(10000)
      for (const profile of f.profiles.slice(0, 2)) {
        if (!f.service.view(profile).ticket) continue
        const { nonce } = f.service.probe(profile)
        f.advance(25)
        f.service.refreshProbe(profile, nonce)
      }
    }
    expect(f.service.view(f.profiles[0]).series).not.toBeNull()
  })
  it('does not match a stale latency sample despite a live queue heartbeat', () => {
    const f = competitionFixture()
    f.enqueue(0, { queue: 'casual' })
    for (let i = 0; i < 4; i++) {
      f.advance(10000)
      f.service.view(f.profiles[0])
    }
    f.enqueue(1, { queue: 'casual' })
    expect(f.service.view(f.profiles[0]).series).toBeNull()
    const { nonce } = f.service.probe(f.profiles[0])
    f.service.refreshProbe(f.profiles[0], nonce)
    expect(f.service.view(f.profiles[0]).series).not.toBeNull()
  })
})

it('matches only rosters compatible with both readers', () => {
  const f = competitionFixture()
  function enqueue(
    index: number,
    fighter: 'hisoka' | 'kurapika' | 'lynch',
    reading: ('hisoka' | 'kurapika')[] | null,
  ) {
    const profile = f.profiles[index]
    const { nonce } = f.service.probe(profile)
    f.advance(25)
    return f.service.enqueue(profile, { nonce, fighter, queue: 'casual', maxRtt: 300 }, reading)
  }
  expect(enqueue(0, 'hisoka', ['hisoka', 'kurapika']).ticket).not.toBeNull()
  expect(enqueue(1, 'lynch', null).ticket).not.toBeNull()
  expect(enqueue(2, 'kurapika', null).series?.players.map(({ fighter }) => fighter)).toEqual([
    'hisoka',
    'kurapika',
  ])
})

describe('matching quality under changing latency', () => {
  it('prefers lower latency among compatible peers arriving together', () => {
    const f = competitionFixture()
    f.enqueue(0, { queue: 'casual', maxRtt: 100, rtt: 70 })
    f.enqueue(1, { queue: 'casual', maxRtt: 100, rtt: 40 })
    const result = f.enqueue(2, { queue: 'casual', maxRtt: 100, rtt: 20 })
    expect(result.series?.players.map((p) => p.id)).toContain(f.profiles[1].id)
    expect(f.service.view(f.profiles[0]).ticket?.rtt).toBe(70)
  })
  it('keeps an older compatible search ahead after ten seconds', () => {
    const f = competitionFixture()
    f.enqueue(0, { maxRtt: 100, rtt: 70 })
    f.advance(10001)
    f.enqueue(1, { maxRtt: 100, rtt: 40 })
    expect(f.enqueue(2, { maxRtt: 100, rtt: 20 }).series?.players.map((p) => p.id)).toContain(
      f.profiles[0].id,
    )
  })
  it('suspends a slow ticket until remeasured without losing its place', () => {
    const f = competitionFixture()
    const profile = f.profiles[0]
    const ticket = f.enqueue(0, { maxRtt: 100, rtt: 20 }).ticket!
    const refresh = (ms: number) => {
      const { nonce } = f.service.probe(profile)
      f.advance(ms)
      f.service.refreshProbe(profile, nonce)
    }
    expect(() => refresh(101)).toThrow('CONNECTION')
    expect(f.service.view(profile).ticket?.measured).toBe(false)
    expect(f.enqueue(1, { rtt: 30 }).series).toBeNull()
    refresh(80)
    const updated = f.service.view(profile).ticket
    expect(updated).toMatchObject({
      joinedAt: ticket.joinedAt,
      measured: true,
      rtt: 80,
      jitter: 60,
    })
    expect(updated).not.toHaveProperty('latency')
    refresh(60)
    expect(f.service.view(profile).series).not.toBeNull()
  })
  it('never restores an expired ticket with a delayed refresh', () => {
    const f = competitionFixture()
    const profile = f.profiles[0]
    f.enqueue(0)
    f.advance(14990)
    const { nonce } = f.service.probe(profile)
    f.advance(30)
    expect(() => f.service.refreshProbe(profile, nonce)).toThrow('NOT_FOUND')
    expect(f.service.view(profile).ticket).toBeNull()
  })
})

it('prefers the stable connection when the latest measurements are equal', () => {
  const f = competitionFixture()
  const p = f.profiles[0]
  f.enqueue(0, { maxRtt: 100, rtt: 90 })
  const { nonce } = f.service.probe(p)
  f.advance(60)
  f.service.refreshProbe(p, nonce)
  f.enqueue(1, { maxRtt: 100, rtt: 60 })
  const match = f.enqueue(2, { maxRtt: 100, rtt: 20 })
  expect(match.series?.players.map((player) => player.id)).toContain(f.profiles[1].id)
  expect(f.service.view(p).ticket?.jitter).toBe(30)
})
it('uses Elo only in ranked selection within the same waiting cohort', () => {
  for (const queue of ['ranked', 'casual'] as const) {
    const f = competitionFixture()
    for (let n = 0; n < 4; n++)
      f.seasons.record({
        id: 'rank' + n,
        player: f.profiles[0],
        opponent: f.profiles[3],
        winner: 'player',
      })
    f.enqueue(0, { queue, maxRtt: 100, rtt: 60 })
    f.enqueue(1, { queue, maxRtt: 100, rtt: 60 })
    const match = f.enqueue(2, { queue, maxRtt: 100, rtt: 20 })
    expect(match.series?.players.map((player) => player.id)).toContain(
      f.profiles[queue === 'casual' ? 0 : 1].id,
    )
  }
})
