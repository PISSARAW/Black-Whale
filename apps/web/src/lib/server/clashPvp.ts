import {
  admitsFightSetup,
  fullFightReading,
  type FightReadingLimit,
} from '$lib/fighting/readingLimit'
import { beginFight, createFight, nextRound } from '@black-whale/clash/engine'
import { withKameos } from '@black-whale/clash/kameos/state'
import { pvpConfigHash } from '$lib/fighting/pvp/config'
import { fightReplayHash } from '@black-whale/clash/fightReplayHash'
import { AuthoritativeClashMatch } from '$lib/fighting/pvp/serverMatch'
import { pvpSnapshot } from '@black-whale/clash/pvp/view'
import { PVP_GRACE_MS, PVP_HEARTBEAT_MS, PVP_RULESET } from '$lib/fighting/pvp/types'
import type {
  PvpInputPacket,
  PvpSession,
  PvpSetup,
  PvpStatus,
  PvpView,
} from '$lib/fighting/pvp/types'
import type { FightSide } from '@black-whale/clash/types'
import { clashSeasons, type ClashSeasons, type RankedProfile } from './clashSeasons'
import { spectatorSnapshot } from '@black-whale/clash/pvp/spectator'
import type { ClashPvpTerminal } from './clashPvpTerminal'
import { ClashRollbackRound } from './clashRollbackRound'
import type { FrameMessage } from '$lib/fighting/pvp/rollback/session'

