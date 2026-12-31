import { fromStore } from 'svelte/store'
import { onDestroy, onMount } from 'svelte'
import { SvelteURLSearchParams } from 'svelte/reactivity'
import { emptyNotebook } from '$lib/arena/notebook'
import { CAMERA_KEY, cameraSettings } from '$lib/arena/drive'
import { contactTempo } from '$lib/arena/duel/timing'
import { advanceArena } from '$lib/arena/ai'
import { EMPTY_STATS, recordEvent } from '$lib/arena/progression'
import { arenaSetup } from '$lib/arena/terrain'
import {
  ARENA_SECTOR_STORAGE_KEY,
  connectArenaSectorToTour,
  parseArenaSector,
  restoreArenaSector,
} from '$lib/arena/sectorPersistence'
import { ArenaRecorder } from '$lib/arena/replay/recorder'
import { replayFromUrl } from '$lib/arena/replay/share'
import { eventsFromReplay, replayWithNotebook } from '$lib/arena/replay/player'
import { forkReplayAtTick } from '$lib/arena/replay/branch'
import { replayArenaHref } from '$lib/arena/replay/navigation'
import { reducedMotion } from '$lib/tour/comfort'
import { resolveArenaExperience } from '$lib/arena/experience'
import { ARENA_CAMPAIGN } from '$lib/arena/campaign'
import { applyArenaMatchRules } from '$lib/arena/match'
import { loadReplayLibrary } from '$lib/arena/replay/library'
import { safeStorageGet } from '$lib/arena/storage'
import { loadTourSimulation } from '$lib/tour/simulation/persistence'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { reconcileWalk } from '$lib/arena/walkSync'
import { facing } from '$lib/arena/sceneGeometry'
import { readBindings } from '$lib/fighting/fightInputBindings'
import { applyArenaHandoff, consumeArenaHandoff } from '$lib/arena/bridge'
import type { ArenaSession } from './ArenaSession.svelte'
import type { ArenaControls } from './ArenaControls'

