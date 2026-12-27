<script lang="ts">
  import { bindNenLoadout, equipNen } from '$lib/nen/loadout'
  import {
    clearCheckpoint,
    readCheckpoint,
    saveCheckpoint,
    type HuntCheckpoint,
  } from '$lib/hunt/checkpoint'
  import { modeShortcut, runModeCommand } from '$lib/components/game/modeKeyboard'
  import { onDestroy, onMount } from 'svelte'
  import Seo from '$lib/components/Seo.svelte'
  import HuntScene from '$lib/components/hunt/HuntScene.svelte'
  import HuntExplorationHud from '$lib/components/hunt/HuntExplorationHud.svelte'
  import HuntResult from '$lib/components/hunt/HuntResult.svelte'
  import TourModeFullscreen from '$lib/components/tour/TourModeFullscreen.svelte'
  import { floorOf } from '$lib/tour/blueprint'
  import type { TourFlash } from '$lib/tour/apparitions'
  import { interiorPoint } from '$lib/tour/geometry'
  import TourMinimapPanel from '$lib/components/tour/TourMinimapPanel.svelte'
  import { record } from '$lib/hunt/telemetry'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import type { WalkPose } from '$lib/tour/walkPose'
  import { roomAnchor } from '$lib/hunt/walkable'
  import type { Space, Vec2 } from '$lib/tour/types'
  import { DEFAULT_HUNT_TERRAIN, buildArena, huntShip, type HuntTerrainId } from '$lib/hunt/arena'
  import { buildNavGraph, farthestRooms } from '$lib/hunt/navmesh'
  import { HUNT_DT, huntIsOver, type HuntWorld } from '$lib/hunt/loop'
  import { huntVerdict } from '$lib/hunt/presentation'
  import {
    canLayEntrave,
    huntReducer,
    initialHuntState,
    reachableEntrave,
    type HuntAction,
  } from '$lib/hunt/state'
  import { canUseHuntAbility } from '$lib/hunt/useHatsu'
  import { HUNT_MANUAL_CONTROLS, HUNT_PAGE_KEYS } from '$lib/hunt/manualControls'
  import { duelRyuKey } from '$lib/hunt/duel/controllerRyu'
  import { STRIKE_THRESHOLD } from '$lib/hunt/duel/ryu'
  import { ryuFromController } from '$lib/hunt/duel/controllerRyu'
  import { cuesFor } from '$lib/hunt/veil'
  import { explorationNen, huntDuelNen } from '$lib/nen/tourAdapters'
  import { isNenControlCode } from '$lib/nen/controls'
  import type { NenTechniqueAction } from '@black-whale/nen-engine'
  import { sightings } from '$lib/hunt/sighting'
  import { prefersReducedMotion } from '$lib/tour/comfort'
  import NenVeil from '$lib/components/hunt/NenVeil.svelte'
  import DuelPanel from '$lib/components/hunt/DuelPanel.svelte'
  import HuntActions from '$lib/components/hunt/HuntActions.svelte'
  import HuntBriefing from '$lib/components/hunt/HuntBriefing.svelte'
  import HuntAudioControl from '$lib/components/hunt/HuntAudioControl.svelte'
  import { closeHuntAudio, playHuntCue, playHuntTick } from '$lib/hunt/audio'
  import GameManualOverlay from '$lib/components/tour/GameManualOverlay.svelte'
  import { safeFrameDebt } from '$lib/hunt/lifecycle'
  import {
    huntContractById,
    listHuntContracts,
    listHuntPractice,
  } from '$lib/hunt/contracts/registry'
  import { contractMessages } from '$lib/hunt/contracts/messages'
  import { carryIntoStage, nextStage } from '$lib/hunt/contracts/transition'
  import { capabilitiesOf, type HuntVow } from '$lib/hunt/nen/advanced'
  import { canSeeAtDistance, wallsForSeals } from '$lib/hunt/environment'
  import * as huntSession from '$lib/hunt/session'
  import {
    completeCampaignRun,
    initialCampaign,
    loadCampaign,
    saveCampaign,
  } from '$lib/hunt/campaign'
  import {
    recordReplayAction,
    createReplay,
    decodeReplay,
    writeLastReplay,
    type HuntReplayV3,
  } from '$lib/hunt/replay'
  import { ghostAt, ghostFigure } from '$lib/hunt/ghost'
  import { hatsuFlash, huntEntraves, presentHatsu } from '$lib/hunt/hatsuPresentation'
  import { identifySharedContract, decodeContract } from '$lib/hunt/contracts/share'
  import type { HuntContractV3 } from '$lib/hunt/contracts/types'
  import {
    DEFAULT_HUNTER_PROFILE,
    HUNTER_PROFILES,
    type HunterProfileId,
  } from '$lib/hunt/hunter/profiles'
  import { hunterProfileMessages } from '$lib/hunt/hunter/profileMessages'
  import {
    BUNGEE_GUM_HUNT,
    DEFAULT_HUNT_HATSU,
    DOWSING_CHAIN_HUNT,
    PARALLEL_FUTURE_HUNT,
    type HuntHatsuId,
  } from '$lib/hunt/hatsu'
  import { readLegacyCheckpoint } from '$lib/hunt/legacyCheckpoint'

  const ship = huntShip()
  let selectedTerrain = $state<HuntTerrainId>(DEFAULT_HUNT_TERRAIN)
  const initialArena = buildArena()
  const initialGraph = buildNavGraph(initialArena)
  let arena = $state.raw(initialArena)
  let plan = $state.raw(ship.plans.get(initialArena.tierId)!)
  let graph = $state.raw(initialGraph)
  let rooms = $derived(new Set(arena.spaces.map(({ id }) => id)))
  let world = $state.raw<HuntWorld>({ dt: HUNT_DT, arena: initialArena, graph: initialGraph })
  const initialOpening = farthestRooms(initialArena, initialGraph)
  let opening = $state.raw(initialOpening)

  const nameForDeck = (entity: Space | { name: string; nameFr: string } | undefined) =>
    entity ? ($locale === 'fr' ? entity.nameFr : entity.name) : ''
  const spaceById = (id: string | null) => arena.spaces.find((space) => space.id === id)
  const roomName = (id: string | null) => nameForDeck(spaceById(id))

  const hatsuProfiles = [BUNGEE_GUM_HUNT, PARALLEL_FUTURE_HUNT, DOWSING_CHAIN_HUNT]
  const builtInContracts = listHuntContracts()
  const practice = listHuntPractice()
  let customContract = $state.raw<HuntContractV3 | null>(null)
  let resumedContract = $state.raw<HuntContractV3 | null>(null)
  let contracts = $derived(
    customContract ? [...builtInContracts, customContract] : builtInContracts,
  )
  let selectedContract = $state('royal-apartments')
  let contractStage = $state(0)
  let selectedHatsu = $state<HuntHatsuId>(DEFAULT_HUNT_HATSU)
  let hatsuFlashSeq = $state(0)
  let activeHatsuFlash = $state.raw<(TourFlash & { seq: number }) | null>(null)
  let selectedHunter = $state<HunterProfileId>(DEFAULT_HUNTER_PROFILE)
  let selectedVow = $state<HuntVow | null>(null)
  let runSeed = $state(0x5eed)
  let campaign = $state.raw(initialCampaign())
  let campaignRecorded = false
  let checkpoint = $state.raw<HuntCheckpoint | null>(null)
  let importError = $state(false)
  let runId = ''
  let checkpointClock = -1
  const replayKey = 'black-whale:hunt-v3-last-replay'
  let replay = $state.raw<HuntReplayV3 | null>(null)
  let lastReplay = $state.raw<HuntReplayV3 | null>(null)
  let lastReplayMovementAt = -Infinity
  let activeContract = $derived(
    resumedContract ??
      (customContract?.id === selectedContract
        ? customContract
        : huntContractById(selectedContract)) ??
      builtInContracts[0],
  )
  let availableHatsuProfiles = $derived(
    hatsuProfiles.filter((profile) => activeContract.allowedHatsu.includes(profile.id)),
  )
  let availableHunterProfiles = $derived(
    HUNTER_PROFILES.filter((profile) => activeContract.hunterProfiles.includes(profile.id)),
  )
  function freshGame() {
    const fresh = initialHuntState({
      playerAt: {
        position: roomAnchor(arena, opening.from.id, interiorPoint(opening.from.footprint)),
        spaceId: opening.from.id,
      },
      hunterAt: {
        position: roomAnchor(arena, opening.to.id, interiorPoint(opening.to.footprint)),
        spaceId: opening.to.id,
      },
      targetSpaceId: huntSession.targetForStage(activeContract, contractStage, opening.to.id),
      seed: runSeed,
      hatsu: selectedHatsu,
      hunterProfile: selectedHunter,
      terrain: selectedTerrain,
    })
    return selectedVow ? huntReducer(fresh, { type: 'VOW', vow: selectedVow }) : fresh
  }

  let game = $state(freshGame())
  let position = $state<Vec2>(interiorPoint(initialOpening.from.footprint))
  let jumpTo = $state<string | null>(null)
  let jumpAt = $state<Vec2 | null>(null)
  let jumpHeading = $state<number | null>(null)
  let heading = $state(0)
  let currentSpace = $state<Space | null>(null)
  let engaged = $state(false)
  let tierId = $state(initialArena.tierId)

  let pose: WalkPose | null = null
  let moving = false
  let unavailable = $state(false)

  function onWalkPose(next: WalkPose) {
    if (jumpTo || next.tierId !== arena.tierId) return
    moving =
      !!pose &&
      Math.hypot(next.position[0] - pose.position[0], next.position[1] - pose.position[1]) > 1e-5
    pose = next
  }

  function placeScene() {
    pose = null
    moving = false
    position = game.player.position
    heading = game.player.heading
    currentSpace = spaceById(game.player.spaceId) ?? null
    jumpTo = currentSpace?.id ?? opening.from.id
    jumpAt = position
    jumpHeading = heading
  }

  function selectTerrain(id: HuntTerrainId) {
    selectedTerrain = id
    arena = buildArena(id)
    plan = ship.plans.get(arena.tierId)!
    graph = buildNavGraph(arena)
    world = {
      dt: HUNT_DT,
      arena,
      graph,
      environment: activeContract.environment,
      durationSeconds: activeContract.durationSeconds,
    }
    opening = farthestRooms(arena, graph)
    tierId = arena.tierId
    game = freshGame()
    placeScene()
  }

  function selectContract(id: string) {
    const contract = customContract?.id === id ? customContract : huntContractById(id)
    if (!contract) return
    resumedContract = null
    selectedContract = contract.id
    campaignRecorded = false
    contractStage = 0
    if (!contract.allowedHatsu.includes(selectedHatsu)) selectedHatsu = contract.allowedHatsu[0]
    if (!contract.hunterProfiles.includes(selectedHunter)) {
      selectedHunter = contract.hunterProfiles[0]
    }
    selectTerrain(contract.terrainSequence[0])
    checkpoint = readCheckpoint(sessionStorage, contract.id)
  }

  function advanceContractZone(): boolean {
    const upcoming = nextStage(activeContract, contractStage)
    if (!upcoming) return false
    const previous = game
    contractStage = upcoming.index
    selectTerrain(upcoming.terrain)
    game = carryIntoStage(previous, game)
    game = {
      ...game,
      log: record(game.log, game.clock, {
        stage: contractStage,
        actor: 'player',
        kind: 'enteredRoom',
        where: game.player.spaceId,
      }),
    }
    return true
  }

  let markedRoom = $derived(huntSession.markedRoom(activeContract, contractStage, game))
  let objectives = $derived(
    huntSession.readObjectives(activeContract, { id: selectedTerrain, stage: contractStage }, game),
  )
  let inDuel = $derived(game.duel !== null)
  let finished = $derived(huntIsOver(game.outcome))

  let calm = $state(false)
  let briefed = $state(false)
  let briefingReady = $state(false)
  let manualOpen = $state(false)
  let duelSeat = $state<{ at: Vec2; heading: number; eye: number } | null>(null)

  $effect(() => {
    if (game.duel && !duelSeat) {
      duelSeat = { at: [...game.player.position], heading: game.player.heading, eye: 1.7 }
    } else if (!game.duel && duelSeat) {
      duelSeat = null
    }
  })

  let figures = $derived.by(() => {
    const gap = Math.hypot(
      game.player.position[0] - game.hunter.position[0],
      game.player.position[1] - game.hunter.position[1],
    )
    const visible = canSeeAtDistance(activeContract.environment, {
      distance: gap,
      gyo: game.duel?.player.gyo ?? game.advancedNen.gyo ?? false,
      targetAuraVisible: game.hunter.pool.available > 0,
    })
      ? sightings({
          hunter: game.hunter,
          tierId: arena.tierId,
          floor: floorOf(spaceById(game.hunter.spaceId) ?? arena.spaces[0], plan.tier),
          duel: game.duel,
        })
      : []
    const frame =
      lastReplay?.contractId === selectedContract &&
      lastReplay.terrain === activeContract.terrainSequence[0]
        ? ghostAt(lastReplay, game.clock, { stage: contractStage, rooms })
        : null
    const ghost = ghostFigure(frame, {
      tierId: arena.tierId,
      floor: floorOf(spaceById(frame?.spaceId ?? null) ?? arena.spaces[0], plan.tier),
    })
    return ghost ? [...visible, ghost] : visible
  })

  let cues = $derived(
    cuesFor({
      echoes: game.echoes,
      nen: game.player.nen,
      at: game.player.position,
      heading: game.player.heading,
      duel: game.duel,
    }),
  )
  let playerNen = $derived(
    game.duel ? huntDuelNen(game.duel.player) : explorationNen(game.player.nen, game.advancedNen),
  )
  let hatsuPresentation = $derived(presentHatsu(game))
  let sealedWalls = $derived(wallsForSeals(arena.doorways, game.sealedExits))
  let capabilities = $derived(capabilitiesOf(game.advancedNen))
  let strikeNotice = $state('')

  function send(action: HuntAction) {
    const before = game
    game = huntReducer(game, action)
    if (game === before) return
    const flash = hatsuFlash(before, game)
    if (flash) activeHatsuFlash = { ...flash, seq: ++hatsuFlashSeq }
    if (replay) {
      const recordMovement = action.type !== 'WALKED' || game.clock - lastReplayMovementAt >= 0.25
      if (recordMovement) {
        recordReplayAction(replay, {
          at: game.clock,
          stage: contractStage,
          action: $state.snapshot(action),
        })
        if (action.type === 'WALKED') lastReplayMovementAt = game.clock
      }
    }
    if (action.type === 'HATSU') playHuntCue(game.hatsu.id)
    if (action.type === 'LAY') playHuntCue('bungee-gum')
    if (action.type === 'TAKE') playHuntCue('trap')
  }

  let canLay = $derived(canLayEntrave(game))
  let canTake = $derived(Boolean(reachableEntrave(game)))
  const canUseHuntHatsu = $derived(canUseHuntAbility(game))

  function onKeyDown(event: KeyboardEvent) {
    if (!briefed || finished) return
    const code = modeShortcut(event)
    if (code === '?')
      return runModeCommand(event, () => (manualOpen ? (manualOpen = false) : openManual()))
    if (!code || manualOpen) return
    if (code === HUNT_PAGE_KEYS.divert) return runModeCommand(event, () => send({ type: 'DIVERT' }))
    if (code === 'KeyF') return runModeCommand(event, huntContext)
    if (code === 'KeyL' || code === 'KeyH') return runModeCommand(event, useHuntHatsu)
    const setting = game.duel && duelRyuKey(code, game.duel.player.attack)
    if (setting) return runModeCommand(event, () => duel({ type: 'RYU', side: 'player', setting }))
    if (isNenControlCode(code)) return
    const handled = game.duel ? duelKey(code) : huntKey(code)
    if (handled) event.preventDefault()
  }

  function openManual() {
    manualOpen = true
    if (document.pointerLockElement) document.exitPointerLock()
  }

  function huntContext() {
    if (game.duel) return strike()
    if (canTake) send({ type: 'TAKE' })
    else if (canLay && game.hatsu.id === 'bungee-gum') send({ type: 'LAY' })
  }

  function useHuntHatsu() {
    if (game.duel) return
    if (game.hatsu.id === 'bungee-gum') {
      if (canLay) send({ type: 'LAY' })
    } else if (canUseHuntHatsu) send({ type: 'HATSU' })
  }

  function huntKey(code: string): boolean {
    if (code === HUNT_PAGE_KEYS.lay) send({ type: 'LAY' })
    else if (code === HUNT_PAGE_KEYS.take) send({ type: 'TAKE' })
    else return false
    return true
  }

  function duelKey(code: string): boolean {
    if (code === 'Space' || code === 'KeyJ') {
      strike()
      return true
    }
    if (code !== HUNT_PAGE_KEYS.take) return false
    send({ type: 'TAKE_IN_DUEL' })
    return true
  }

  function duel(action: Extract<HuntAction, { type: 'DUEL' }>['action']): boolean {
    send({ type: 'DUEL', action })
    return true
  }

  function strike(): boolean {
    const player = game.duel!.player
    if (player.attack < STRIKE_THRESHOLD || !capabilities.canUseTwoHands) {
      strikeNotice =
        $locale === 'fr'
          ? 'Ko exige plus de Ryu vers l’attaque et l’usage des deux bras.'
          : 'Ko needs more Ryu in attack and the use of both arms.'
      return false
    }
    strikeNotice = ''
    return duel({ type: 'KO', side: 'player', zone: player.guard })
  }

  let frame = 0
  let owed = 0
  let last = 0

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const elapsed = last === 0 ? 0 : (now - last) / 1000
    last = now

    owed = safeFrameDebt(owed, elapsed)

    if (!briefed || jumpTo || manualOpen || unavailable || !pose) {
      owed = 0
      return
    }

    reportWalk()
    while (owed >= HUNT_DT && !huntIsOver(game.outcome)) {
      owed -= HUNT_DT
      const beforeTick = game
      game = huntSession.advanceContract(game, {
        contract: activeContract,
        stage: contractStage,
        world,
      })
      if (game.outcome === 'reached' && advanceContractZone()) {
        playHuntCue('nen')
        break
      }
      playHuntTick(beforeTick, game)
      if (huntIsOver(game.outcome) && !campaignRecorded) recordCampaignRun()
    }
    if (!finished && game.clock - checkpointClock >= 2) persistRun()
  }

  function reportWalk() {
    if (!pose || game.duel || finished) return
    const { position, heading, spaceId, running } = pose
    const player = game.player
    if (
      position[0] === player.position[0] &&
      position[1] === player.position[1] &&
      heading === player.heading &&
      spaceId === player.spaceId &&
      player.atRest === !moving &&
      player.running === (running && moving)
    )
      return
    send({
      type: 'WALKED',
      player: { position, heading, spaceId, atRest: !moving, running: running && moving },
    })
  }

  $effect(() =>
    bindNenLoadout(
      briefed ? [] : availableHatsuProfiles.map(({ id }) => id),
      $locale === 'fr'
        ? 'Choisissez une technique autorisée par le contrat avant la traque.'
        : 'Choose a technique allowed by the contract before the hunt.',
      (id) => {
        selectedHatsu = id
        game = freshGame()
      },
    ),
  )

  onMount(() => {
    calm = prefersReducedMotion()
    campaign = loadCampaign(localStorage)
    const sharedValue = new URLSearchParams(window.location.search).get('contract')
    const sharedContract = sharedValue ? decodeContract(sharedValue) : null
    importError = Boolean(sharedValue && !sharedContract)
    if (sharedContract) {
      customContract = identifySharedContract(sharedContract)
      selectContract(customContract.id)
    }
    checkpoint =
      readCheckpoint(sessionStorage, selectedContract) ??
      readLegacyCheckpoint(sessionStorage, activeContract)
    const storedReplay = localStorage.getItem(replayKey)
    lastReplay = storedReplay ? decodeReplay(storedReplay) : null
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('visibilitychange', resetFrameClock)
    window.addEventListener('pagehide', leavingHunt)
    frame = requestAnimationFrame(tick)
    briefingReady = true
  })

  onDestroy(() => {
    if (typeof window === 'undefined') return
    window.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('visibilitychange', resetFrameClock)
    window.removeEventListener('pagehide', leavingHunt)
    leavingHunt()
    cancelAnimationFrame(frame)
  })

  function resetFrameClock() {
    last = 0
    owed = 0
  }

  function leavingHunt() {
    persistRun()
    closeHuntAudio()
  }

  function persistRun() {
    if (!briefed || finished || !runId) return
    checkpointClock = game.clock
    saveCheckpoint(sessionStorage, {
      id: runId,
      contract: activeContract,
      stage: contractStage,
      seed: runSeed,
      game,
      replay,
    })
  }

  function resume() {
    if (!checkpoint) return
    const saved = checkpoint
    resumedContract = saved.contract
    runId = saved.id
    runSeed = saved.seed
    contractStage = saved.stage
    selectedHatsu = saved.game.hatsu.id
    selectedHunter = saved.game.hunter.profileId
    selectedVow = saved.game.advancedNen.vow
    selectTerrain(saved.contract.terrainSequence[contractStage])
    game = saved.game
    replay = saved.replay
    placeScene()
    checkpointClock = game.clock
    briefed = true
    if (finished) recordCampaignRun()
    else persistRun()
  }

  function recordCampaignRun() {
    campaignRecorded = true
    if (selectedContract.startsWith('practice-')) {
      clearCheckpoint(sessionStorage)
      checkpoint = null
      return
    }
    campaign = completeCampaignRun(campaign, {
      id: runId || undefined,
      contractId: selectedContract,
      hatsu: game.hatsu.id,
      outcome: game.outcome,
      seconds: game.clock,
      wounds: game.advancedNen.wounds,
    })
    if (saveCampaign(localStorage, campaign)) clearCheckpoint(sessionStorage)
    checkpoint = null
    if (replay) writeLastReplay(localStorage, replayKey, { ...replay, duration: game.clock })
  }

  function useStandardNen(action: NenTechniqueAction) {
    if (!game.duel) {
      if (
        (action.type === 'TEN' && game.player.nen === 'zetsu') ||
        (action.type === 'ZETSU' && game.player.nen !== 'zetsu')
      )
        send({ type: 'ZETSU' })
      if (action.type === 'REN') send({ type: 'REN' })
      if (action.type === 'GYO') send({ type: 'GYO', on: action.on })
      if (action.type === 'EN' && action.radius !== null)
        send({ type: 'SWEEP', radius: action.radius })
      if (action.type === 'SHU' && action.objectId)
        send({ type: 'SHU', itemId: action.objectId, on: action.on })
      return
    }
    if (action.type === 'TEN' && game.duel.player.zetsu) return duel({ type: 'ZETSU', on: false })
    if (action.type === 'ZETSU' && !game.duel.player.zetsu) return duel({ type: 'ZETSU', on: true })
    if (action.type === 'GYO' || action.type === 'IN' || action.type === 'KEN')
      return duel({ type: action.type, side: 'player', on: action.on })
    if (action.type === 'KO' && action.zone) return strike()
    if (action.type === 'RYU') {
      const setting = ryuFromController(action.distribution, game.duel.player.attack)
      return duel({ type: 'RYU', side: 'player', setting })
    }
  }

  function again() {
    resumedContract = null
    campaignRecorded = false
    runId = crypto.randomUUID()
    checkpointClock = -1
    if (replay) lastReplay = { ...replay, duration: game.clock }
    contractStage = 0
    runSeed = huntSession.seedForAttempt(
      activeContract.seed,
      campaign.contracts[selectedContract]?.attempts ?? 0,
    )
    selectTerrain(activeContract.terrainSequence[0])
    replay = newReplay()
    lastReplayMovementAt = -Infinity
    owed = 0
    last = 0
  }

  function begin() {
    resumedContract = null
    contractStage = 0
    runId = crypto.randomUUID()
    checkpointClock = -1
    checkpoint = null
    clearCheckpoint(sessionStorage)
    runSeed = huntSession.seedForAttempt(
      activeContract.seed,
      campaign.contracts[selectedContract]?.attempts ?? 0,
    )
    selectTerrain(activeContract.terrainSequence[0])
    replay = newReplay()
    lastReplayMovementAt = -Infinity
    briefed = true
    persistRun()
  }

  function newReplay() {
    return createReplay({
      schemaVersion: 3,
      contractId: selectedContract,
      seed: runSeed,
      terrain: selectedTerrain,
      hatsu: selectedHatsu,
      hunter: selectedHunter,
      actions: [],
    })
  }
