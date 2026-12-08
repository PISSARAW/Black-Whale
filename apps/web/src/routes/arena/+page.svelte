<script lang="ts">
  import { onDestroy, onMount, untrack } from 'svelte'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import Seo from '$lib/components/Seo.svelte'
  import TourScene from '$lib/components/tour/TourScene.svelte'
  import TourModeFullscreen from '$lib/components/tour/TourModeFullscreen.svelte'
  import GameManualOverlay from '$lib/components/tour/GameManualOverlay.svelte'
  import ReplayPanel from '$lib/components/arena/ReplayPanel.svelte'
  import ArenaV3Panel from '$lib/components/arena/ArenaV3Panel.svelte'
  import ArenaHatsuFx from '$lib/components/arena/ArenaHatsuFx.svelte'
  import ArenaBriefing from '$lib/components/arena/ArenaBriefing.svelte'
  import ArenaSetupPanel from '$lib/components/arena/ArenaSetupPanel.svelte'
  import ArenaFightingControls from '$lib/components/arena/ArenaFightingControls.svelte'
  import ArenaNenDock from '$lib/components/arena/ArenaNenDock.svelte'
  import ArenaGyoSight from '$lib/components/arena/ArenaGyoSight.svelte'
  import ArenaDuelPresence from '$lib/components/arena/ArenaDuelPresence.svelte'
  import ArenaTrainingFeedback from '$lib/components/arena/ArenaTrainingFeedback.svelte'
  import ArenaSkillHunterBook from '$lib/components/arena/ArenaSkillHunterBook.svelte'
  import ArenaWoundStatus from '$lib/components/arena/ArenaWoundStatus.svelte'
  import {
    advanceArena,
    OPPONENT_DOCTRINES,
    type ArenaDifficulty,
    type OpponentDoctrine,
  } from '$lib/arena/ai'
  import { arenaHatsuEffect, worksInArena } from '$lib/arena/hatsu'
  import { arenaDefinition } from '$lib/arena/hatsu/contract'
  import { zoneFromPitch } from '$lib/arena/targeting'
  import { playArenaHatsu, playArenaImpact } from '$lib/arena/audio'
  import {
    difficultyLabel,
    EMPTY_STATS,
    gradeArena,
    recordEvent,
    type ArenaStats,
  } from '$lib/arena/progression'
  import { WAREHOUSE_SECTOR_ID, buildCombatTerrain } from '$lib/arena/terrain'
  import {
    ARENA_SECTOR_STORAGE_KEY,
    captureArenaSector,
    connectArenaSectorToTour,
    createArenaSectorSnapshot,
    parseArenaSector,
    restoreArenaSector,
    serializeArenaSector,
  } from '$lib/arena/sectorPersistence'
  import { arenaSectorSituation } from '$lib/arena/sectorTour'
  import { ARENA_CHALLENGES } from '$lib/arena/challenges/catalogue'
  import { evaluateChallenge, evaluateChallengeProgress } from '$lib/arena/challenges/evaluate'
  import type { ChallengeObjective } from '$lib/arena/challenges/types'
  import { ArenaRecorder } from '$lib/arena/replay/recorder'
  import type { ArenaReplay } from '$lib/arena/replay/types'
  import { serializeReplay } from '$lib/arena/replay/codec'
  import { replayFromUrl } from '$lib/arena/replay/share'
  import { eventsFromReplay, playReplay } from '$lib/arena/replay/player'
  import { forkReplayAtTick } from '$lib/arena/replay/branch'
  import { replayArenaHref } from '$lib/arena/replay/navigation'
  import { auraPercent } from '$lib/arena/controls'
  import { arenaFighter, arenaFighterColour, arenaFightingMove } from '$lib/arena/fighting'
  import { arenaBlinkyWorld } from '$lib/arena/blinkyWorld'
  import { handleArenaKey } from '$lib/arena/keyboard'
  import {
    arenaFormatGoal,
    reactionFor,
    reactionTime,
    type ArenaCombatMotion,
  } from '$lib/arena/presentation'
  import { resolveArenaExperience, type ArenaOpponentId } from '$lib/arena/experience'
  import { ARENA_CAMPAIGN } from '$lib/arena/campaign'
  import { ARENA_FORMATS, type ArenaFormatId } from '$lib/arena/formats'
  import { V3_OPPONENTS } from '$lib/arena/adaptation'
  import {
    applyArenaMatchRules,
    countArenaAction,
    initialArenaMatchState,
    type ArenaActionCounts,
  } from '$lib/arena/match'
  import { DEFAULT_REPLAY_MATCH, type ArenaReplayMatch } from '$lib/arena/replay/types'
  import { loadReplayLibrary } from '$lib/arena/replay/library'
  import { ARENA_MANUAL_CONTROLS } from '$lib/arena/manual'
  import { safeStorageGet, safeStorageSet } from '$lib/arena/storage'
  import { arenaPov } from '$lib/arena/pov'
  import { readAura } from '$lib/combat/perception'
  import { lineOfSightClear, STRIKE_RANGE } from '$lib/combat/resolve'
  import { combatReducer } from '$lib/combat/reducer'
  import { BODY_ZONES, type BodyZone, type CombatAction, type CombatEvent } from '$lib/combat/types'
  import { floorOf, theShip, crossingsOn, spaceAt } from '$lib/tour/blueprint'
  import { TIER5_PARCEL_ACTIVITY } from '$lib/tour/simulation/tier5Loop'
  import { loadTourSimulation, saveTourSimulation } from '$lib/tour/simulation/persistence'
  import { localizeHatsu } from '$lib/i18n/hatsu'
  import TourMinimapPanel from '$lib/components/tour/TourMinimapPanel.svelte'
  import { activeHatsu, closeHatsuGate, hatsuPanelOpen, openHatsuGate } from '$lib/nen/hatsuState'
  import { ModeNenState } from '$lib/nen/modeState.svelte'
  import type { Apparition } from '$lib/tour/apparitions'
  import type { Space, Structure, Vec2 } from '$lib/tour/types'
  import { reconcileWalk } from '$lib/arena/walkSync'
  import { blockerAt, distance, facing, isMovement, solidCentre } from '$lib/arena/sceneGeometry'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import './arena.css'
  import type { PageData } from './$types'
  import { arenaNen } from '$lib/nen/tourAdapters'
  import { isNenControlCode } from '$lib/nen/controls'
  import { detectWithEn } from '@black-whale/nen-engine'
  import type { NenTechniqueAction } from '@black-whale/nen-engine'
  import type { FighterId, MoveAction } from '$lib/fighting/types'
  import {
    createKeyboardMapper,
    controlKeyLabel,
    defaultBindings,
    readBindings,
    type ControlCommand,
  } from '$lib/fighting/fightInputBindings'
  import { arenaMoveSlot, createHeldDirection, type ArenaDirection } from '$lib/arena/moveSlot'
  import { standardNenCommand, type CommandAnimation } from '$lib/arena/nenCommands'
  import { comboCount } from '$lib/combat/moveChain'
  import { arenaSelfBody } from '$lib/arena/selfBody'
  import { arenaOpponentActor } from '$lib/arena/combatActors'
  import { arenaDuelPresence } from '$lib/arena/duelPresence'
  import { advanceArenaLesson, ARENA_LESSON_COUNT } from '$lib/arena/training'
  import { arenaJumpAction } from '$lib/arena/jump'
  import {
    arenaFootworkAvailable,
    arenaRushStep,
    RUSH_DURATION,
    RUSH_STOP_DISTANCE,
  } from '$lib/arena/rush'
  import { arenaImpactCamera } from '$lib/arena/impactCamera'
  import { ryuDistribution } from '$lib/combat/ryu'
  import {
    applyArenaHandoff,
    arenaReturnHref,
    consumeArenaHandoff,
    saveArenaHandoffResult,
    type ArenaHandoff,
  } from '$lib/arena/bridge'

  let { data }: { data: PageData } = $props()

  const DT = 1 / 60
  const ship = theShip()
  const terrain = untrack(() => buildCombatTerrain(data.terrainId))
  const persistentSector = terrain.id === WAREHOUSE_SECTOR_ID
  let plan = $state(ship.plans.get(terrain.tierId)!)
  let ground = $derived(floorOf(terrain.space, plan.tier))

  let game = $state.raw(freshGame())
  let started = $state(false)
  let briefingOpen = $state(true)
  let manualOpen = $state(false)
  type ArenaPanel = 'map' | 'status' | 'ryu' | 'keys' | 'match'
  let arenaPanel = $state<ArenaPanel | null>(null)
  let position = $state<Vec2>(terrain.spawns[0])
  let heading = $state(0)
  let lookPitch = $state(0)
  let aimedSolidAt = $state<Structure | null>(null)
  let currentSpace = $state<Space | null>(null)
  let engaged = $state(false)
  let touch = $state(false)
  let tierId = $state(terrain.tierId)
  let sectorSnapshot = $state(createArenaSectorSnapshot())

  const nameOf = (entity: Space | { name: string; nameFr: string } | undefined) => {
    if (!entity) return ''
    return $locale === 'fr' ? entity.nameFr : entity.name
  }

  function selectTier(id: string) {
    if (id !== terrain.tierId) return
    tierId = id
    const newPlan = ship.plans.get(id)
    if (newPlan) plan = newPlan
  }

  const crossings = $derived(crossingsOn(ship, tierId))
  const decks = $derived(
    ship.decks.map((tier) => ({
      id: tier.id,
      label: nameOf(tier),
      active: tier.id === tierId,
    })),
  )
  let jumpTo = $state<string | null>(terrain.id)
  let jumpAt = $state<Vec2 | null>(terrain.spawns[0])
  let jumpHeading = $state<number | null>(facing(terrain.spawns[0], terrain.spawns[1]))
  let jumpPitch = $state<number | null>(null)
  let agreed: Vec2 = terrain.spawns[0]
  let frame = 0
  let owed = 0
  let last = 0
  let playerMotion = $state<ArenaCombatMotion>('idle')
  let opponentMotion = $state<ArenaCombatMotion>('idle')
  let eventVisible = $state(false)
  let playerMotionSeq = 0
  let opponentMotionSeq = 0
  let commandAnimation = $state<CommandAnimation | null>(null)
  const heldDirection = createHeldDirection()
  const clashKeyboard = createKeyboardMapper()
  let clashBindings = $state(defaultBindings())
  let clashAuraHeld = false
  let clashGuardHeld = false
  let touchGuardHeld = false
  let rushTime = $state(0)
  let rushAttack = false
  let moveDirection = $state<ArenaDirection>(null)
  let commandAnimationSeq = $state(0)
  let hatsuAnimationSeq = $state(0)
  let lesson = $state(0)

  const initialDoctrine = untrack(() => data.doctrine)
  const initialDifficulty = untrack(() => data.difficulty)
  const initialChallengeId = untrack(() => data.challengeId)
  const initialFormatId = untrack(() => data.formatId)
  const initialOpponentId = untrack(() => data.opponentId)
  const initialMissionId = untrack(() => data.missionId)
  const initialFighterId = untrack(() => data.fighterId)
  const initialOpponentFighterId = untrack(() => data.opponentFighterId)

  let opponentDoctrine = $state<OpponentDoctrine>(initialDoctrine)
  let difficulty = $state<ArenaDifficulty>(initialDifficulty)
  let formatId = $state<ArenaFormatId>(initialFormatId)
  let opponentId = $state<ArenaOpponentId>(initialOpponentId)
  let fighterId = $state<FighterId>(initialFighterId)
  let opponentFighterId = $state<FighterId>(initialOpponentFighterId)
  let recorder = new ArenaRecorder({
    setup: combatSetup(),
    doctrine: initialDoctrine,
    difficulty: initialDifficulty,
    match: {
      ...DEFAULT_REPLAY_MATCH,
      formatId: initialFormatId,
      opponentId: initialOpponentId,
      challengeId: initialChallengeId,
      missionId: initialMissionId,
      fighterId: initialFighterId,
      opponentFighterId: initialOpponentFighterId,
    },
  })
  let lastReplay = $state<ArenaReplay | null>(null)
  let stats = $state<ArenaStats>({ ...EMPTY_STATS })
  let actionCounts = $state<ArenaActionCounts>({})
  let bestGrade = $state<string | null>(null)
  let graded = $state(false)
  let selectedChallengeId = $state<string | null>(initialChallengeId)
  let sourceHandoff = $state<ArenaHandoff | null>(null)
  let returnHref = $derived(arenaReturnHref(sourceHandoff))
  let missionId = $state<string | null>(initialMissionId)
  let replayOrigin = $state<'local' | 'shared' | null>(null)

  function toggleArenaPanel(panel: ArenaPanel) {
    arenaPanel = arenaPanel === panel ? null : panel
    window.setTimeout(() => document.exitPointerLock?.(), 0)
  }

  function returnLabel(): string {
    if (sourceHandoff?.sourceMode === 'INFILTRATION')
      return $locale === 'fr' ? "Retourner à l'infiltration" : 'Return to infiltration'
    if (sourceHandoff?.sourceMode === 'INVESTIGATION')
      return $locale === 'fr' ? "Retourner à l'enquête" : 'Return to investigation'
    return $locale === 'fr' ? 'Retourner à la traque' : 'Return to the hunt'
  }
  // eslint-disable-next-line svelte/prefer-svelte-reactivity
  const motionTimers = new Set<number>()

  let pov = $derived(arenaPov(game, 'player'))
  let reading = $derived(readAura(pov.player, pov.opponent))
  let carriedHatsu = $derived($activeHatsu ? localizeHatsu($activeHatsu, $locale) : null)
  let hatsuEffect = $derived(arenaHatsuEffect($activeHatsu))
  let hatsuDefinition = $derived(arenaDefinition($activeHatsu))
  const playerAt = $derived(game.player.position)
  const opponentAt = $derived(game.opponent.position)
  const visibleOpponentAt = $derived(
    lineOfSightClear(terrain.walls, playerAt, opponentAt) ? opponentAt : null,
  )
  const opponentVisible = $derived(visibleOpponentAt !== null)
  const opponentGap = $derived(distance(playerAt, opponentAt))
  const inRange = $derived(opponentVisible && opponentGap <= STRIKE_RANGE)
  const rushAvailable = $derived(
    opponentGap > RUSH_STOP_DISTANCE && arenaFootworkAvailable(game.player),
  )
  let hideOpponentIntent = $derived(replayMatch().bossRule === 'no-visible-intent')
  let aimedZone = $derived(zoneFromPitch(lookPitch))
  const extendedNen = new ModeNenState()
  let playerNen = $derived({
    ...arenaNen(game.player),
    en: extendedNen.value.en,
    shu: extendedNen.value.shu,
    on: extendedNen.value.on,
  })
  let opponentNen = $derived(arenaNen(pov.opponent))
  let sensedOpponent = $derived(
    !opponentVisible &&
      playerNen.en !== null &&
      detectWithEn({ at: position, nen: playerNen }, [
        { id: 'arena-opponent', at: game.opponent.position },
      ]).length > 0,
  )
  let playerFighter = $derived(arenaFighter(fighterId))
  let opponentFighter = $derived(arenaFighter(opponentFighterId))
  let playerSpaceId = $derived(spaceAt(plan, game.player.position)?.id ?? terrain.id)
  let opponentSpaceId = $derived(spaceAt(plan, game.opponent.position)?.id ?? terrain.id)
  let sectorReturnHref = $derived(
    persistentSector
      ? $link(
          `/tour?world=${sectorSnapshot.simulation.mode === 'FREE_LIFE' ? 'free' : 'alternative'}&space=${playerSpaceId}`,
        )
      : null,
  )
  let opponentPresence = $derived(
    arenaDuelPresence({
      state: pov,
      subject: 'opponent',
      fighterId: opponentFighterId,
      motion: opponentMotion,
    }),
  )
  let opponentActor = $derived<Apparition[]>([
    arenaOpponentActor({
      fighter: opponentFighter,
      state: game.opponent,
      motion: opponentMotion,
      intentVisible: !hideOpponentIntent && Boolean(pov.opponent.intent),
      ground,
      spaceId: opponentSpaceId,
      tierId: terrain.tierId,
      colour: arenaFighterColour(opponentFighterId),
      nen: opponentNen,
      expression: opponentPresence.expression,
      heading: facing(game.opponent.position, game.player.position) + Math.PI,
    }),
  ])
  let selfActor = $derived(
    arenaSelfBody({
      fighter: playerFighter,
      state: game.player,
      motion: playerMotion,
      at: position,
      heading,
      place: {
        spaceId: playerSpaceId,
        tierId: terrain.tierId,
        ground: ground + game.player.height,
      },
      perspective: 'third-person',
      nen: playerNen,
    }),
  )
  let opponentWalls = $derived(blockerAt(game.opponent.position, opponentSpaceId))
  let selectedChallenge = $derived(
    ARENA_CHALLENGES.find((challenge) => challenge.id === selectedChallengeId) ?? null,
  )
  let activeFormat = $derived(ARENA_FORMATS.find(({ id }) => id === formatId) ?? ARENA_FORMATS[0])
  let activeOpponentProfile = $derived(V3_OPPONENTS.find(({ id }) => id === opponentId) ?? null)
  let opponentDisplayName = $derived(opponentFighter.name)
  let remainingSeconds = $derived(
    activeFormat.timeLimit === null ? null : Math.max(0, activeFormat.timeLimit - game.clock),
  )
  let waitingForRequiredAction = $derived(
    Boolean(
      activeFormat.requiredAction &&
      game.player.score >= activeFormat.scoreToWin &&
      !actionCounts[activeFormat.requiredAction],
    ),
  )
  let challengeResult = $derived(
    selectedChallenge && lastReplay ? evaluateChallenge(selectedChallenge, lastReplay) : null,
  )
  let challengeProgress = $derived(
    selectedChallenge
      ? evaluateChallengeProgress(selectedChallenge, { state: game, actions: actionCounts, stats })
      : null,
  )
  let detailedRyu = $derived(ryuDistribution(game.player))
  let sceneWorld = $derived(arenaBlinkyWorld(game))
  let sectorLead = $derived(
    sectorSnapshot.simulation.activities[TIER5_PARCEL_ACTIVITY]?.stage ?? 'UNNOTICED',
  )
  let sectorSituation = $derived(arenaSectorSituation(sectorSnapshot))

  function objectiveLabel(objective: ChallengeObjective): string {
    if (objective.kind === 'win') return $t.arena.ui.objective.win
    if (objective.kind === 'accuracy')
      return `${$t.arena.ui.objective.accuracy} ≥ ${Math.round(objective.minimum * 100)}%`
    if (objective.kind === 'aura') return `${$t.arena.ui.objective.aura} ≥ ${objective.minimum}`
    if (objective.kind === 'blocks') return `${$t.arena.ui.objective.blocks} × ${objective.count}`
    return `${$t.arena.ui.objective.use} ${objective.action} × ${objective.count}`
  }

  function sectorResolutionLabel(): string {
    const resolution = sectorSnapshot.lastResolution
    if (resolution === 'controlled')
      return $locale === 'fr' ? 'Secteur sous contrôle' : 'Sector under control'
    if (resolution === 'exposed')
      return $locale === 'fr' ? 'Victoire, mais couverture perdue' : 'Victory, but cover blown'
    if (resolution === 'intercepted')
      return $locale === 'fr' ? 'Interception de la sécurité' : 'Security intervention'
    return $locale === 'fr' ? 'Hisoka conserve le secteur' : 'Hisoka holds the sector'
  }

  function freshGame(
    match: ArenaReplayMatch = {
      ...DEFAULT_REPLAY_MATCH,
      formatId: data.formatId,
      opponentId: data.opponentId,
      challengeId: data.challengeId,
      missionId: data.missionId,
      fighterId: data.fighterId,
      opponentFighterId: data.opponentFighterId,
    },
  ) {
    return initialArenaMatchState(combatSetup(), match)
  }

  function replayMatch(): ArenaReplayMatch {
    return {
      formatId,
      opponentId,
      challengeId: selectedChallengeId,
      missionId,
      bossRule: activeOpponentProfile?.bossRule ?? null,
      fighterId,
      opponentFighterId,
      nenRules: 'clash',
    }
  }

  function combatSetup() {
    return {
      playerAt: terrain.spawns[0],
      opponentAt: terrain.spawns[1],
      terrain: { id: terrain.id, footprint: terrain.footprint, walls: terrain.walls },
      context: persistentSector ? ('CLANDESTINE' as const) : ('REGULATED' as const),
    }
  }

  function send(action: CombatAction): boolean {
    if (briefingOpen || manualOpen || arenaPanel || game.outcome !== 'playing') return false
    if (action.type !== 'FACE') started = true
    const previousGame = game
    const previous = game.lastEvent
    const reduced = combatReducer(game, action)
    const accepted =
      action.type === 'TICK'
        ? reduced !== previousGame
        : reduced[action.side] !== previousGame[action.side] ||
          reduced.outcome !== previousGame.outcome
    if (!accepted) return false
    if (action.type !== 'TICK') {
      actionCounts = countArenaAction(actionCounts, action)
      recorder.record(action)
    }
    game = applyArenaMatchRules(reduced, replayMatch(), actionCounts)
    lesson = advanceArenaLesson({ lesson, action, before: previousGame, after: game })
    if (game.lastEvent !== previous && game.lastEvent) animateExchange(game.lastEvent)
    finishRun()
    return true
  }

  function command(action: CombatAction, animation: CommandAnimation): boolean {
    const previousPlayer = game.player
    send(action)
    const accepted = game.player !== previousPlayer
    if (accepted) animateCommand(animation)
    return accepted
  }

  function useStandardNen(action: NenTechniqueAction) {
    const nen = standardNenCommand(action, game.player)
    if (nen === 'extended') return extendedNen.use(action)
    return nen ? command(nen.action, nen.animation) : undefined
  }

  function setZone(zone: BodyZone) {
    command({ type: 'RYU', side: 'player', guard: zone }, `zone-${zone}`)
  }

  function strike() {
    fightingMove('light')
  }

  function fightingMove(action: MoveAction) {
    if (action === 'light' && (rushTime > 0 || beginAttackApproach())) {
      rushAttack = true
      return
    }
    cancelRush()
    const slot = arenaMoveSlot({
      fighterId,
      action,
      direction: heldDirection.current(),
      aimed: aimedZone,
      airborne: game.player.height > 0,
    })
    command(
      arenaFightingMove({
        side: 'player',
        fighterId,
        slot,
        position: game.player.position,
        heading: opponentVisible ? facing(playerAt, opponentAt) : heading,
        targetObject: aimedSolidAt
          ? { id: aimedSolidAt.id, position: solidCentre(aimedSolidAt) }
          : undefined,
      }),
      'strike',
    )
  }

  function jump() {
    cancelRush()
    send(arenaJumpAction(heldDirection.vector(heading)))
  }

  function gatherKo() {
    const zone = aimedZone === 'legs' ? 'legs' : 'arms'
    command({ type: 'KO', side: 'player', zone }, 'ko')
  }

  function guard() {
    cancelRush()
    command({ type: 'GUARD', side: 'player' }, 'ken')
  }

  function feint() {
    command({ type: 'FEINT', side: 'player', zone: game.player.guard }, 'in')
  }

  function evade(side: -1 | 1) {
    const vector: Vec2 = [Math.cos(heading) * side, -Math.sin(heading) * side]
    command({ type: 'EVADE', side: 'player', vector }, 'ken')
  }

  function spatialEvade() {
    cancelRush()
    command({ type: 'EVADE', side: 'player', vector: heldDirection.vector(heading, 'back') }, 'ken')
  }

  function cancelRush() {
    rushTime = 0
    rushAttack = false
  }

  function rush(): boolean {
    if (briefingOpen || manualOpen || arenaPanel || !rushAvailable || rushTime > 0) return false
    if (game.outcome !== 'playing' || game.hitstop > 0) return false
    rushTime = RUSH_DURATION
    started = true
    return true
  }

  function beginAttackApproach(): boolean {
    return (
      opponentVisible && !aimedSolidAt && opponentGap > STRIKE_RANGE && opponentGap <= 6 && rush()
    )
  }

  function advanceRush() {
    if (rushTime <= 0) return
    if (opponentGap <= RUSH_STOP_DISTANCE + 0.001) {
      const attack = rushAttack
      cancelRush()
      if (attack) strike()
      return
    }
    const next = arenaRushStep(game, DT)
    if (!next || !send({ type: 'SYNC_POSITION', side: 'player', position: next })) {
      cancelRush()
      return
    }
    rushTime = Math.max(0, rushTime - DT)
    if (rushTime === 0) cancelRush()
  }

  function togglePause() {
    arenaPanel = null
    manualOpen = !manualOpen
    document.exitPointerLock?.()
  }

  function castHatsu() {
    if (!hatsuEffect) {
      hatsuPanelOpen.set(true)
      return
    }
    if (
      (carriedHatsu?.id === 'parallel-future' || carriedHatsu?.id === 'rihan-predator') &&
      (game.player.hatsuPreparation?.id !== carriedHatsu.id ||
        (carriedHatsu.id === 'rihan-predator' && game.player.hatsuPreparation.observations < 3))
    ) {
      command({ type: 'PREPARE_HATSU', side: 'player', hatsuId: carriedHatsu.id }, 'hatsu')
      return
    }
    const accepted = command(
      {
        type: 'HATSU',
        side: 'player',
        effect: hatsuEffect,
        zone: aimedZone,
        hatsuId: carriedHatsu?.id,
        cost: hatsuDefinition?.cost,
        targetAt:
          carriedHatsu?.id === 'bungee-gum' && aimedSolidAt ? solidCentre(aimedSolidAt) : undefined,
      },
      'hatsu',
    )
    if (accepted) {
      hatsuAnimationSeq += 1
      playArenaHatsu(hatsuEffect, $activeHatsu)
    }
  }

  function toggleOn() {
    useStandardNen({
      type: 'ON',
      on: !playerNen.on,
      distribution: { hands: 0.45, torso: 0.35, feet: 0.2 },
    })
  }

  function useClashCommand(event: KeyboardEvent, active: boolean): boolean {
    const control = clashKeyboard.key(event, active, clashBindings)
    if (control === 'p') {
      if (active && !event.repeat && !briefingOpen) togglePause()
      return true
    }
    if (!control?.startsWith('direct:')) return false
    if (
      [
        'direct:playerLeft',
        'direct:playerRight',
        'direct:playerJump',
        'direct:playerDown',
      ].includes(control)
    )
      return false
    if (!active) {
      if (control === 'direct:playerAura') {
        clashAuraHeld = false
        useStandardNen({ type: 'TEN' })
      } else if (control === 'direct:playerGuard') clashGuardHeld = false
      return true
    }
    if (manualOpen || briefingOpen || arenaPanel || game.outcome !== 'playing') return true
    if (event.repeat) return true

    if (control === 'direct:playerGuard') {
      clashGuardHeld = true
      if (clashAuraHeld) gatherKo()
      else guard()
    } else if (control === 'direct:playerLight') fightingMove('light')
    else if (control === 'direct:playerHeavy') fightingMove('heavy')
    else if (control === 'direct:playerSpecial') fightingMove('special')
    else if (control === 'direct:playerThrow') fightingMove('throw')
    else if (control === 'direct:playerFinisher') fightingMove('finisher')
    else if (control === 'direct:playerAura') {
      clashAuraHeld = true
      if (clashGuardHeld) gatherKo()
      else useStandardNen({ type: 'REN' })
    } else if (control === 'direct:playerContext') castHatsu()
    else if (control === 'direct:playerOn') toggleOn()
    else if (control === 'direct:nen:playerLight')
      useStandardNen({ type: 'EN', radius: playerNen.en ? null : 8 })
    else if (control === 'direct:nen:playerHeavy')
      useStandardNen({ type: 'IN', on: !game.player.in })
    else if (control === 'direct:nen:playerSpecial' && aimedSolidAt)
      useStandardNen({
        type: 'SHU',
        objectId: aimedSolidAt.id,
        on: !playerNen.shu.includes(aimedSolidAt.id),
      })
    else if (control === 'direct:nen:playerFinisher')
      useStandardNen({ type: 'GYO', on: !game.player.gyo })
    else if (control === 'direct:nen:playerContext')
      useStandardNen({ type: 'KEN', on: !game.player.ken })
    else if (control === 'direct:nen:playerAura') useStandardNen({ type: 'ZETSU' })
    else if (control === 'direct:nen:playerKameo') setZone('head')
    else if (control === 'direct:nen:playerProjectile') setZone('torso')
    else if (control === 'direct:nen:playerThrow') setZone('arms')
    else if (control === 'direct:nen:playerBurst') setZone('legs')
    return true
  }

  function useArenaSpatialCommand(event: KeyboardEvent, active: boolean): boolean {
    if (!['KeyX', 'KeyR', 'KeyF'].includes(event.code)) return false
    if (!active || event.repeat) return true
    if (manualOpen || briefingOpen || arenaPanel || game.outcome !== 'playing') return true
    if (event.code === 'KeyX') jump()
    else if (event.code === 'KeyR') spatialEvade()
    else rush()
    return true
  }

  function clashKey(command: ControlCommand): string {
    return controlKeyLabel(clashBindings[command], $locale)
  }

  function onKeyDown(event: KeyboardEvent) {
    heldDirection.down(event.code)
    moveDirection = heldDirection.current()
    if (useArenaSpatialCommand(event, true) || useClashCommand(event, true)) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    handleArenaKey(event, {
      blocked: () => manualOpen || briefingOpen || Boolean(arenaPanel),
      panelOpen: () => Boolean(arenaPanel),
      closePanel: () => (arenaPanel = null),
      toggleManual: () => {
        arenaPanel = null
        manualOpen = !manualOpen
      },
      start: () => (started = true),
      nenKey: isNenControlCode,
      movementKey: isMovement,
    })
  }

  function onKeyUp(event: KeyboardEvent | FocusEvent) {
    if ('code' in event) {
      heldDirection.up(event.code)
      if (useArenaSpatialCommand(event, false) || useClashCommand(event, false)) {
        event.preventDefault()
        event.stopPropagation()
      }
    } else {
      heldDirection.clear()
      clashKeyboard.clear()
      clashAuraHeld = false
      clashGuardHeld = false
      touchGuardHeld = false
    }
    moveDirection = heldDirection.current()
  }

  function reportWalk() {
    if (briefingOpen || manualOpen || arenaPanel || game.outcome !== 'playing') return
    const frame = { camera: [position[0], position[1]] as Vec2, heading, state: game, agreed }
    const correction = reconcileWalk(frame, (action) => {
      send(action)
      return game
    })
    agreed = [game.player.position[0], game.player.position[1]]
    if (!correction) return
    position = [correction[0], correction[1]]
    jumpTo = terrain.id
    jumpAt = position
    jumpHeading = heading
    jumpPitch = lookPitch
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const elapsed = last === 0 ? 0 : (now - last) / 1000
    last = now
    owed = Math.min(owed + elapsed, 0.2)
    if (briefingOpen || manualOpen || arenaPanel) {
      if (rushTime > 0) cancelRush()
      owed = 0
      return
    }
    reportWalk()
    if (!started) {
      owed = 0
      return
    }
    while (owed >= DT && game.outcome === 'playing') {
      owed -= DT
      advanceRush()
      if ((touchGuardHeld || (clashGuardHeld && !clashAuraHeld)) && game.player.guardWindow <= DT) {
        send({ type: 'GUARD', side: 'player' })
      }
      const previous = game.lastEvent
      game = advanceArena(game, DT, {
        doctrine: opponentDoctrine,
        difficulty,
        fighterId: opponentFighterId,
      })
      game = applyArenaMatchRules(game, replayMatch(), actionCounts)
      recorder.advance()
      if (game.lastEvent !== previous && game.lastEvent) animateExchange(game.lastEvent)
      finishRun()
    }
  }

  function restart() {
    game = freshGame(replayMatch())
    if (persistentSector) game = restoreArenaSector(game, sectorSnapshot)
    if (sourceHandoff) game = applyArenaHandoff(game, sourceHandoff)
    extendedNen.reset()
    cancelRush()
    touchGuardHeld = false
    tierId = terrain.tierId
    plan = ship.plans.get(terrain.tierId)!
    position = terrain.spawns[0]
    agreed = terrain.spawns[0]
    jumpTo = terrain.id
    jumpAt = terrain.spawns[0]
    jumpHeading = facing(terrain.spawns[0], terrain.spawns[1])
    started = false
    playerMotion = 'idle'
    opponentMotion = 'idle'
    eventVisible = false
    commandAnimation = null
    lesson = 0
    stats = { ...EMPTY_STATS }
    actionCounts = {}
    graded = false
    lastReplay = null
    replayOrigin = null
    recorder = new ArenaRecorder({
      setup: combatSetup(),
      doctrine: opponentDoctrine,
      difficulty,
      match: replayMatch(),
      initialState: sourceHandoff || persistentSector ? game : undefined,
    })
    owed = 0
    last = 0
  }

  function resumeReplay(tick: number) {
    if (!lastReplay) return
    const branch = forkReplayAtTick(lastReplay, tick)
    game = branch.state
    cancelRush()
    recorder = branch.recorder
    position = game.player.position
    agreed = game.player.position
    lastReplay = null
    replayOrigin = null
    graded = false
    started = false
    briefingOpen = false
    stats = { ...EMPTY_STATS }
    actionCounts = branch.actions
    jumpTo = terrain.id
    jumpAt = game.player.position
    jumpHeading = game.player.facing
    heading = game.player.facing
    jumpPitch = 0
  }

  function animateExchange(event: CombatEvent) {
    eventVisible = true
    later(() => (eventVisible = false), 1_800)
    stats = recordEvent(stats, event)
    playArenaImpact(event.impact)
    const defenderMotion = reactionFor(event.impact)
    if (event.attacker === 'player') {
      playPlayer('attack', 280)
      if (defenderMotion !== 'idle') playOpponent(defenderMotion, reactionTime(event.impact))
      return
    }
    playOpponent('attack', 320)
    if (defenderMotion !== 'idle') playPlayer(defenderMotion, reactionTime(event.impact))
  }

  function finishRun() {
    if (graded || game.outcome === 'playing') return
    arenaPanel = null
    graded = true
    lastReplay = recorder.finish(game)
    replayOrigin = 'local'
    if (persistentSector) {
      sectorSnapshot = captureArenaSector(game, sectorSnapshot, playerSpaceId)
      safeStorageSet(localStorage, ARENA_SECTOR_STORAGE_KEY, serializeArenaSector(sectorSnapshot))
      saveTourSimulation(localStorage, sectorSnapshot.simulation)
    }
    if (sourceHandoff) saveArenaHandoffResult(sessionStorage, sourceHandoff.id, game)
    safeStorageSet(sessionStorage, 'black-whale:arena-last-replay', serializeReplay(lastReplay))
    const grade = gradeArena(stats, game.outcome === 'won', game.player.aura)
    const order = ['C', 'B', 'A', 'S']
    if (!bestGrade || order.indexOf(grade) > order.indexOf(bestGrade)) {
      bestGrade = grade
      safeStorageSet(localStorage, 'black-whale:arena-best-grade', grade)
    }
  }

  function playPlayer(motion: ArenaCombatMotion, duration: number) {
    const sequence = ++playerMotionSeq
    playerMotion = motion
    later(() => {
      if (sequence === playerMotionSeq) playerMotion = 'idle'
    }, duration)
  }

  function playOpponent(motion: ArenaCombatMotion, duration: number) {
    const sequence = ++opponentMotionSeq
    opponentMotion = motion
    later(() => {
      if (sequence === opponentMotionSeq) opponentMotion = 'idle'
    }, duration)
  }

  function animateCommand(animation: CommandAnimation) {
    const sequence = ++commandAnimationSeq
    commandAnimation = animation
    later(
      () => {
        if (sequence === commandAnimationSeq) commandAnimation = null
      },
      animation === 'ko' ? 850 : 620,
    )
  }

  function commandGroup(animation: CommandAnimation | null): string | null {
    if (!animation) return null
    if (animation.startsWith('zone-') || animation.startsWith('ryu-')) return 'ryu'
    if (animation === 'ten' || animation === 'ren' || animation === 'zetsu') return 'mode'
    return animation
  }

  function commandLabel(animation: CommandAnimation): string {
    if (animation.startsWith('zone-')) {
      const zone = animation.slice(5) as BodyZone
      return `Ryu · ${$t.arena.zone[zone]}`
    }
    if (animation === 'ryu-up') return `Ryu · ${Math.round(game.player.attackShare * 100)}% ATK`
    if (animation === 'ryu-down')
      return `Ryu · ${Math.round(100 - game.player.attackShare * 100)}% DEF`
    return animation.toUpperCase()
  }

  function later(callback: () => void, delay: number) {
    const timer = window.setTimeout(() => {
      motionTimers.delete(timer)
      callback()
    }, delay)
    motionTimers.add(timer)
  }

  function arenaHref(terrainId: string): string {
    const search = new SvelteURLSearchParams({ terrain: terrainId })
    if (selectedChallengeId) search.set('challenge', selectedChallengeId)
    if (missionId && terrainId === terrain.id) search.set('mission', missionId)
    search.set('doctrine', opponentDoctrine)
    search.set('difficulty', difficulty)
    search.set('format', formatId)
    search.set('opponent', opponentId)
    search.set('fighter', fighterId)
    search.set('enemy', opponentFighterId)
    return `?${search}`
  }

  function persistOptions() {
    window.history.replaceState(window.history.state, '', arenaHref(terrain.id))
  }

  function applyOptions() {
    missionId = null
    const experience = resolveArenaExperience({
      formatId,
      opponentId,
      doctrine: opponentDoctrine,
      difficulty,
      history: typeof localStorage === 'undefined' ? [] : loadReplayLibrary(localStorage),
    })
    opponentDoctrine = experience.doctrine
    difficulty = experience.difficulty
    restart()
    persistOptions()
  }

  onMount(() => {
    const campaignPreset = ARENA_CAMPAIGN.find(({ id }) => id === missionId)
    const experience = resolveArenaExperience({
      formatId,
      opponentId,
      doctrine: opponentDoctrine,
      difficulty,
      history: loadReplayLibrary(localStorage),
      matchPreset: campaignPreset,
    })
    opponentDoctrine = experience.doctrine
    difficulty = experience.difficulty
    if (persistentSector) {
      sectorSnapshot = parseArenaSector(safeStorageGet(localStorage, ARENA_SECTOR_STORAGE_KEY))
      const tourSimulation = loadTourSimulation(localStorage)
      if (tourSimulation) {
        sectorSnapshot = connectArenaSectorToTour(sectorSnapshot, tourSimulation)
      }
    }
    game = freshGame(replayMatch())
    if (persistentSector) game = restoreArenaSector(game, sectorSnapshot)
    recorder = new ArenaRecorder({
      setup: combatSetup(),
      doctrine: opponentDoctrine,
      difficulty,
      match: replayMatch(),
      initialState: persistentSector ? game : undefined,
    })
    sourceHandoff = consumeArenaHandoff(sessionStorage)
    if (sourceHandoff) {
      game = applyArenaHandoff(game, sourceHandoff)
      recorder = new ArenaRecorder({
        setup: combatSetup(),
        doctrine: opponentDoctrine,
        difficulty,
        match: replayMatch(),
        initialState: game,
      })
    }
    const sharedReplay = replayFromUrl(window.location.href, {
      chapter: data.spoilerFilter.limit,
      ...data.playable,
    })
    if (sharedReplay) {
      if (sharedReplay.setup.terrain.id !== terrain.id) {
        window.location.replace(replayArenaHref(window.location.href, sharedReplay))
        return
      }
      lastReplay = sharedReplay
      game = playReplay(sharedReplay).state
      agreed = game.player.position
      position = game.player.position
      opponentDoctrine = sharedReplay.doctrine
      difficulty = sharedReplay.difficulty
      formatId = sharedReplay.match.formatId
      opponentId = sharedReplay.match.opponentId
      selectedChallengeId = sharedReplay.match.challengeId
      missionId = sharedReplay.match.missionId
      fighterId = sharedReplay.match.fighterId ?? fighterId
      opponentFighterId = sharedReplay.match.opponentFighterId ?? opponentFighterId
      stats = eventsFromReplay(sharedReplay).reduce(recordEvent, { ...EMPTY_STATS })
      graded = true
      replayOrigin = 'shared'
    }
    bestGrade = safeStorageGet(localStorage, 'black-whale:arena-best-grade')
    clashBindings = readBindings(localStorage)
    openHatsuGate({
      admits: worksInArena,
      reason:
        $locale === 'fr'
          ? 'Arena ne propose que les Hatsu dont les règles s’appliquent à un duel direct.'
          : 'Arena only offers Hatsu whose rules apply to a direct duel.',
    })
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('keyup', onKeyUp, true)
    window.addEventListener('blur', onKeyUp)
    frame = requestAnimationFrame(tick)
  })

  onDestroy(() => {
    if (typeof window === 'undefined') return
    document.removeEventListener('keydown', onKeyDown, true)
    document.removeEventListener('keyup', onKeyUp, true)
    window.removeEventListener('blur', onKeyUp)
    cancelAnimationFrame(frame)
    for (const timer of motionTimers) window.clearTimeout(timer)
    closeHatsuGate()
  })
