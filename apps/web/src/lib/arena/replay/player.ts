import { combatReducer } from '../../combat/reducer'
import { emptyNotebook, observe } from '../notebook'
import type { Sighting } from '../intel'
import { advanceArena } from '../ai'
import { stateChecksum } from './checksum'
import type { ArenaReplay, ReplayResult } from './types'
import type { CombatEvent } from '../../combat/types'
import { applyArenaMatchRules, countArenaAction, initialArenaMatchState } from '../match'

export function playReplay(replay: ArenaReplay): ReplayResult {
  const state = stateAtTick(replay, replay.ticks)
  return { state, checksum: stateChecksum(state) }
}

export function stateAtTick(replay: ArenaReplay, requestedTick: number) {
  return reconstructReplay(replay, requestedTick)
}

export interface ArenaReplayFrame {
  tick: number
  before: ReturnType<typeof initialArenaMatchState>
  after: ReturnType<typeof initialArenaMatchState>
}

/** One deterministic pass for diagnostics; unlike repeated seeks, this stays linear in replay length. */
export function scanReplayFrames(replay: ArenaReplay, visit: (frame: ArenaReplayFrame) => void) {
  return reconstructReplay(replay, replay.ticks, { visit })
}

/** Rebuild the player's evidence only up to the requested tick. Guesses stay local. */
export function replayWithNotebook(replay: ArenaReplay, tick = replay.ticks) {
  let book = emptyNotebook()
  const state = reconstructReplay(replay, tick, {
    onSighting: (sighting) => {
      book = observe(book, sighting)
    },
  })
  return { state, book }
}

function reconstructReplay(
  replay: ArenaReplay,
  requestedTick: number,
  {
    visit,
    onSighting,
  }: { visit?: (frame: ArenaReplayFrame) => void; onSighting?: (sighting: Sighting) => void } = {},
) {
  let state = opening(replay)
  let actions = {}
  let commandIndex = 0
  const end = Math.max(0, Math.min(replay.ticks, Math.floor(requestedTick)))
  const applyCommandsAt = (tick: number) => {
    while (replay.commands[commandIndex]?.tick === tick) {
      const action = replay.commands[commandIndex].action
      state = combatReducer(state, action)
      actions = countArenaAction(actions, action)
      state = applyArenaMatchRules(state, replay.match, actions)
      commandIndex += 1
    }
  }
  for (let tick = 0; tick < end && state.outcome === 'playing'; tick += 1) {
    const before = state
    applyCommandsAt(tick)
    state = advanceArena(state, 1 / replay.tickRate, {
      onSighting,
      doctrine: replay.doctrine,
      difficulty: replay.difficulty,
      fighterId: replay.match.opponentFighterId,
    })
    state = applyArenaMatchRules(state, replay.match, actions)
    visit?.({ tick: tick + 1, before, after: state })
  }
  // A command issued after the last advance — the blow that ends a match on
  // the player's input — is recorded at `ticks` and has no advance after it.
  if (state.outcome === 'playing') {
    const before = state
    applyCommandsAt(end)
    if (state !== before) visit?.({ tick: end, before, after: state })
  }
  return state
}

export function eventsFromReplay(replay: ArenaReplay): CombatEvent[] {
  const events: CombatEvent[] = []
  let previousAt: number | null = null
  scanReplayFrames(replay, ({ after }) => {
    const event = after.lastEvent
    if (event && event.at !== previousAt) {
      events.push(event)
      previousAt = event.at
    }
  })
  return events
}

function opening(replay: ArenaReplay) {
  const state = replay.initialState
    ? structuredClone(replay.initialState)
    : initialArenaMatchState(replay.setup, replay.match)
  if (!replay.individualRules) state.legacyHatsu = true
  if (replay.footworkRules !== true) state.legacyFootwork = true
  if (replay.sightRules !== true) state.legacySight = true
  if (replay.tacticalRules !== true) state.legacyTactics = true
  return state
}