</script>

<Seo
  title={$t.hunt.seoTitle}
  description={$t.hunt.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.hunt.breadcrumb, path: $link('/hunt') },
  ])}
/>

<div
  class="relative h-[calc(100dvh-var(--header-height))] w-full overflow-hidden bg-black text-white"
>
  <TourModeFullscreen shiftShortcut />
  <TourMinimapPanel
    compact
    {plan}
    {position}
    {heading}
    currentSpaceId={currentSpace?.id ?? null}
    marker={markedRoom && graph.centers.get(markedRoom)
      ? { at: graph.centers.get(markedRoom)!, label: roomName(markedRoom) }
      : undefined}
  />
  <HuntAudioControl locale={$locale} />
  <div class="sr-only" aria-live="polite" aria-atomic="true">
    {strikeNotice}
    {#if finished}
      {huntVerdict(game.outcome, $locale === 'fr')}
    {:else if inDuel}
      {$t.hunt.duel.title}
    {:else}
      {roomName(game.player.spaceId)} — {game.player.nen === 'zetsu'
        ? $t.hunt.hud.zetsu
        : $t.hunt.hud.ten}
    {/if}
  </div>
  <HuntScene
    active={briefed}
    lighting={activeContract.environment.lighting}
    duelling={Boolean(game.duel)}
    {ship}
    bind:tierId
    bind:position
    bind:heading
    bind:currentSpace
    bind:engaged
    bind:unavailable
    {onWalkPose}
    bind:jumpTo
    bind:jumpAt
    bind:jumpHeading
    seated={duelSeat}
    world={hatsuPresentation.world}
    tint={hatsuPresentation.tint}
    flash={activeHatsuFlash}
    nen={playerNen}
    collisionWalls={sealedWalls}
    paceMultiplier={capabilities.movementMultiplier}
    inputDisabled={manualOpen || finished}
    showNenControls={true}
    onNenChange={useStandardNen}
    onPhysicalNenAction={huntContext}
    modeKeyboard
    onHatsu={useHuntHatsu}
    hatsuAllowedInZetsu={game.hatsu.id === 'parallel-future'}
    extras={[...figures, ...huntEntraves(game, plan)]}
    touchLabels={{ move: $t.tour.touch.move, cast: $t.tour.touch.cast }}
    soundLabels={{ silence: $t.tour.sound.silence, restore: $t.tour.sound.restore }}
    loadingLabel={$t.tour.loading}
    unsupportedLabel={$t.tour.unsupported}
  />

  {#if !finished}
    <NenVeil {cues} {calm} />
  {/if}

  {#if briefed && !finished && !unavailable && !inDuel}
    <HuntExplorationHud
      {game}
      contract={activeContract}
      stage={contractStage}
      objectives={objectives.objectives}
      {markedRoom}
      {roomName}
      onDiversion={() => send({ type: 'DIVERT' })}
      onHelp={openManual}
    />
  {/if}

  {#if briefed && !inDuel && !finished && !unavailable}
    <HuntActions
      {canLay}
      {canTake}
      hatsuId={game.hatsu.id}
      labels={$t.hunt.actions}
      hatsuDisabled={!canUseHuntHatsu}
      onHatsu={useHuntHatsu}
      onLay={() => send({ type: 'LAY' })}
      onTake={() => send({ type: 'TAKE' })}
    />
  {/if}

  {#if inDuel && !finished}
    <DuelPanel
      duel={game.duel!}
      labels={$t.hunt.duel}
      canRecover={canTake}
      auraLabels={$t.hunt.hud}
      remaining={activeContract.durationSeconds - game.clock}
      clockLabel={$locale === 'fr' ? 'Temps restant' : 'Time remaining'}
      helpLabel={$locale === 'fr' ? 'Aide et pause' : 'Help and pause'}
      onHelp={openManual}
      onGuard={(zone) => duel({ type: 'RYU', side: 'player', setting: { guard: zone } })}
      onRyu={(attack) => duel({ type: 'RYU', side: 'player', setting: { attack } })}
      onGyo={() => duel({ type: 'GYO', side: 'player', on: !game.duel!.player.gyo })}
      onIn={() => duel({ type: 'IN', side: 'player', on: !game.duel!.player.in })}
      onKen={() => duel({ type: 'KEN', side: 'player', on: !game.duel!.player.ken })}
      onKo={() => strike()}
      onBreakAway={() => duel({ type: 'ZETSU', on: !game.duel!.player.zetsu })}
      onRecover={() => send({ type: 'TAKE_IN_DUEL' })}
    />
  {/if}

  {#if briefed && !engaged && !inDuel && !finished && !unavailable}
    <p class="pointer-events-none absolute inset-x-0 top-8 text-center text-sm text-white/70">
      {$t.hunt.enter}
    </p>
  {/if}

  {#if briefed && unavailable}
    <div class="absolute inset-0 z-[60] grid place-content-center gap-4 bg-black p-6 text-center">
      <p role="alert">{$t.tour.unsupported}</p>
      <button
        class="rounded border border-white/40 px-4 py-2"
        onclick={() => {
          briefed = false
          unavailable = false
        }}
      >
        {$locale === 'fr' ? 'Retour au briefing' : 'Back to briefing'}
      </button>
    </div>
  {/if}

  {#if finished}
    <HuntResult
      {game}
      contract={activeContract}
      stage={contractStage}
      objectives={objectives.objectives}
      roomName={(id) => nameForDeck(id ? ship.spaces.get(id) : undefined)}
      onAgain={again}
      onBriefing={() => (briefed = false)}
    />
  {/if}

  {#if !briefed}
    <HuntBriefing
      labels={$t.hunt.briefing}
      profiles={availableHatsuProfiles}
      selected={selectedHatsu}
      hunterProfiles={availableHunterProfiles}
      {selectedHunter}
      hunterLabels={hunterProfileMessages($locale)}
      {contracts}
      {practice}
      {selectedContract}
      contractLabel={contractMessages($locale).choose}
      {selectedVow}
      locale={$locale}
      onSelect={equipNen}
      onSelectHunter={(id) => {
        selectedHunter = id
        game = freshGame()
      }}
      onSelectContract={selectContract}
      onSelectVow={(vow) => {
        selectedVow = vow
        game = freshGame()
      }}
      onBegin={begin}
      onResume={checkpoint ? resume : undefined}
      {importError}
      ready={briefingReady}
    />
  {/if}

  <GameManualOverlay
    open={manualOpen}
    title="Hunt Mode"
    titleFr="Mode Hunt"
    objective={activeContract.description.en}
    objectiveFr={activeContract.description.fr}
    controls={HUNT_MANUAL_CONTROLS}
    onClose={() => (manualOpen = false)}
  />
</div>