</script>

<Seo
  title={`${$t.arena.title} — ${nameOf(terrain.space)}`}
  description={$t.arena.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.arena.breadcrumb, path: $link('/arena') },
  ])}
/>

<div
  class="arena-world"
  class:player-empowered={game.player.empowered > 0}
  class:opponent-bound={opponentVisible && game.opponent.bound > 0}
>
  <TourModeFullscreen />
  {#if arenaPanel === 'map'}
    <div
      class="arena-map-panel"
      role="dialog"
      aria-label={$locale === 'fr' ? 'Plan du navire' : 'Ship map'}
    >
      <header>
        <strong>{$locale === 'fr' ? 'Plan du navire' : 'Ship map'}</strong>
        <button type="button" onclick={() => (arenaPanel = null)} aria-label={$t.tour.plan.close}
          >×</button
        >
      </header>
      <TourMinimapPanel
        {plan}
        {position}
        {heading}
        currentSpaceId={currentSpace?.id ?? null}
        {decks}
        {crossings}
        {nameOf}
        marker={visibleOpponentAt
          ? { at: visibleOpponentAt, label: opponentDisplayName }
          : undefined}
        onSelectDeck={selectTier}
      />
    </div>
  {/if}
  <h1 class="sr-only">{$t.arena.title}</h1>

  {#if briefingOpen}
    <ArenaBriefing
      goal={arenaFormatGoal(activeFormat, $locale === 'fr')}
      sector={persistentSector ? sectorSituation : null}
      french={$locale === 'fr'}
      onStart={() => (briefingOpen = false)}
    />
  {/if}
  <TourScene
    {ship}
    bind:tierId
    bind:position
    bind:heading
    bind:lookPitch
    bind:aimedSolidAt
    bind:currentSpace
    bind:engaged
    bind:touch
    bind:jumpTo
    bind:jumpAt
    bind:jumpHeading
    bind:jumpPitch
    world={sceneWorld}
    nen={playerNen}
    keyboardNen={false}
    paceMultiplier={1.55}
    movementDisabled={rushTime > 0 || game.hitstop > 0 || !arenaFootworkAvailable(game.player)}
    thirdPerson={{
      target: game.opponent.position,
      distance: 3.6,
      shoulder: 0.48,
      lockOn: true,
    }}
    inputDisabled={briefingOpen || manualOpen || arenaPanel !== null || game.outcome !== 'playing'}
    eyeHeightOffset={game.player.height}
    cameraImpulse={arenaImpactCamera(game)}
    onNenChange={useStandardNen}
    onPhysicalNenAction={strike}
    extras={[...opponentActor, selfActor]}
    collisionWalls={[...terrain.walls, ...opponentWalls]}
    aiming={true}
    castOnClick={true}
    onCast={strike}
    onHatsu={() => castHatsu()}
    touchLabels={{ move: $t.tour.touch.move, cast: $t.arena.action.strike }}
    soundLabels={{ silence: $t.tour.sound.silence, restore: $t.tour.sound.restore }}
    loadingLabel={$t.tour.loading}
    unsupportedLabel={$t.tour.unsupported}
  />

  {#if opponentVisible && !briefingOpen && !manualOpen}
    <ArenaDuelPresence presence={opponentPresence} french={$locale === 'fr'} />
  {/if}

  <div class="reticle" class:near={inRange} class:locked={inRange}>
    {#if inRange}
      <span>{$t.arena.zone[aimedZone]}</span>
    {/if}
  </div>

  {#if opponentVisible && !hideOpponentIntent && (reading.intentZone || reading.koZone) && !briefingOpen && !manualOpen}
    <div class="attack-telegraph" aria-live="assertive">
      {#if reading.intentZone}
        <small>{$t.arena.ui.intentRead}</small>
        <strong>{$t.arena.zone[reading.intentZone]}</strong>
        <i
          style:--threat-progress={`${Math.max(0, 1 - (reading.intentRemaining ?? 0) / 0.62) * 100}%`}
        ></i>
      {:else if reading.koZone}
        <small>{$t.arena.ui.koRead}</small>
        <strong>{$t.arena.zone[reading.koZone]}</strong>
        <i
          style:--threat-progress={`${Math.max(0, 1 - (pov.opponent.ko?.remaining ?? 0) / 0.8) * 100}%`}
        ></i>
      {/if}
    </div>
  {/if}

  {#if sensedOpponent && !briefingOpen && !manualOpen && game.outcome === 'playing'}
    <div class="arena-en-presence" role="status">
      {$locale === 'fr' ? 'Présence dans En' : 'Presence within En'}
    </div>
  {/if}

  {#if pov.tethers.length > 0 && (opponentVisible || pov.tethers[0].anchor)}
    <div class="elastic-readout" aria-live="polite">
      BUNGEE GUM · {pov.tethers[0].anchor ? $t.arena.ui.scenery : opponentDisplayName}
      · {pov.tethers[0].remaining.toFixed(1)}s
    </div>
  {/if}

  {#key commandAnimationSeq}
    {#if commandAnimation}
      <div class="command-fx {commandAnimation}" aria-hidden="true">
        <i class="command-ring"></i>
        <i class="command-core"></i>
        <b>{commandLabel(commandAnimation)}</b>
      </div>
    {/if}
  {/key}

  {#if hatsuAnimationSeq > 0 && $activeHatsu}
    <ArenaHatsuFx profile={$activeHatsu} sequence={hatsuAnimationSeq} />
  {/if}

  <ArenaGyoSight active={game.player.gyo} />

  {#if playerMotion === 'hit' || playerMotion === 'down'}
    <div class="impact-wash hit" aria-hidden="true"></div>
  {:else if playerMotion === 'guard'}
    <div class="impact-wash blocked" aria-hidden="true"></div>
  {/if}

  <header class="arena-overlay-header">
    <div class="terrain-label">
      <p>{$t.arena.eyebrow}</p>
      <strong>{$locale === 'fr' ? terrain.space.nameFr : terrain.space.name}</strong>
      <small
        >{$t.arena.source} · {$locale === 'fr'
          ? terrain.space.sourceFr
          : terrain.space.source}</small
      >
    </div>
    <div class="match-rule" data-arena-distance={opponentGap}>
      <span>{$locale === 'fr' ? activeFormat.titleFr : activeFormat.titleEn}</span>
      <strong>{game.player.score} — {game.opponent.score}</strong>
      <small>Distance · {opponentGap.toFixed(1)} m</small>
      {#if remainingSeconds !== null}<small>⏱ {remainingSeconds.toFixed(1)} s</small>{/if}
      {#if waitingForRequiredAction}
        <small
          >{activeFormat.requiredAction}
          {$locale === 'fr' ? 'requis pour valider' : 'required to finish'}</small
        >
      {/if}
    </div>
  </header>

  {#if persistentSector}
    <aside class="sector-readout" aria-live="polite">
      <strong>{$locale === 'fr' ? 'SECTEUR PERSISTANT' : 'PERSISTENT SECTOR'}</strong>
      <span>
        {$locale === 'fr' ? 'TÉMOINS' : 'WITNESSES'}
        {game.environment.witnesses} ·
        {$locale === 'fr' ? 'ALERTE' : 'ALERT'}
        {game.environment.securityAlert}/5 ·
        {Object.keys(game.physicalObjects).length} OBJ.
      </span>
      <small>{sectorLead.replaceAll('_', ' ')}</small>
      {#if game.environment.interventionIn !== null}
        <small class="threat-tag">
          INTERVENTION · {game.environment.interventionIn.toFixed(1)} s
        </small>
      {/if}
    </aside>
  {/if}

  {#if game.player.openWounds > 0 || (opponentVisible && game.opponent.openWounds > 0)}
    <ArenaWoundStatus
      player={game.player}
      opponent={opponentVisible ? game.opponent : undefined}
      french={$locale === 'fr'}
      onToggle={(on) => send({ type: 'PLUG_WOUNDS', side: 'player', on })}
    />
  {/if}

  {#if game.outcome === 'playing'}
    <nav class="arena-tools" aria-label={$locale === 'fr' ? "Outils de l'arène" : 'Arena tools'}>
      <button
        type="button"
        aria-pressed={arenaPanel === 'map'}
        onclick={() => toggleArenaPanel('map')}
      >
        <span aria-hidden="true">▱</span><b>{$locale === 'fr' ? 'Plan' : 'Map'}</b>
      </button>
      <button
        type="button"
        aria-pressed={arenaPanel === 'status'}
        onclick={() => toggleArenaPanel('status')}
      >
        <span aria-hidden="true">◫</span><b>{$locale === 'fr' ? 'Duel' : 'Status'}</b>
      </button>
      <button
        type="button"
        aria-pressed={arenaPanel === 'keys'}
        onclick={() => toggleArenaPanel('keys')}
      >
        <span aria-hidden="true">⌨</span><b>{$locale === 'fr' ? 'Touches' : 'Keys'}</b>
      </button>
      <button
        type="button"
        onclick={() => {
          arenaPanel = null
          manualOpen = true
        }}
      >
        <span aria-hidden="true">?</span><b>{$locale === 'fr' ? 'Aide' : 'Help'}</b>
      </button>
    </nav>
  {/if}

  <ArenaSetupPanel
    terrainId={terrain.id}
    hrefFor={arenaHref}
    bind:selectedChallengeId
    bind:difficulty
    bind:opponentDoctrine
    bind:formatId
    bind:opponentId
    progress={challengeProgress}
    {objectiveLabel}
    onChange={applyOptions}
    open={arenaPanel === 'match'}
    onOpenChange={(open) => {
      if (open) {
        document.exitPointerLock?.()
        arenaPanel = 'match'
      } else if (arenaPanel === 'match') arenaPanel = null
    }}
  />

  {#if arenaPanel === 'keys'}
    <div class="combat-keys" aria-label={$t.arena.keys.label}>
      <span class:active={commandGroup(commandAnimation) === 'strike'}
        ><kbd>{clashKey('playerLight')}</kbd>{$locale === 'fr' ? 'Léger' : 'Light'}</span
      >
      <span class:active={commandGroup(commandAnimation) === 'strike'}
        ><kbd>{clashKey('playerHeavy')}</kbd>{$locale === 'fr' ? 'Lourd' : 'Heavy'}</span
      >
      <span class:active={commandGroup(commandAnimation) === 'strike'}
        ><kbd>{clashKey('playerSpecial')}</kbd>{$locale === 'fr' ? 'Spécial' : 'Special'}</span
      >
      <span><kbd>{clashKey('playerThrow')}</kbd>{$locale === 'fr' ? 'Projection' : 'Throw'}</span>
      <span><kbd>{clashKey('playerFinisher')}</kbd>{$locale === 'fr' ? 'Ultime' : 'Finisher'}</span>
      <span><kbd>{clashKey('playerGuard')}</kbd>{$t.arena.action.guard}</span>
      <span class:active={commandGroup(commandAnimation) === 'mode'}
        ><kbd>{clashKey('playerAura')}</kbd>Aura</span
      >
      <span><kbd>{clashKey('playerOn')}</kbd>On</span>
      <span><kbd>{clashKey('playerNen')} + J/K/L/I/H</kbd>Nen</span>
      <span class:active={commandGroup(commandAnimation) === 'hatsu'}
        ><kbd>{clashKey('playerContext')}</kbd>Hatsu</span
      >
      <span><kbd>X</kbd>{$locale === 'fr' ? 'Saut' : 'Jump'}</span>
      <span><kbd>R</kbd>{$locale === 'fr' ? 'Esquive' : 'Evade'}</span>
      <span><kbd>F</kbd>{$locale === 'fr' ? 'Ruée' : 'Rush'}</span>
      <span><kbd>{clashKey('pause')}</kbd>Pause</span>
    </div>
  {/if}

  {#if game.outcome === 'playing'}
    <ArenaNenDock
      player={game.player}
      aimed={aimedZone}
      ryuOpen={arenaPanel === 'ryu'}
      hatsuName={carriedHatsu?.name ?? 'Hatsu'}
      onActive={playerNen.on}
      onCommand={(nen) => {
        arenaPanel = null
        command(nen.action, nen.animation)
      }}
      onGuard={(held) => {
        touchGuardHeld = held
        if (held) {
          arenaPanel = null
          guard()
        }
      }}
      onRyu={() => toggleArenaPanel('ryu')}
      onOn={() => {
        arenaPanel = null
        toggleOn()
      }}
      onHatsu={() => {
        arenaPanel = null
        castHatsu()
      }}
    />
  {/if}

  {#if lesson < ARENA_LESSON_COUNT && game.outcome === 'playing' && arenaPanel === null}
    <aside class="arena-lesson" aria-live="polite">
      <small>{$t.arena.training} · {lesson + 1}/{ARENA_LESSON_COUNT}</small>
      <strong>{$t.arena.lesson[lesson].title}</strong>
      <p>{$t.arena.lesson[lesson].body}</p>
    </aside>
  {/if}

  {#if !briefingOpen && !manualOpen && arenaPanel === null && game.outcome === 'playing'}
    <div class="arena-footwork">
      <button
        type="button"
        data-arena-action="rush"
        disabled={!rushAvailable || rushTime > 0}
        onclick={rush}
      >
        <kbd>F</kbd><span>{$locale === 'fr' ? 'Ruée' : 'Rush'}</span>
      </button>
      <button type="button" data-arena-action="evade" onclick={spatialEvade}>
        <kbd>R</kbd><span>{$locale === 'fr' ? 'Esquive' : 'Evade'}</span>
      </button>
    </div>
  {/if}

  {#if !engaged && game.outcome === 'playing'}
    <p class="enter-prompt">{$t.arena.enter}</p>
  {/if}

  <section class="combat-console">
    <ArenaFightingControls
      playerFighterId={fighterId}
      {opponentFighterId}
      french={$locale === 'fr'}
      disabled={briefingOpen || manualOpen || arenaPanel !== null || game.outcome !== 'playing'}
      direction={moveDirection}
      aimed={aimedZone}
      airborne={game.player.height > 0}
      combo={comboCount(game.player, game.clock)}
      onPlayerChange={(selected) => {
        fighterId = selected
        applyOptions()
      }}
      onOpponentChange={(selected) => {
        opponentFighterId = selected
        applyOptions()
      }}
      onMove={fightingMove}
      onJump={jump}
    />
    <article class="status-card" class:expanded={arenaPanel === 'status'}>
      <header>
        <strong>{playerFighter.name}</strong><span class:nen-on={playerNen.on}
          >{$t.arena.mode[game.player.mode]}{playerNen.on ? ' · ON' : ''}</span
        >
      </header>
      <div class="meter">
        <i style:width={`${auraPercent(game.player.aura, game.player.capacity)}%`}></i>
      </div>
      <p>{$t.arena.aura} · {Math.ceil(game.player.aura)} / {game.player.capacity}</p>
      <div class="tags">
        {#if playerNen.on}<span>On</span>{/if}
        {#if game.player.gyo}<span>{$t.arena.state.gyo}</span>{/if}
        {#if game.player.in}<span>{$t.arena.state.in}</span>{/if}
        {#if game.player.ken}<span>{$t.arena.state.ken}</span>{/if}
        {#if game.player.ko}<span>{$t.arena.state.ko}</span>{/if}
      </div>
    </article>

    {#if arenaPanel === 'ryu'}
      <article class="ryu-card" class:commanding={commandGroup(commandAnimation) === 'ryu'}>
        <header>
          <strong>Ryu</strong><span>{Math.round(game.player.attackShare * 100)}%</span>
        </header>
        <div class="flow" class:shifting={game.player.ryuShift}>
          <i style:width="{game.player.attackShare * 100}%"></i>
        </div>
        <div class="aura-body" aria-label={$t.arena.auraDistribution}>
          {#each BODY_ZONES as zone (zone)}
            <i
              class:guarded={game.player.guard === zone}
              class:incoming={game.player.ryuShift?.guard === zone}
              data-zone={$t.arena.zone[zone]}
              title={`${$t.arena.zone[zone]} · ${Math.round(detailedRyu.defence[zone] * 100)}%`}
              style:opacity={0.35 + detailedRyu.defence[zone] * 2}
            ></i>
          {/each}
        </div>
        <div class="zones">
          {#each BODY_ZONES as zone, index (zone)}
            <button
              class:active={game.player.guard === zone}
              class:pulsing={commandAnimation === `zone-${zone}`}
              aria-pressed={game.player.guard === zone}
              aria-label={`${$t.arena.ui.protect} ${$t.arena.zone[zone]}`}
              onclick={() => setZone(zone)}
            >
              <kbd>{index + 1}</kbd>{$t.arena.zone[zone]}
            </button>
          {/each}
        </div>
        <div class="actions">
          <button onclick={feint} disabled={game.outcome !== 'playing'}
            >{$t.arena.action.feint}</button
          >
          <button onclick={() => evade(-1)} disabled={game.outcome !== 'playing'}>↙</button>
          <button onclick={() => evade(1)} disabled={game.outcome !== 'playing'}>↘</button>
          <button class="ko-action" onclick={gatherKo} disabled={game.outcome !== 'playing'}>
            {$t.arena.action.ko}
          </button>
          <button
            class="hatsu-action"
            onclick={castHatsu}
            disabled={game.outcome !== 'playing'}
            title={carriedHatsu?.rule ?? ''}
          >
            {carriedHatsu?.name ?? 'Hatsu'}
          </button>
        </div>
      </article>
    {/if}

    {#if opponentVisible && arenaPanel === 'status'}
      <article class="status-card opponent-card expanded" class:bound={game.opponent.bound > 0}>
        <header>
          <strong>{opponentDisplayName}</strong>
          <span
            >{reading.concealed ? $t.arena.state.concealed : $t.arena.mode[pov.opponent.mode]}</span
          >
        </header>
        <div class="meter enemy">
          <i
            style:width={`${game.player.gyo ? auraPercent(pov.opponent.aura, pov.opponent.capacity) : 0}%`}
          ></i>
        </div>
        <p>
          {#if game.player.gyo}{$t.arena.aura} · {Math.ceil(pov.opponent.aura)}{:else}—{/if}
        </p>
        <div class="tags">
          {#if reading.guard}<span>Gyo · {$t.arena.zone[reading.guard]}</span>{/if}
          {#if reading.ken}<span>{$t.arena.state.ken}</span>{/if}
          {#if reading.koZone}<span>{$t.arena.state.ko} · {$t.arena.zone[reading.koZone]}</span
            >{/if}
          {#if reading.intentZone && !hideOpponentIntent}
            <span class="threat-tag">
              {$t.arena.ui.attack} · {$t.arena.zone[reading.intentZone]}
            </span>
          {/if}
        </div>
      </article>
    {/if}
  </section>

  {#if opponentVisible && eventVisible && game.lastEvent}
    <ArenaTrainingFeedback
      event={game.lastEvent}
      french={$locale === 'fr'}
      impact={$t.arena.impact[game.lastEvent.impact]}
      zone={$t.arena.zone[game.lastEvent.zone]}
    />
  {/if}

  {#if game.outcome !== 'playing'}
    <div class="verdict">
      <p>{$t.arena.eyebrow}</p>
      <h2>{$t.arena.outcome[game.outcome]}</h2>
      <strong>{game.player.score} — {game.opponent.score}</strong>
      <div class="match-report">
        <b>{gradeArena(stats, game.outcome === 'won', game.player.aura)}</b>
        <span>{stats.hits}/{stats.attacks} {$t.arena.ui.hits}</span>
        <span>{stats.blocks} {$t.arena.ui.blocks}</span>
        <span>{stats.hatsu} Hatsu</span>
        {#if bestGrade}<small>BEST · {bestGrade}</small>{/if}
      </div>
      {#if persistentSector && sectorSnapshot.lastResolution}
        <section class="sector-resolution" data-resolution={sectorSnapshot.lastResolution}>
          <strong>{sectorResolutionLabel()}</strong>
          <span>
            {$locale === 'fr' ? 'Hisoka a mémorisé' : 'Hisoka remembers'}
            {sectorSituation.opponentReads}
            {$locale === 'fr' ? 'attaques lisibles' : 'readable attacks'}
          </span>
        </section>
      {/if}
      {#if selectedChallenge && challengeResult}
        <section class="challenge-result" class:complete={challengeResult.complete}>
          <b>{challengeResult.grade}</b>
          <div>
            <strong
              >{$locale === 'fr' ? selectedChallenge.titleFr : selectedChallenge.titleEn}</strong
            >
            {#each selectedChallenge.objectives as objective, index (index)}
              <span>{challengeResult.satisfied[index] ? '✓' : '○'} {objectiveLabel(objective)}</span
              >
            {/each}
          </div>
        </section>
      {/if}
      {#if lastReplay}<ReplayPanel
          replay={lastReplay}
          locale={$locale}
          onResume={resumeReplay}
        />{/if}
      <ArenaV3Panel
        replay={lastReplay}
        challengeId={selectedChallengeId}
        result={challengeResult}
        locale={$locale}
        credit={replayOrigin === 'local'}
      />
      <button onclick={restart}>{$t.arena.action.restart}</button>
      {#if returnHref}
        <a class="handoff-return" href={returnHref}>
          {returnLabel()}
        </a>
      {:else if sectorReturnHref}
        <a class="handoff-return" href={sectorReturnHref}>
          {$locale === 'fr' ? 'Retourner dans la Tour' : 'Return to the Tour'}
        </a>
      {/if}
      <div class="difficulty-picker" aria-label={$t.arena.ui.difficulty}>
        {#each ['initiate', 'fighter', 'master'] as level (level)}
          <button
            class:active={difficulty === level}
            onclick={() => {
              opponentId = 'custom'
              missionId = null
              difficulty = level as ArenaDifficulty
              restart()
              persistOptions()
            }}>{difficultyLabel(level as ArenaDifficulty, $locale)}</button
          >
        {/each}
      </div>
      <div class="doctrine-picker" aria-label={$t.arena.ui.opponent}>
        {#each Object.entries(OPPONENT_DOCTRINES) as [id, doctrine] (id)}
          <button
            class:active={opponentDoctrine === id}
            onclick={() => {
              opponentId = 'custom'
              missionId = null
              opponentDoctrine = id as OpponentDoctrine
              restart()
              persistOptions()
            }}>{doctrine.name}</button
          >
        {/each}
      </div>
    </div>
  {/if}

  <GameManualOverlay
    open={manualOpen}
    title="Arena Mode"
    titleFr="Mode Arena"
    objective="Defeat your opponent in direct combat. Manage your aura, use Nen techniques like Ryu and Gyo, and strike when they drop their guard."
    objectiveFr="Battez votre adversaire en combat direct. Gérez votre aura, utilisez des techniques de Nen comme Ryu et Gyo, et frappez quand il baisse sa garde."
    controls={ARENA_MANUAL_CONTROLS}
    onClose={() => (manualOpen = false)}
  />
  {#if game.player.skillHunterBook}
    <ArenaSkillHunterBook book={game.player.skillHunterBook} />
  {/if}
</div>
