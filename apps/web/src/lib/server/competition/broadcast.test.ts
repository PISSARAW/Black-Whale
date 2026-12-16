import { describe, it, expect } from 'vitest'
import { competitionFixture } from './testFixture'
import { fullFightReading } from '$lib/fighting/readingLimit'
import type { TournamentResult } from '$lib/fighting/online/types'
import { readOnlineCommand } from '$lib/fighting/online/protocol'

function cup() {
  const f = competitionFixture()
  const { service, profiles } = f
  const inv = service.createTournament(profiles[0], {
    name: 'Cup',
    fighter: 'theta',
    uniquePicks: true,
  })
  const entry = { id: inv.id, secret: inv.invitation }
  service.joinTournament(profiles[1], { ...entry, fighter: 'hisoka' })
  service.startTournament(profiles[0], inv.id)
  const match = service.playTournament(profiles[0], inv.id).session!.matchId
  const consent = (n: number, allow = true) => service.consent(profiles[n], { match, allow })
  const live = () => {
    const result: TournamentResult = service.tournament(inv.id)!.results[0]
    return result.live
  }
  return { ...f, match, consent, live, id: inv.id }
}
describe('tournament broadcasts', () => {
  it('requires both competitors and invalidates a revoked URL permanently', () => {
    const f = cup()
    expect(() => f.consent(2)).toThrow('NOT_FOUND')
    expect(() =>
      f.service.consent(f.profiles[0], { match: f.match, allow: true }, ['theta']),
    ).toThrow('NOT_FOUND')
    f.consent(0)
    f.consent(0)
    expect(f.live()).toBeUndefined()
    f.consent(1)
    const live = f.live()!
    expect(live).toBeTruthy()
    const host = f.sessions()[0]
    const token = host.watchHref!.split('#')[1]
    expect(JSON.stringify(f.service.tournament(f.id))).not.toContain(token)
    const watch = () => f.service.watchTournament(f.id, live, fullFightReading)
    expect(watch()).toEqual(f.registry.watch(f.match, token))
    expect(() =>
      f.service.watchTournament(f.id, live, { chapter: null, fighters: ['theta'] }),
    ).toThrow('NOT_FOUND')
    f.consent(0, false)
    expect(f.live()).toBeUndefined()
    expect(watch).toThrow('NOT_FOUND')
    f.consent(0)
    expect(f.live()).not.toBe(live)
    expect(watch).toThrow('NOT_FOUND')
  })
  it('resets consent between games', () => {
    const f = cup()
    f.consent(0)
    f.consent(1)
    const live = f.live()!
    f.winGame()
    f.service.view(f.profiles[0])
    const next = f.service.continue(f.profiles[0])
    expect(next.broadcast).toEqual({ allowed: false, live: false })
    expect(() => f.consent(0)).toThrow('NOT_FOUND')
    expect(() => f.service.watchTournament(f.id, live, fullFightReading)).toThrow('NOT_FOUND')
  })
  it('rejects malformed or forged permissions', () => {
    const valid = { kind: 'broadcast', match: 'game', allow: true }
    expect(readOnlineCommand(valid)).toEqual(valid)
    expect(readOnlineCommand({ ...valid, allow: 'false' })).toBeNull()
    expect(readOnlineCommand({ ...valid, player: 'other' })).toBeNull()
  })
  it('reserves picks only in opted-in tournaments', () => {
    for (const uniquePicks of [true, false]) {
      const { service, profiles } = competitionFixture()
      const inv = service.createTournament(profiles[0], {
        name: 'Cup',
        fighter: 'theta',
        uniquePicks,
      })
      const join = () =>
        service.joinTournament(profiles[1], {
          id: inv.id,
          secret: inv.invitation,
          fighter: 'theta',
        })
      if (uniquePicks) expect(join).toThrow('PICK_TAKEN')
      else expect(join).not.toThrow()
    }
  })
  it('shows the signed-in rank without exposing player IDs in leaders', () => {
    const { seasons, profiles, service } = competitionFixture()
    const [player, opponent] = profiles
    expect(service.view(player).standings?.rank).toBeNull()
    seasons.record({ id: 's', player, opponent, winner: 'player' })
    expect(service.view(player).standings).toMatchObject({ rank: 1, total: 2 })
    expect(service.view(opponent).standings?.rank).toBe(2)
    expect(service.view(player).standings?.leaders[0]).not.toHaveProperty('id')
  })
})
