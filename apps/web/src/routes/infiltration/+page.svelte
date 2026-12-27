<script lang="ts">
  import { bindNenLoadout, equipNen } from '$lib/nen/loadout'
  import { onMount, untrack } from 'svelte'
  import {
    createNenTechniqueState,
    transitionNen,
    type NenTechniqueAction,
  } from '@black-whale/nen-engine'
  import { link, locale, t } from '$lib/i18n'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import Seo from '$lib/components/Seo.svelte'
  import { modeNumberSlot, modeShortcut, runModeCommand } from '$lib/components/game/modeKeyboard'
  import InfiltrationHelp from '$lib/components/infiltration/InfiltrationHelp.svelte'
  import InfiltrationBriefing from '$lib/components/infiltration/InfiltrationBriefing.svelte'
  import InfiltrationCoverCheck from '$lib/components/infiltration/InfiltrationCoverCheck.svelte'
  import InfiltrationDebrief from '$lib/components/infiltration/InfiltrationDebrief.svelte'
  import InfiltrationResume from '$lib/components/infiltration/InfiltrationResume.svelte'
  import { prepareInfiltrationEscape } from '$lib/components/infiltration/escapeHandoff'
  import InfiltrationHud from '$lib/components/infiltration/InfiltrationHud.svelte'
  import InfiltrationStage from '$lib/components/infiltration/InfiltrationStage.svelte'
  import {
    actionExplanation,
    objectiveLabel,
    explainCover,
  } from '$lib/components/infiltration/missionCopy'
  import { buildArena } from '$lib/hunt/arena'
  import { buildNavGraph } from '$lib/hunt/navmesh'
  import { centroid } from '$lib/tour/hatsu'
  import { walkFrameDelta, type WalkPose } from '$lib/tour/walkPose'
  import { missionWalk } from '$lib/infiltration/missionWalk'
  import type { Space, Vec2 } from '$lib/tour/types'
  import {
    infiltrationReducer,
    type InfiltrationAction,
    type InfiltrationState,
  } from '$lib/infiltration/state'
  import { INFILTRATION_DT, updateInfiltration } from '$lib/infiltration/loop'
  import { INFILTRATION_HATSU, borrowableHatsu } from '$lib/infiltration/hatsu'
  import { filamentTargets } from '$lib/infiltration/hatsuFilament'
  import { MISSIONS } from '$lib/infiltration/missions/definitions'
  import { seedFromText } from '$lib/infiltration/missions/random'
  import type { MissionId } from '$lib/infiltration/missions/types'
  import { createMissionGame } from '$lib/infiltration/missionGame'
  import { extractionStatus, planMissionAction } from '$lib/infiltration/missions/interactions'
  import { objectivesPermitExtraction } from '$lib/infiltration/missions/objectives'
  import {
    clearGame,
    loadCampaign,
    loadGame,
    saveCampaign,
    saveGame,
  } from '$lib/infiltration/storage'
  import type { InfiltrationSave } from '$lib/infiltration/persistence'
  import { initialCampaign, recordCampaignOutcome } from '$lib/infiltration/campaign'
  import { playInfiltrationHatsuSound } from '$lib/audio/infiltrationHatsuSounds'
  import { buildInfiltrationEnvironment } from '$lib/infiltration/environment'
  import {
    coverCheckHint,
    dialogueOptions,
    type DialogueOptionId,
  } from '$lib/infiltration/social/dialogue'
  import { socialStatus } from '$lib/infiltration/social/state'
  import {
    consumeInfiltrationArenaCheckpoint,
    type InfiltrationArenaCheckpoint,
  } from '$lib/infiltration/arenaBridge'
  import { consumeArenaHandoffResult, type ArenaHandoffResult } from '$lib/arena/bridge'

  let selectedMission = $state<MissionId>('missing-report')
  let campaign = $state(initialCampaign())
  let training = $state(false)
  const arena = $derived(buildArena(MISSIONS[selectedMission].terrain))
  const graph = $derived(buildNavGraph(arena))
  const environment = $derived(buildInfiltrationEnvironment(arena))
  const extraction = $derived(arena.spaces[0])
  const firstVariant = untrack(() => MISSIONS[selectedMission].variants[0].id)
  const initialSeed = seedFromText('black-whale-v2')
  let selectedVariant = $state(firstVariant)
  let seed = $state(initialSeed)
  function freshGame() {
    return createMissionGame({
      missionId: selectedMission,
      variantId: selectedVariant,
      seed,
      arena,
      graph,
      campaign,
      training,
    })
  }

  let game = $state(freshGame())
  let tierId = $state(untrack(() => arena.tierId))
  let position = $state<Vec2>(untrack(() => game.player.position))
  let jumpTo = $state<string | null>(untrack(() => game.player.spaceId))
  let jumpAt = $state<Vec2 | null>(untrack(() => game.player.position))
  let jumpHeading = $state<number | null>(0)
  let heading = $state(0)
  let currentSpace = $state<Space | null>(untrack(() => extraction))
  let nen = $state(createNenTechniqueState())
  let briefing = $state(true)
  let pendingSave = $state<InfiltrationSave | null>(null)
  let saveFailed = $state(false)
  let manualOpen = $state(false)
  let challengeReady = $state(false)
  let resultRecorded = false
  let handoffRequested = false
  let frame = 0
  let latestPose: WalkPose | null = null
  let owed = 0
  let last = 0

  const finished = $derived(game.outcome !== 'playing')
  const missionAction = $derived(planMissionAction(game))
  const exit = $derived(extractionStatus(game))
  const social = $derived(socialStatus(game))
  const canFightToEscape = $derived(
    game.outcome === 'identified' && objectivesPermitExtraction(game.objectives),
  )
  const scenePaused = $derived(
    briefing || !!pendingSave || finished || manualOpen || !!game.challenge || jumpTo !== null,
  )
  const destination = $derived(
    arena.spaces.find((space) => space.id === missionAction?.spaceId) ?? extraction,
  )
  const options = $derived(game.challenge ? dialogueOptions(game, game.challenge.witnessId) : [])
  const scoutRooms = $derived(
    game.hatsu.scout?.active
      ? arena.spaces.filter((space) =>
          graph.edges.get(game.hatsu.scout!.spaceId)?.includes(space.id),
        )
      : [],
  )
  const anchorRooms = $derived(
    arena.spaces.filter(
      (space) =>
        game.hatsu.id === 'bungee-gum' &&
        filamentTargets(game).some((anchor) => anchor.inReach && anchor.spaceId === space.id),
    ),
  )
  const powerOptions = $derived(
    borrowableHatsu(game).map((power) => ({
      id: power.id,
      name: power.name,
      select: () => send({ type: 'TARGET_HATSU', abilityId: power.id }),
    })),
  )
  const alertFeedback = $derived(explainCover(game, $locale, $t.infiltration.witnesses))
  function roomName(space: Space | { name: string; nameFr: string } | null | undefined) {
    return space ? ($locale === 'fr' ? space.nameFr : space.name) : '—'
  }
  function placeScene(facing: number) {
    latestPose = null
    currentSpace = arena.spaces.find((space) => space.id === game.player.spaceId) ?? extraction
    tierId = arena.tierId
    position = game.player.position
    jumpTo = currentSpace.id
    jumpAt = position
    heading = facing
    jumpHeading = facing
    const standard = createNenTechniqueState()
    nen = game.player.nen === 'zetsu' ? transitionNen(standard, { type: 'ZETSU' }).state : standard
    challengeReady = false
    resetClock()
  }

  function resetClock() {
    last = 0
    owed = 0
  }

  function prepareMission(id: MissionId, variantId: string, missionSeed: number) {
    selectedMission = id
    selectedVariant = variantId
    seed = missionSeed
    game = freshGame()
    resultRecorded = false
    handoffRequested = false
    placeScene(0)
  }

  function chooseMission(id: MissionId) {
    prepareMission(id, MISSIONS[id].variants[0].id, initialSeed)
  }

  function chooseVariant(variantId: string) {
    const loadout = game.hatsu
    prepareMission(selectedMission, variantId, seed)
    send({ type: 'SELECT_HATSU', id: loadout.id })
    send({
      type: 'CONFIGURE_HATSU',
      forgerySurface: loadout.forgerySurface,
      disguiseIdentity: loadout.disguiseIdentity,
    })
  }

  function restoreMission(state: InfiltrationState, facing = 0) {
    game = state
    training = !!state.training
    selectedMission = state.mission.id
    selectedVariant = state.mission.variantId
    seed = state.mission.seed
    briefing = false
    resultRecorded = false
    handoffRequested = false
    placeScene(facing)
  }

  function resumeSavedGame() {
    const saved = pendingSave
    if (!saved) return
    pendingSave = null
    restoreMission(saved.state, saved.heading ?? 0)
  }

  function showNewMissionBriefing() {
    pendingSave = null
    chooseMission('missing-report')
    briefing = true
  }

  function persistProgress() {
    if (!briefing && !pendingSave && game.outcome === 'playing') {
      saveFailed = !saveGame(game, { heading: latestPose?.heading ?? heading })
    }
  }

  function begin() {
    briefing = false
    resetClock()
    persistProgress()
  }

  function recordResult() {
    if (resultRecorded || handoffRequested || game.outcome === 'playing') return
    campaign = recordCampaignOutcome(campaign, game)
    saveCampaign(campaign)
    resultRecorded = true
  }

  function finishMission() {
    clearGame()
    if (!canFightToEscape) recordResult()
  }

  function again() {
    recordResult()
    prepareMission(selectedMission, selectedVariant, seed)
    briefing = true
  }

  function fightToEscape() {
    if (!prepareInfiltrationEscape(game, latestPose?.heading ?? heading)) return
    handoffRequested = true
    window.location.assign(
      $link('/arena?opponent=custom&doctrine=binder&difficulty=fighter&format=first-to-three'),
    )
  }

  function returnFromArena(
    checkpoint: InfiltrationArenaCheckpoint<{ selectedMission: MissionId; heading?: number }>,
    result: ArenaHandoffResult | null,
  ) {
    restoreMission(checkpoint.state, checkpoint.context.heading ?? 0)
    if (result?.handoffId === checkpoint.handoffId) send({ type: 'ARENA_ESCAPE_RESOLVED', result })
    if (game.outcome !== 'playing') recordResult()
  }

  function send(action: InfiltrationAction) {
    const prior = game
    game = infiltrationReducer(game, action)
    if (prior === game || action.type === 'WALKED') return
    if (action.type === 'CAST_HATSU') playInfiltrationHatsuSound(game.hatsu.id)
    if (action.type === 'ZETSU') {
      nen = transitionNen(nen, { type: game.player.nen === 'zetsu' ? 'ZETSU' : 'TEN' }).state
    }
    if (game.outcome === 'playing') persistProgress()
    else if (game.outcome !== prior.outcome) finishMission()
  }

  function answer(optionId: DialogueOptionId) {
    send({ type: 'ANSWER', optionId })
  }

  function act() {
    if (exit === 'available') send({ type: 'EXTRACT' })
    else if (missionAction?.available) send({ type: missionAction.action })
  }

  function moveScoutTo(space: Space) {
    send({
      type: 'SCOUT_MOVE',
      position: centroid(space),
      spaceId: space.id,
      visibleToGuard: game.witnesses.some((witness) => witness.spaceId === space.id),
    })
  }

  function useStandardNen(action: NenTechniqueAction) {
    if (scenePaused) return
    if (
      (action.type === 'TEN' && game.player.nen === 'zetsu') ||
      (action.type === 'ZETSU' && game.player.nen !== 'zetsu')
    )
      send({ type: 'ZETSU' })
    else nen = transitionNen(nen, action).state
  }

  function openHelp() {
    if (document.pointerLockElement) document.exitPointerLock()
    manualOpen = !manualOpen
    resetClock()
  }

  function onKeyDown(event: KeyboardEvent) {
    if (finished || pendingSave) return
    const code = modeShortcut(event)
    if (code === '?' && !briefing && !game.challenge) return runModeCommand(event, openHelp)
    if (!code || manualOpen) return
    const slot = modeNumberSlot(code)
    if (game.challenge) {
      const option = options[slot]
      if (option?.available) runModeCommand(event, () => answer(option.id))
      return
    }
    if (briefing) {
      const ability = INFILTRATION_HATSU[slot]
      if (ability) runModeCommand(event, () => equipNen(ability.id))
      if (code === 'Enter') runModeCommand(event, begin)
      return
    }
    if (code === 'KeyV') runModeCommand(event, () => send({ type: 'DIVERT' }))
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const elapsed = last === 0 ? 0 : walkFrameDelta(last, now)
    last = now
    if (
      briefing ||
      pendingSave ||
      finished ||
      manualOpen ||
      jumpTo ||
      (game.challenge && !challengeReady)
    )
      return
    owed = Math.min(0.25, owed + elapsed)
    send(missionWalk(game, latestPose ?? { position, spaceId: currentSpace?.id ?? null }, elapsed))
    while (owed >= INFILTRATION_DT && game.outcome === 'playing') {
      const before = game.challenge
      game = updateInfiltration(game, { dt: INFILTRATION_DT, graph, arena, environment })
      owed -= INFILTRATION_DT
      if (!before && game.challenge) {
        challengeReady = false
        persistProgress()
        break
      }
    }
    if (finished) finishMission()
  }

  function onHide() {
    persistProgress()
    if (finished) recordResult()
  }

  $effect(() =>
    bindNenLoadout(
      briefing && game.clock === 0 ? INFILTRATION_HATSU.map(({ id }) => id) : [],
      $locale === 'fr'
        ? 'Équipez une technique d’infiltration pendant le briefing.'
        : 'Equip an infiltration technique during the briefing.',
      (id) => send({ type: 'SELECT_HATSU', id }),
    ),
  )

  onMount(() => {
    campaign = loadCampaign() ?? campaign
    pendingSave = loadGame()
    const checkpoint = consumeInfiltrationArenaCheckpoint<{
      selectedMission: MissionId
      heading?: number
    }>(sessionStorage)
    if (checkpoint) {
      pendingSave = null
      returnFromArena(checkpoint, consumeArenaHandoffResult(sessionStorage))
    } else chooseMission(selectedMission)

    const autosave = setInterval(persistProgress, 3000)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pagehide', onHide)
    document.addEventListener('visibilitychange', resetClock)
    frame = requestAnimationFrame(tick)
    return () => {
      clearInterval(autosave)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pagehide', onHide)
      document.removeEventListener('visibilitychange', resetClock)
      cancelAnimationFrame(frame)
      onHide()
    }
  })
