import type { ArenaSession } from './ArenaSession.svelte'
import { gradeArena } from '$lib/arena/progression'
import { saveBout } from '$lib/arena/solo'
import {
  ARENA_SECTOR_STORAGE_KEY,
  captureArenaSector,
  serializeArenaSector,
} from '$lib/arena/sectorPersistence'
import { serializeReplay } from '$lib/arena/replay/codec'
import { safeStorageSet } from '$lib/arena/storage'
import { saveTourSimulation } from '$lib/tour/simulation/persistence'
import { saveArenaHandoffResult } from '$lib/arena/bridge'

export function recordBout(session: ArenaSession, french: boolean) {
  if (session.graded || session.game.outcome === 'playing') return
  session.arenaPanel = null
  session.graded = true
  session.lastReplay = session.recorder.finish(session.game)
  if (!session.practice)
    session.solo = saveBout(session.lastReplay, session.challengeResult, french)
  if (session.persistentSector) {
    session.sectorSnapshot = captureArenaSector(
      session.game,
      session.sectorSnapshot,
      session.playerSpaceId,
    )
    safeStorageSet(
      localStorage,
      ARENA_SECTOR_STORAGE_KEY,
      serializeArenaSector(session.sectorSnapshot),
    )
    saveTourSimulation(localStorage, session.sectorSnapshot.simulation)
  }
  if (session.sourceHandoff)
    saveArenaHandoffResult(sessionStorage, session.sourceHandoff.id, session.game)
  safeStorageSet(
    sessionStorage,
    'black-whale:arena-last-replay',
    serializeReplay(session.lastReplay),
  )
  const grade = gradeArena(session.stats, session.game.outcome === 'won', session.game.player.aura)
  const order = ['C', 'B', 'A', 'S']
  if (!session.bestGrade || order.indexOf(grade) > order.indexOf(session.bestGrade)) {
    session.bestGrade = grade
    safeStorageSet(localStorage, 'black-whale:arena-best-grade', grade)
  }
}
