import { describe, expect, it } from 'vitest'
import { clashBearer, clashBody, createClashLobby, updateClashLobby } from './clashPvpHttp'
import { clashPvpRegistry } from './clashPvp'
import { createFightEnvironment } from '@black-whale/clash/fightEnvironment'
import { PVP_RULESET } from '$lib/fighting/pvp/types'
import { decodePvpView } from '$lib/fighting/pvp/clientView'
import { GET as readClashLobby } from '../../routes/fighting/pvp/api/matches/[matchId]/+server'

const setup = {
  player: 'hisoka',
  opponent: 'kurapika',
  formatId: 'knockout',
  environment: createFightEnvironment(),
} as const
const request = (token = '') =>
  new Request('http://localhost/test', { headers: { authorization: `Bearer ${token}` } })
function readLobby(matchId: string, token: string, query = '') {
  const url = new URL(`http://localhost/fighting/pvp/api/matches/${matchId}${query}`)
  return readClashLobby({
    params: { matchId },
    request: new Request(url, { headers: { authorization: `Bearer ${token}` } }),
    getClientAddress: () => 'localhost',
    cookies: { get: () => undefined },
    url,
  } as unknown as Parameters<typeof readClashLobby>[0])
}

describe('Clash PvP HTTP boundary', () => {
  it('keeps rollback offline while serving standard participants and spectators', async () => {
    const experimental = createClashLobby({ setup, ruleset: PVP_RULESET, rollback: true })
    expect(experimental.status).toBe(410)
    expect(experimental.headers.get('cache-control')).toBe('no-store')
    expect(await experimental.json()).toEqual({ error: 'ROLLBACK_UNAVAILABLE' })

    const created = createClashLobby({ setup, ruleset: PVP_RULESET, rollback: false })
    expect(created.status).toBe(201)
    const host = await created.json()
    const guest = await updateClashLobby(host.matchId, request(), {
      kind: 'join',
      ruleset: PVP_RULESET,
      invitation: host.inviteHref.split('#')[1],
    }).json()

    const configHash = clashPvpRegistry.view(host.matchId, host.token).configHash
    for (const token of [host.token, guest.token]) {
      const confirmed = updateClashLobby(host.matchId, request(token), {
        kind: 'ready',
        ruleset: PVP_RULESET,
        configHash,
      })
      expect(confirmed.status).toBe(200)
    }

    for (const [seat, fighter] of [
      [host, 'hisoka'],
      [guest, 'kurapika'],
    ] as const) {
      const response = await readLobby(host.matchId, seat.token)
      expect(response.status).toBe(200)
      expect(response.headers.get('cache-control')).toBe('no-store')
      const view = await response.json()
      expect(view).toMatchObject({ side: seat.side, status: 'playing' })
      expect(view.rollback).toBeUndefined()
      expect(decodePvpView(view).player.id).toBe(fighter)

      const oldResume = await readLobby(host.matchId, seat.token, '?rollback=1')
      expect(oldResume.status).toBe(410)
      expect(oldResume.headers.get('cache-control')).toBe('no-store')
      expect(await oldResume.json()).toEqual({ error: 'ROLLBACK_UNAVAILABLE' })
    }
    const spectator = await readLobby(host.matchId, host.watchHref.split('#')[1], '?watch')
    expect(spectator.status).toBe(200)
    expect(spectator.headers.get('cache-control')).toBe('no-store')
    expect(await spectator.json()).toMatchObject({
      status: 'playing',
      snapshot: expect.any(String),
    })
  })

  it('does not convert an existing experimental round to the standard transport', async () => {
    const host = clashPvpRegistry.create(setup, undefined, true)
    const guest = clashPvpRegistry.join(host.matchId, PVP_RULESET, {
      invitation: host.inviteHref.split('#')[1],
    })
    const configHash = clashPvpRegistry.view(host.matchId, host.token).configHash
    for (const token of [host.token, guest.token]) {
      clashPvpRegistry.ready(host.matchId, { token, ruleset: PVP_RULESET, configHash })
    }
    const original = clashPvpRegistry.view(host.matchId, host.token)
    expect(original.status).toBe('playing')
    expect(original.rollback?.epoch).toBeGreaterThan(0)
    for (const token of [host.token, guest.token]) {
      for (const query of ['', '?stream', `?rollback=${original.rollback!.epoch}`]) {
        const response = await readLobby(host.matchId, token, query)
        expect(response.status).toBe(410)
        expect(response.headers.get('cache-control')).toBe('no-store')
        expect(await response.json()).toEqual({ error: 'ROLLBACK_UNAVAILABLE' })
      }
    }
    expect(clashPvpRegistry.view(host.matchId, host.token).rollback?.epoch).toBe(
      original.rollback!.epoch,
    )
  })

  it('bounds streamed JSON and handles malformed requests', async () => {
    expect(
      await clashBody(new Request('http://localhost', { method: 'POST', body: 'x'.repeat(8193) })),
    ).toBeNull()
    expect(
      await clashBody(new Request('http://localhost', { method: 'POST', body: '{' })),
    ).toBeNull()
    expect(
      await clashBody(new Request('http://localhost', { method: 'POST', body: '{"sequence":1}' })),
    ).toEqual({ sequence: 1 })
    expect(clashBearer(new Request('http://localhost'))).toBe('')
    expect(clashBearer(request('private'))).toBe('private')
  })
  it('rejects wrong versions, forged setups, unknown commands and unauthenticated inputs', async () => {
    expect(createClashLobby({ setup, ruleset: 'old' }).status).toBe(426)
    expect(
      createClashLobby({ setup: { ...setup, health: 1000 }, ruleset: PVP_RULESET }).status,
    ).toBe(400)
    const session = await createClashLobby({ setup, ruleset: PVP_RULESET }).json()
    expect(
      updateClashLobby(session.matchId, request(), {
        kind: 'input',
        round: 1,
        inputEpoch: 0,
        packet: { sequence: 0, input: 0, commands: [] },
      }).status,
    ).toBe(401)
    expect(
      updateClashLobby(session.matchId, request(session.token), {
        kind: 'input',
        round: 1,
        inputEpoch: 0,
        packet: { sequence: 0, input: 0, commands: [{ kind: 'panel', payload: 'forged' }] },
      }).status,
    ).toBe(400)
    expect(
      updateClashLobby(session.matchId, request(session.token), {
        kind: 'set-winner',
        winner: 'player',
      }).status,
    ).toBe(400)
  })
  it('keeps tokens out of invitations, requires both confirmations, and never accepts a client verdict', async () => {
    const created = createClashLobby({ setup, ruleset: PVP_RULESET })
    expect(created.headers.get('cache-control')).toBe('no-store')
    const host = await created.json()
    const guest = await updateClashLobby(host.matchId, request(), {
      kind: 'join',
      ruleset: PVP_RULESET,
      invitation: host.inviteHref.split('#')[1],
    }).json()
    const configHash = clashPvpRegistry.view(host.matchId, host.token).configHash
    for (const token of [host.token, guest.token])
      expect(
        updateClashLobby(host.matchId, request(token), {
          kind: 'ready',
          ruleset: PVP_RULESET,
          configHash,
        }).status,
      ).toBe(200)
    const response = updateClashLobby(host.matchId, request(guest.token), {
      kind: 'input',
      round: 1,
      inputEpoch: 0,
      packet: {
        sequence: 0,
        input: 0,
        commands: [{ kind: 'move', side: 'player', action: 'heavy', input: 0 }],
      },
    })
    expect(response.status).toBe(400)
    expect(clashPvpRegistry.view(host.matchId, host.token).nextSequence).toBe(0)
    expect(clashPvpRegistry.view(host.matchId, host.token).status).toBe('playing')
  })
})