interface Seat {
  token: string
  seenAt: number
}
interface Lobby {
  voluntary?: boolean
  id: string
  setup: PvpSetup
  configHash: string
  createdAt: number
  touchedAt: number
  seats: { player: Seat; opponent: Seat | null }
  ready: Record<FightSide, boolean>
  status: PvpStatus
  disconnectedSide: FightSide | null
  lastAdvancedAt: number
  match: AuthoritativeClashMatch
  experimental: boolean
  rollback?: ClashRollbackRound
  profiles: Partial<Record<FightSide, RankedProfile>>
  watchToken: string
  joinToken: string
  ranked: boolean
  revision: number
}
export class ClashPvpError extends Error {
  constructor(readonly code: string) {
    super(code)
    this.name = 'ClashPvpError'
  }
}
export class ClashPvpRegistry {
  private lobbies = new Map<string, Lobby>()
  private terminalObserver?: (event: ClashPvpTerminal) => void
  observeTerminals(observer: (event: ClashPvpTerminal) => void) {
    this.terminalObserver = observer
  }
  constructor(
    private now = Date.now,
    private randomId: () => string = () => crypto.randomUUID(),
    private seasons: ClashSeasons = clashSeasons,
  ) {}
  create(setup: PvpSetup, profile?: RankedProfile, experimental = false): PvpSession {
    this.sweep()
    if (this.lobbies.size >= 100) throw new ClashPvpError('CAPACITY')
    const id = this.randomId(),
      token = this.randomId(),
      now = this.now()
    const created = createFight(setup.player, setup.opponent, { ...setup, mode: 'versus-local' })
    const state = withKameos(created, setup.kameos ?? {})
    state.rng = crypto.getRandomValues(new Uint32Array(1))[0]
    this.lobbies.set(id, {
      id,
      setup: structuredClone(setup),
      configHash: pvpConfigHash(setup),
      createdAt: now,
      touchedAt: now,
      lastAdvancedAt: now,
      seats: { player: { token, seenAt: now }, opponent: null },
      ready: { player: false, opponent: false },
      status: 'waiting',
      disconnectedSide: null,
      match: new AuthoritativeClashMatch(state),
      experimental,
      profiles: experimental ? {} : { player: profile },
      watchToken: this.randomId(),
      joinToken: this.randomId(),
      ranked: false,
      revision: 0,
    })
    const result = session(id, 'player', token)
    result.inviteHref += `#${this.lobbies.get(id)!.joinToken}`
    result.watchHref = `/fighting/pvp/watch/${id}#${this.lobbies.get(id)!.watchToken}`
    return result
  }
  join(
    id: string,
    ruleset: string,
    options: { invitation: string; profile?: RankedProfile; reading?: FightReadingLimit },
  ): PvpSession {
    if (ruleset !== PVP_RULESET) throw new ClashPvpError('VERSION')
    const lobby = this.lobby(id)
    if (lobby.seats.opponent) throw new ClashPvpError('FULL')
    if (lobby.status !== 'waiting') throw new ClashPvpError('NOT_READY')
    if (options.invitation !== lobby.joinToken) throw new ClashPvpError('INVITATION')
    this.requireReadable(lobby, options.reading)
    const token = this.randomId()
    lobby.seats.opponent = { token, seenAt: this.now() }
    if (!lobby.experimental) lobby.profiles.opponent = options.profile
    lobby.status = 'ready'
    return session(id, 'opponent', token)
  }
  /** The seat a token holds in this match; throws like every other access. */
  seatFor(id: string, token: string): FightSide {
    return this.access(id, token).side
  }
  rollbackSeat(id: string, token: string, epoch: number | null): FightSide {
    const { lobby, side } = this.access(id, token)
    if (!lobby.experimental && epoch === null) return side
    if (lobby.status === 'playing' && lobby.rollback?.epoch === epoch) return side
    throw new ClashPvpError('NOT_PLAYING')
  }
  receiveRollback(id: string, epoch: number, input: { side: FightSide; frames: FrameMessage[] }) {
    const lobby = this.lobby(id)
    const round = lobby.rollback
    if (lobby.status !== 'playing' || round?.epoch !== epoch) return false
    if (!round.receive(input.side, input.frames)) return false
    this.touch(lobby, input.side)
    this.advance(lobby)
    return true
  }
  disconnectRollback(id: string, epoch: number) {
    const lobby = this.lobbies.get(id)
    if (lobby?.status !== 'playing' || lobby.rollback?.epoch !== epoch) return
    lobby.match.release()
    this.startRollbackEpoch(lobby)
  }
  private startRollbackEpoch(lobby: Lobby) {
    if (!lobby.experimental) return
    lobby.rollback = new ClashRollbackRound(
      lobby.match.acknowledgement('player').inputEpoch,
      lobby.match,
    )
    lobby.lastAdvancedAt = this.now()
  }
  private touch(lobby: Lobby, side: FightSide) {
    lobby.seats[side]!.seenAt = this.now()
    lobby.touchedAt = this.now()
  }
  view(id: string, token: string, reading?: FightReadingLimit): PvpView {
    const { lobby, side } = this.access(id, token)
    this.requireReadable(lobby, reading)
    this.advance(lobby)
    this.touch(lobby, side)
    this.resume(lobby)
    return this.snapshotView(lobby, side)
  }
  /** Server push never refreshes a player's presence: only incoming requests do. */
  peek(id: string, token: string, reading?: FightReadingLimit): PvpView {
    const { lobby, side } = this.access(id, token)
    this.requireReadable(lobby, reading)
    this.advance(lobby)
    return this.snapshotView(lobby, side)
  }
  requireReadableSeat(id: string, token: string, reading: FightReadingLimit) {
    this.requireReadable(this.access(id, token).lobby, reading)
  }
  private requireReadable(lobby: Lobby, reading = fullFightReading) {
    if (!admitsFightSetup(reading, lobby.setup)) throw new ClashPvpError('READING_LIMIT')
  }
  private snapshotView(lobby: Lobby, side: FightSide): PvpView {
    const state = lobby.match.readState()
    return {
      ...(lobby.experimental && {
        rollback: { epoch: lobby.rollback?.epoch ?? 0, frame: lobby.rollback?.frame ?? 0 },
      }),
      matchId: lobby.id,
      side,
      setup: structuredClone(lobby.setup),
      configHash: lobby.configHash,
      ruleset: PVP_RULESET,
      status: lobby.status,
      ready: { ...lobby.ready },
      connected: {
        player: this.connected(lobby, 'player'),
        opponent: this.connected(lobby, 'opponent'),
      },
      nextSequence: lobby.match.nextSequence(side),
      ...lobby.match.acknowledgement(side),
      revision: ++lobby.revision,
      tick: lobby.match.tick,
      authorityHash: fightReplayHash(state),
      ...pvpSnapshot(state, side, !lobby.experimental),
      disconnectedSide: lobby.disconnectedSide,
      practice: lobby.match.summary(),
      ranking: this.rankingStatus(lobby),
      names: { player: lobby.profiles.player?.name, opponent: lobby.profiles.opponent?.name },
    }
  }
  watch(id: string, token: string, reading?: FightReadingLimit) {
    const lobby = this.lobby(id)
    if (token !== lobby.watchToken) throw new ClashPvpError('UNAUTHORIZED')
    this.requireReadable(lobby, reading)
    this.advance(lobby)
    return {
      status: lobby.status,
      setup: structuredClone(lobby.setup),
      tick: lobby.match.tick,
      ...spectatorSnapshot(lobby.match.snapshot()),
    }
  }
  ready(id: string, options: { token: string; ruleset: string; configHash: string }): PvpView {
    const { lobby, side } = this.access(id, options.token)
    if (options.ruleset !== PVP_RULESET || options.configHash !== lobby.configHash)
      throw new ClashPvpError('VERSION')
    this.advance(lobby)
    if (!['ready', 'waiting'].includes(lobby.status)) throw new ClashPvpError('NOT_READY')
    lobby.ready[side] = true
    lobby.seats[side]!.seenAt = this.now()
    this.beginConfirmedRound(lobby)
    return this.view(id, options.token)
  }
  submit(
    id: string,
    options: { token: string; packet: PvpInputPacket; round?: number; inputEpoch?: number },
  ): PvpView {
    this.receiveInputs(id, { ...options, packets: [options.packet] })
    return this.view(id, options.token)
  }
  receiveInputs(
    id: string,
    options: { token: string; packets: PvpInputPacket[]; round?: number; inputEpoch?: number },
  ) {
    const { lobby, side } = this.access(id, options.token)
    this.advance(lobby)
    if (lobby.experimental || lobby.status !== 'playing') throw new ClashPvpError('NOT_PLAYING')
    if (options.round !== undefined && options.round !== lobby.match.roundNumber)
      throw new ClashPvpError('NOT_PLAYING')
    if (
      options.inputEpoch !== undefined &&
      options.inputEpoch !== lobby.match.acknowledgement(side).inputEpoch
    )
      throw new ClashPvpError('STALE_INPUT')
    for (const packet of options.packets) {
      const result = lobby.match.submit(side, packet, this.now())
      if (result === 'sequence' || result === 'busy') throw new ClashPvpError(result.toUpperCase())
    }
    this.touch(lobby, side)
    return {
      matchId: id,
      side,
      nextSequence: lobby.match.nextSequence(side),
      round: lobby.match.roundNumber,
      inputEpoch: lobby.match.acknowledgement(side).inputEpoch,
    }
  }
  leave(id: string, token: string): void {
    const { lobby, side } = this.access(id, token)
    this.advance(lobby)
    if (lobby.status === 'finished' || lobby.status === 'abandoned') return
    lobby.status = 'abandoned'
    lobby.voluntary = true
    lobby.disconnectedSide = side
    lobby.match.release()
    this.notifyTerminal(lobby)
  }
  /** Competition leases may expire an unstarted match; no combat winner is manufactured. */
  expireWaiting(id: string, token: string) {
    const { lobby } = this.access(id, token)
    const state = lobby.match.snapshot()
    if (
      this.now() - lobby.createdAt <= 120_000 ||
      state.phase !== 'ready' ||
      state.roundNumber !== 1
    )
      return
    if (lobby.status === 'abandoned') return
    const player = this.connected(lobby, 'player'),
      opponent = this.connected(lobby, 'opponent')
    lobby.status = 'abandoned'
    lobby.voluntary = false
    lobby.disconnectedSide = player !== opponent ? (player ? 'opponent' : 'player') : null
    lobby.match.release()
    this.notifyTerminal(lobby)
  }
  private advance(lobby: Lobby) {
    const now = this.now()
    if (lobby.status === 'finished') {
      this.rank(lobby)
      this.notifyTerminal(lobby)
      return
    }
    if (lobby.status === 'abandoned') {
      this.notifyTerminal(lobby)
      return
    }
    this.detectDisconnect(lobby)
    if (lobby.status !== 'playing') {
      lobby.lastAdvancedAt = now
      this.notifyTerminal(lobby)
      return
    }
    const steps = Math.min(15, Math.floor(((now - lobby.lastAdvancedAt) * 60) / 1000 + 1e-6))
    const advanced = lobby.rollback ? lobby.rollback.advance(steps) : advanceClassic(lobby, steps)
    lobby.lastAdvancedAt += (advanced * 1000) / 60
    if (now - lobby.lastAdvancedAt > 250) lobby.lastAdvancedAt = now
    if (lobby.match.phase === 'finished') {
      lobby.status = lobby.match.snapshot().matchWinner ? 'finished' : 'ready'
      lobby.ready = { player: false, opponent: false }
      lobby.match.release()
      this.rank(lobby)
      this.notifyTerminal(lobby)
    }
  }
  private notifyTerminal(lobby: Lobby) {
    if (lobby.status !== 'finished' && lobby.status !== 'abandoned') return
    const state = lobby.match.snapshot()
    const event: ClashPvpTerminal = {
      id: lobby.id,
      status: lobby.status,
      winner: state.matchWinner,
      disconnected: lobby.disconnectedSide,
      voluntary: Boolean(lobby.voluntary),
      connected: {
        player: this.connected(lobby, 'player'),
        opponent: this.connected(lobby, 'opponent'),
      },
      started: state.phase !== 'ready' || state.roundNumber > 1,
    }
    try {
      this.terminalObserver?.(event)
    } catch {
      throw new ClashPvpError('RESULT_STORAGE')
    }
  }
  private rank(lobby: Lobby) {
    if (lobby.experimental || lobby.ranked) return
    const winner = lobby.match.snapshot().matchWinner
    if (!winner) return
    lobby.ranked = this.seasons.record({
      id: lobby.id,
      player: lobby.profiles.player,
      opponent: lobby.profiles.opponent,
      winner,
    })
  }
  private detectDisconnect(lobby: Lobby) {
    if (!lobby.seats.opponent) return
    if (lobby.match.phase === 'ready') return
    const missing = (['player', 'opponent'] as const).find((side) => !this.connected(lobby, side))
    if (!missing) return
    const elapsed = this.now() - lobby.seats[missing]!.seenAt
    const status = elapsed > PVP_GRACE_MS ? 'abandoned' : 'interrupted'
    if (lobby.status !== status) lobby.match.release()
    lobby.status = status
    lobby.disconnectedSide = missing
  }
  private rankingStatus(lobby: Lobby): PvpView['ranking'] {
    const a = lobby.profiles.player,
      b = lobby.profiles.opponent
    if (!a || !b || a.id === b.id || lobby.status !== 'finished') return 'unranked'
    return lobby.ranked ? 'counted' : 'pending'
  }
  private resume(lobby: Lobby) {
    if (lobby.status === 'ready') {
      this.beginConfirmedRound(lobby)
      return
    }
    if (
      lobby.status !== 'interrupted' ||
      !this.connected(lobby, 'player') ||
      !this.connected(lobby, 'opponent')
    )
      return
    lobby.status = lobby.ready.player && lobby.ready.opponent ? 'playing' : 'ready'
    lobby.disconnectedSide = null
    lobby.lastAdvancedAt = this.now()
    lobby.match.release()
    if (lobby.status === 'playing') this.startRollbackEpoch(lobby)
  }
  private beginConfirmedRound(lobby: Lobby) {
    if (
      !lobby.seats.opponent ||
      !lobby.ready.player ||
      !lobby.ready.opponent ||
      !this.connected(lobby, 'player') ||
      !this.connected(lobby, 'opponent')
    )
      return
    const state = lobby.match.snapshot()
    lobby.match.replaceRound(beginFight(state.phase === 'finished' ? nextRound(state) : state))
    lobby.lastAdvancedAt = this.now()
    lobby.status = 'playing'
    this.startRollbackEpoch(lobby)
  }
  private connected(lobby: Lobby, side: FightSide) {
    const seat = lobby.seats[side]
    return Boolean(seat && this.now() - seat.seenAt <= PVP_HEARTBEAT_MS)
  }
  private access(id: string, token: string) {
    const lobby = this.lobby(id)
    const side = (['player', 'opponent'] as const).find(
      (candidate) => lobby.seats[candidate]?.token === token,
    )
    if (!side) throw new ClashPvpError('UNAUTHORIZED')
    return { lobby, side }
  }
  private lobby(id: string) {
    this.sweep()
    const lobby = this.lobbies.get(id)
    if (!lobby) throw new ClashPvpError('NOT_FOUND')
    return lobby
  }
  private sweep() {
    for (const [id, lobby] of this.lobbies)
      if (this.now() - lobby.touchedAt > 30 * 60_000) this.lobbies.delete(id)
  }
}
function advanceClassic(lobby: Lobby, steps: number) {
  for (let step = 0; step < steps; step++)
    lobby.match.advance(lobby.lastAdvancedAt + ((step + 1) * 1000) / 60)
  return steps
}
function session(matchId: string, side: FightSide, token: string): PvpSession {
  return { matchId, side, token, inviteHref: `/fighting/pvp/${matchId}` }
}
const shared = globalThis as typeof globalThis & {
  __clashPvp?: ClashPvpRegistry
  __clashPvpRules?: string
  __clashPvpSeasons?: ClashSeasons
}
if (shared.__clashPvpRules !== PVP_RULESET || shared.__clashPvpSeasons !== clashSeasons)
  shared.__clashPvp = new ClashPvpRegistry()
shared.__clashPvpRules = PVP_RULESET
shared.__clashPvpSeasons = clashSeasons
export const clashPvpRegistry = shared.__clashPvp ?? (shared.__clashPvp = new ClashPvpRegistry())
