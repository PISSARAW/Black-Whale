import type { FightEnvironment } from '@black-whale/clash/fightEnvironment'
import type { FightFormatId } from '@black-whale/clash/formats'
import type { FightSide, FighterId, MoveAction, FightNenZone } from '@black-whale/clash/types'
import type { BlinkyCommand, BlinkyTarget } from '@black-whale/clash/blinky'
import type { PaperCommand } from '@black-whale/clash/kallutoPaper'
import type { MaryCommand } from '@black-whale/clash/bloodyMary'
import type { LynchQuestionId } from '@black-whale/clash/lynchTypes'
import { REPLAY_RULESET } from '@black-whale/clash/fightReplayTypes'

// 7: one round Burst resource and its appended rollback input bit.
export const PVP_RULESET = `clash-pvp-7:${REPLAY_RULESET}`
export const PVP_HEARTBEAT_MS = 3_000
export const PVP_GRACE_MS = 30_000
export interface PvpSetup {
  player: FighterId
  opponent: FighterId
  formatId: FightFormatId
  environment: FightEnvironment
  /** Omitted when no camp has a kameo, so such a setup hashes as before. */
  kameos?: import('@black-whale/clash/kameos/state').KameoPicks
}
/** A seat is supplied by its authenticated session, never by a client command. */
export type PvpCommand =
  | { kind: 'arsenal'; command: import('@black-whale/clash/retrospectiveTypes').ArsenalCommand }
  | { kind: 'move'; action: MoveAction | 'ranged'; input: number }
  | { kind: 'emperor' | 'call' }
  | { kind: 'offer'; clause?: import('@black-whale/clash/moonlightClauses').MoonlightClauseId }
  | { kind: 'easter'; slot: 1 | 2 | 3 | 4 }
  | { kind: 'battle'; moveId: string }
  | { kind: 'talk'; words: string }
  | { kind: 'blinky-target'; target: BlinkyTarget }
  | { kind: 'blinky-command'; command: BlinkyCommand }
  | { kind: 'paper-target'; zone: FightNenZone }
  | { kind: 'paper-command' | 'paper-use'; command: PaperCommand }
  | { kind: 'mary'; command: MaryCommand }
  | { kind: 'poem'; text: string; loan?: boolean }
  | { kind: 'respond'; accept: boolean }
  | { kind: 'question'; question: LynchQuestionId }
export interface PvpInputPacket {
  sequence: number
  input: number
  commands: PvpCommand[]
}
/** Receipt only; application, Nen and combat results arrive in the private view. */
export interface PvpInputReceipt {
  inputEpoch: number
  matchId: string
  side: FightSide
  nextSequence: number
  round: number
}
export interface PvpSession {
  matchId: string
  token: string
  side: FightSide
  inviteHref: string
  watchHref?: string
}
export type PvpStatus = 'waiting' | 'ready' | 'playing' | 'interrupted' | 'finished' | 'abandoned'
export interface PvpView {
  /** Present only in opt-in private matches. */
  rollback?: import('./rollback/experimental').ExperimentalRollbackView
  /** Server-owned control generation; changes when held/queued controls are released. */
  inputEpoch: number
  matchId: string
  side: FightSide
  ruleset: string
  configHash: string
  setup: PvpSetup
  status: PvpStatus
  ready: Record<FightSide, boolean>
  connected: Record<FightSide, boolean>
  nextSequence: number
  /** Number of packets fully consumed by simulation, including refused commands. */
  appliedSequence: number
  /** Authoritative tick at which that cumulative acknowledgement advanced. */
  appliedAtTick: number
  /** Monotonic snapshot envelope revision, also across round/status transitions. */
  revision: number
  tick: number
  authorityHash: string
  snapshot: string
  snapshotHash: string
  disconnectedSide: FightSide | null
  practice?: import('@black-whale/clash/career/types').MatchPractice
  names?: Partial<Record<FightSide, string>>
  ranking?: 'counted' | 'pending' | 'unranked'
}
export interface PvpSpectatorView {
  status: PvpStatus
  setup: PvpSetup
  tick: number
  snapshot: string
  snapshotHash: string
}
export const pvpSessionKey = (id: string) => `black-whale:clash:pvp:${id}`