export function createArenaMatch(session: ArenaSession, controls: ArenaControls) {
  const reducedMotionStore = fromStore(reducedMotion)
  function reportWalk() {
    if (
      session.view.problem ||
      session.briefingOpen ||
      session.manualOpen ||
      session.arenaPanel ||
      session.game.outcome !== 'playing'
    )
      return
    const frame = {
      camera: [session.position[0], session.position[1]] as Vec2,
      heading: session.heading,
      state: session.game,
      agreed: session.agreed,
    }
    const correction = reconcileWalk(frame, (action) => {
      controls.send(action)
      return session.game
    })
    session.agreed = [session.game.player.position[0], session.game.player.position[1]]
    if (!correction) return
    session.position = [correction[0], correction[1]]
    session.jumpTo = session.terrain.pursuit ? session.playerSpaceId : session.terrain.id
    session.jumpAt = session.position
    session.jumpHeading = session.heading
    session.jumpPitch = session.lookPitch
  }

  function tick(now: number) {
    session.frame = requestAnimationFrame(tick)
    const elapsed = session.last === 0 ? 0 : (now - session.last) / 1000
    session.last = now
    session.owed = Math.min(
      session.owed +
        elapsed * contactTempo(session.game, reducedMotionStore.current || session.camera.steady),
      0.2,
    )
    const paused = isPaused(now)
    if (session.view.problem && document.pointerLockElement) document.exitPointerLock?.()
    session.soundtrack.update(
      session.started && !paused ? session.pov : null,
      session.audibleOpponent,
    )
    if (paused) return freeze()
    advanceFrame()
  }

  function isPaused(now: number) {
    return (
      session.briefingOpen ||
      session.manualOpen ||
      session.arenaPanel !== null ||
      session.view.blocked(now) ||
      document.hidden ||
      (session.selectedChallenge?.id === 'ryu' && session.lesson === 0)
    )
  }

  function freeze() {
    if (
      session.rushTime > 0 &&
      (session.view.problem || session.manualOpen || session.arenaPanel || document.hidden)
    )
      controls.cancelRush()
    session.owed = 0
  }

  function advanceFrame() {
    if (session.game.pursuit?.run.length && session.moveDirection)
      controls.send({ type: 'PURSUE', side: 'player', destination: null })
    reportWalk()
    if (!session.started) {
      session.owed = 0
      return
    }

    while (session.owed >= session.DT && session.game.outcome === 'playing') advanceStep()
  }

  function advanceStep() {
    session.owed -= session.DT
    controls.advanceRush()
    if (
      (session.touchGuardHeld || (session.clashGuardHeld && !session.clashAuraHeld)) &&
      session.game.player.guardWindow <= session.DT
    ) {
      controls.guard()
    }
    const previous = session.game.lastEvent
    session.game = advanceArena(session.game, session.DT, {
      onSighting: session.onSighting,
      doctrine: session.opponentDoctrine,
      difficulty: session.difficulty,
      fighterId: session.opponentFighterId,
    })
    session.game = applyArenaMatchRules(session.game, session.replayMatch(), session.actionCounts)
    session.recorder.advance()
    if (session.game.lastEvent !== previous && session.game.lastEvent)
      controls.animateExchange(session.game.lastEvent)
    controls.finishRun()
  }

  function restart() {
    session.book = emptyNotebook()
    session.game = session.freshGame(session.replayMatch())
    if (session.persistentSector)
      session.game = restoreArenaSector(session.game, session.sectorSnapshot)
    if (session.sourceHandoff) session.game = applyArenaHandoff(session.game, session.sourceHandoff)
    session.extendedNen.reset()
    controls.cancelRush()
    session.touchGuardHeld = false
    session.tierId = session.terrain.tierId
    session.plan = session.ship.plans.get(session.terrain.tierId)!
    session.position = session.terrain.spawns[0]
    session.agreed = session.terrain.spawns[0]
    session.jumpTo = session.terrain.pursuit ? session.playerSpaceId : session.terrain.id
    session.jumpAt = session.terrain.spawns[0]
    session.jumpHeading = facing(session.terrain.spawns[0], session.terrain.spawns[1])
    session.jumpPitch = 0
    session.started = false
    session.hatsuNote = null
    session.commandAnimation = null
    session.lesson = 0
    session.stats = { ...EMPTY_STATS }
    session.actionCounts = {}
    session.graded = false
    session.lastReplay = null
    session.solo = null
    session.practice = false
    session.recorder = new ArenaRecorder({
      setup: arenaSetup(session.terrain),
      doctrine: session.opponentDoctrine,
      difficulty: session.difficulty,
      match: session.replayMatch(),
      initialState: session.sourceHandoff || session.persistentSector ? session.game : undefined,
    })
    session.owed = 0
    session.last = 0
  }

  function resumeReplay(tick: number) {
    if (!session.lastReplay) return
    const branch = forkReplayAtTick(session.lastReplay, tick)
    session.book = branch.book
    session.game = branch.state
    controls.cancelRush()
    session.recorder = branch.recorder
    session.position = session.game.player.position
    session.agreed = session.game.player.position
    session.lastReplay = null
    session.solo = null
    session.practice = true
    session.graded = false
    session.started = false
    session.briefingOpen = false
    session.stats = { ...EMPTY_STATS }
    session.actionCounts = branch.actions
    session.jumpTo = session.terrain.pursuit ? session.playerSpaceId : session.terrain.id
    session.jumpAt = session.game.player.position
    session.jumpHeading = session.game.player.facing
    session.heading = session.game.player.facing
    session.jumpPitch = 0
  }

  function arenaHref(terrainId: string): string {
    const search = new SvelteURLSearchParams({ terrain: terrainId })
    if (session.selectedChallengeId) search.set('challenge', session.selectedChallengeId)
    if (session.missionId && terrainId === session.terrain.id)
      search.set('mission', session.missionId)
    search.set('doctrine', session.opponentDoctrine)
    search.set('difficulty', session.difficulty)
    search.set('format', session.formatId)
    search.set('opponent', session.opponentId)
    search.set('fighter', session.fighterId)
    search.set('enemy', session.opponentFighterId)
    return `?${search}`
  }

  function persistOptions() {
    window.history.replaceState(window.history.state, '', arenaHref(session.terrain.id))
  }

  function applyOptions() {
    session.objective = undefined
    session.arcade = undefined
    session.missionId = null
    const experience = resolveArenaExperience({
      formatId: session.formatId,
      opponentId: session.opponentId,
      doctrine: session.opponentDoctrine,
      difficulty: session.difficulty,
      history: typeof localStorage === 'undefined' ? [] : loadReplayLibrary(localStorage),
    })
    session.opponentDoctrine = experience.doctrine
    session.difficulty = experience.difficulty
    restart()
    persistOptions()
  }

  function prepareMatch() {
    if (!session.data.quickPlay)
      session.camera = cameraSettings(safeStorageGet(localStorage, CAMERA_KEY))
    const campaignPreset = ARENA_CAMPAIGN.find(({ id }) => id === session.missionId)
    const experience = resolveArenaExperience({
      formatId: session.formatId,
      opponentId: session.opponentId,
      doctrine: session.opponentDoctrine,
      difficulty: session.difficulty,
      history: loadReplayLibrary(localStorage),
      matchPreset: campaignPreset,
    })
    session.opponentDoctrine = experience.doctrine
    session.difficulty = experience.difficulty
    if (session.persistentSector) {
      session.sectorSnapshot = parseArenaSector(
        safeStorageGet(localStorage, ARENA_SECTOR_STORAGE_KEY),
      )
      const tourSimulation = loadTourSimulation(localStorage)
      if (tourSimulation) {
        session.sectorSnapshot = connectArenaSectorToTour(session.sectorSnapshot, tourSimulation)
      }
    }
    session.game = session.freshGame(session.replayMatch())
    if (session.persistentSector)
      session.game = restoreArenaSector(session.game, session.sectorSnapshot)
    session.recorder = new ArenaRecorder({
      setup: arenaSetup(session.terrain),
      doctrine: session.opponentDoctrine,
      difficulty: session.difficulty,
      match: session.replayMatch(),
      initialState: session.persistentSector ? session.game : undefined,
    })
    restoreHandoff()
  }

  function restoreHandoff() {
    session.sourceHandoff =
      session.objective || session.arcade || session.missionId
        ? null
        : consumeArenaHandoff(sessionStorage)
    if (session.sourceHandoff) {
      session.game = applyArenaHandoff(session.game, session.sourceHandoff)
      session.recorder = new ArenaRecorder({
        setup: arenaSetup(session.terrain),
        doctrine: session.opponentDoctrine,
        difficulty: session.difficulty,
        match: session.replayMatch(),
        initialState: session.game,
      })
    }
  }

  onMount(() => {
    prepareMatch()
    const sharedReplay = replayFromUrl(window.location.href, {
      chapter: session.data.spoilerFilter.limit,
      ...session.data.playable,
    })
    if (sharedReplay) {
      if (sharedReplay.setup.terrain.id !== session.terrain.id) {
        window.location.replace(replayArenaHref(window.location.href, sharedReplay))
        return
      }
      session.lastReplay = sharedReplay
      const restored = replayWithNotebook(sharedReplay)
      session.book = restored.book
      session.game = restored.state
      session.agreed = session.game.player.position
      session.position = session.game.player.position
      session.opponentDoctrine = sharedReplay.doctrine
      session.difficulty = sharedReplay.difficulty
      session.formatId = sharedReplay.match.formatId
      session.opponentId = sharedReplay.match.opponentId
      session.selectedChallengeId = sharedReplay.match.challengeId
      session.missionId = sharedReplay.match.missionId
      session.fighterId = sharedReplay.match.fighterId ?? session.fighterId
      session.opponentFighterId = sharedReplay.match.opponentFighterId ?? session.opponentFighterId
      session.stats = eventsFromReplay(sharedReplay).reduce(recordEvent, { ...EMPTY_STATS })
      session.graded = true
      session.practice = true
      session.objective = sharedReplay.match.objective
      session.arcade = sharedReplay.match.arcade
    }
    session.bestGrade = safeStorageGet(localStorage, 'black-whale:arena-best-grade')
    session.clashBindings = readBindings(localStorage)
    document.addEventListener('keydown', controls.onKeyDown, true)
    document.addEventListener('keyup', controls.onKeyUp, true)
    window.addEventListener('blur', controls.onKeyUp)
    session.frame = requestAnimationFrame(tick)
  })

  onDestroy(() => {
    if (typeof window === 'undefined') return
    document.removeEventListener('keydown', controls.onKeyDown, true)
    document.removeEventListener('keyup', controls.onKeyUp, true)
    window.removeEventListener('blur', controls.onKeyUp)
    session.view.detach()
    session.soundtrack.reset()
    cancelAnimationFrame(session.frame)
    window.clearTimeout(session.commandTimer)
  })

  return { arenaHref, applyOptions, restart, resumeReplay, persistOptions }
}
export type ArenaMatch = ReturnType<typeof createArenaMatch>