</script>

<Seo
  title={$t.infiltration.seoTitle}
  description={$t.infiltration.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.infiltration.title, path: $link('/infiltration') },
  ])}
/>

<div
  class="relative h-[calc(100dvh-var(--header-height))] w-full overflow-hidden bg-black text-white"
>
  <InfiltrationStage
    {game}
    {arena}
    {destination}
    markerAt={missionAction?.at}
    objectiveLabel={objectiveLabel(missionAction?.objectiveId ?? 'extract', $locale)}
    bind:tierId
    bind:position
    bind:heading
    bind:currentSpace
    bind:jumpTo
    bind:jumpAt
    bind:jumpHeading
    {nen}
    inputDisabled={scenePaused}
    onNenChange={useStandardNen}
    onWalkPose={(pose) => {
      if (!jumpTo && pose.tierId === arena.tierId) latestPose = pose
    }}
    onPhysicalNenAction={act}
    onHatsu={() => send({ type: 'CAST_HATSU' })}
  />

  {#if pendingSave}
    <InfiltrationResume
      save={pendingSave}
      onResume={resumeSavedGame}
      onNewMission={showNewMissionBriefing}
    />
  {:else if briefing}
    <InfiltrationBriefing
      {game}
      {campaign}
      onMission={chooseMission}
      onVariant={chooseVariant}
      onTraining={(value) => {
        training = value
        chooseVariant(selectedVariant)
      }}
      {send}
      onBegin={begin}
    />
  {:else if finished}
    <InfiltrationDebrief
      {game}
      onRestart={again}
      onFightToEscape={canFightToEscape ? fightToEscape : undefined}
    />
  {:else}
    <InfiltrationHud
      {game}
      location={roomName(currentSpace)}
      destination={roomName(destination)}
      objectiveId={missionAction?.objectiveId}
      actionBlocked={actionExplanation(missionAction?.reason, $locale)}
      extraction={exit}
      lockdownRemaining={social.lockdownRemaining}
      feedback={alertFeedback}
      {scoutRooms}
      {anchorRooms}
      {powerOptions}
      {saveFailed}
      spaceName={(id) => roomName(arena.spaces.find((room) => room.id === id))}
      {send}
      moveScout={moveScoutTo}
      {act}
      {openHelp}
    />
    {#if game.challenge}
      <InfiltrationCoverCheck
        challenge={game.challenge}
        {options}
        hint={coverCheckHint(game, $locale)}
        onAnswer={answer}
        onReady={() => {
          challengeReady = true
          resetClock()
        }}
      />
    {/if}
  {/if}

  {#if manualOpen}<InfiltrationHelp
      mission={game.mission.id}
      onClose={() => (manualOpen = false)}
    />{/if}
</div>
