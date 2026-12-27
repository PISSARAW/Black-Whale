<script lang="ts">
  import { bindNenLoadout } from '$lib/nen/loadout'
  import ModeCommand from '$lib/components/game/ModeCommand.svelte'
  import { modeShortcut, runModeCommand } from '$lib/components/game/modeKeyboard'
  import ModeHudGauge from '$lib/components/game/ModeHudGauge.svelte'
  import { onMount } from 'svelte'
  import type { Location, Presence } from '@black-whale/domain'
  import { entityForCharacter } from '$lib/strategy/selectors'
  import type { PageData } from './$types'
  import './strategy.css'
  import StrategyBattlefield from '$lib/components/strategy/StrategyBattlefield.svelte'
  import TourModeFullscreen from '$lib/components/tour/TourModeFullscreen.svelte'
  import StrategyDiplomacyPanel from '$lib/components/strategy/StrategyDiplomacyPanel.svelte'
  import StrategyDebrief from '$lib/components/strategy/StrategyDebrief.svelte'
  import StrategyFactionPicker from '$lib/components/strategy/StrategyFactionPicker.svelte'
  import GameManualOverlay from '$lib/components/tour/GameManualOverlay.svelte'
  import { calculatePresencePosition } from '$lib/components/map/markerProjection'
  import { hatsuById } from '$lib/nen/hatsuRegistry'
  import { isPlayableScenarioFaction } from '$lib/strategy/scenario'
  import {
    completeCampaignScenario,
    createStrategyCampaign,
    currentCampaignScenario,
  } from '$lib/strategy/campaign/engine'
  import {
    STRATEGY_CAMPAIGN_KEY,
    createCampaignSave,
    decodeCampaignSave,
    encodeCampaignSave,
    migrateStrategySaveV2,
    type StrategyCampaignSaveV3,
  } from '$lib/strategy/campaign/persistence'
  import {
    STRATEGY_SAVE_KEY,
    LEGACY_STRATEGY_SAVE_KEY,
    decodeStrategySave,
    encodeStrategySave,
    type StrategySave,
  } from '$lib/strategy/persistence'
  import { diplomacyCost, type DiplomacyAction, type DiplomacyOrder } from '$lib/strategy/diplomacy'
  import {
    StrategyInputError,
    createSimulationStore,
    type StrategyMoveOrder,
    type StrategyOrderType,
  } from '$lib/strategy/simulation.svelte'
  import {
    COMMAND_POINTS_PER_TURN,
    VICTORY_POINTS_TARGET,
    planCost,
    strategicRoleForHatsu,
  } from '$lib/strategy/rules'
  import { link, locale, t } from '$lib/i18n'
  import { localizeStrategyScenario } from '$lib/strategy/localization'
  import { scenarioSaveFor } from '$lib/strategy/scenarioSave'
  import StrategyOperationNav from '$lib/components/strategy/StrategyOperationNav.svelte'
  import { displayName } from '$lib/utils/displayNames'
  let { data }: { data: PageData } = $props()
  const simStore = createSimulationStore()
  let ready = $state(false)
  let playerFactionId = $state<string | null>(null)
  let pendingOrders = $state<StrategyMoveOrder[]>([])
  let selectedCharacterId = $state('')
  let selectedLocationId = $state('')
  let selectedOrderType = $state<StrategyOrderType>('MOVE')
  let selectedAbilityId = $state('')
  let pendingDiplomacy = $state<DiplomacyOrder[]>([])
  let selectedDiplomacyFactionId = $state('')
  let selectedDiplomacyAction = $state<DiplomacyAction>('SHARE_INTEL')
  let errorMessage = $state<string | null>(null)
  let manualOpen = $state(false)
  let availableSave = $state<StrategySave | null>(null)
  let campaignSave = $state<StrategyCampaignSaveV3 | null>(null)
  let playerFaction = $derived(data.factions.find((faction) => faction.id === playerFactionId))
  let localizedScenario = $derived(
    data.scenario ? localizeStrategyScenario(data.scenario, $locale) : null,
  )
  let playableFactions = $derived(
    data.factions.filter((faction) =>
      data.scenario ? isPlayableScenarioFaction(faction.id, data.scenario) : false,
    ),
  )
  let locationById = $derived(new Map(data.locations.map((location) => [location.id, location])))
  let spentCommandPoints = $derived(planCost(pendingOrders) + diplomacyCost(pendingDiplomacy))
  let remainingCommandPoints = $derived(COMMAND_POINTS_PER_TURN - spentCommandPoints)
  let availableHatsu = $derived.by(() =>
    selectedCharacterId
      ? simStore.abilityIdsForCharacter(selectedCharacterId).flatMap((abilityId) => {
          const profile = hatsuById(abilityId)
          return profile ? [profile] : []
        })
      : [],
  )
  let selectedHatsu = $derived(hatsuById(selectedAbilityId))
  let playableLocations = $derived(
    simStore.scenarioLocations.length ? simStore.scenarioLocations : data.locations,
  )

  let controlledEntities = $derived.by(() => {
    const state = simStore.currentState
    if (!state) return {} as Record<string, { factionId: string; characterName: string }>
    const result: Record<string, { factionId: string; characterName: string }> = {}
    for (const faction of data.factions) {
      for (const member of faction.members) {
        const entity = entityForCharacter(state, member.character.id)
        if (entity && !result[entity.id]) {
          result[entity.id] = {
            factionId: faction.id,
            characterName: member.character.canonicalName,
          }
        }
      }
    }
    return result
  })
  let mapPresences = $derived.by(() => {
    const state = simStore.currentState
    if (!state) return [] as Presence[]
    return Object.values(simStore.intel)
      .filter(
        (sighting) =>
          Boolean(controlledEntities[sighting.entityId]) &&
          simStore.unitConditions[sighting.entityId] !== 'ELIMINATED',
      )
      .map((sighting): Presence => ({
        id: `strategy:${sighting.entityId}`,
        entityType: 'BODY',
        entityId: sighting.entityId,
        locationId: sighting.locationId,
        fromEventId: state.cursor.eventId,
        precision: state.presences[sighting.entityId]?.precision ?? 'UNKNOWN',
        certainty: sighting.certainty,
      }))
  })

  let markers = $derived.by(() => {
    const locations = data.locations as Location[]
    return mapPresences.map((presence) => {
      const placement = calculatePresencePosition(presence, mapPresences, locations)
      const owner = controlledEntities[presence.entityId]
      return {
        id: presence.entityId,
        label:
          owner?.characterName ??
          simStore.currentState?.entities[presence.entityId]?.label ??
          presence.entityId,
        x: placement.x,
        y: placement.y,
        tier: placement.tierId,
        state:
          presence.certainty === 'CONFIRMED'
            ? ('confirmed' as const)
            : presence.certainty === 'PROBABLE'
              ? ('believed' as const)
              : ('outdated' as const),
        isObserver: owner?.factionId === playerFactionId,
        human: true,
        locationId: presence.locationId ?? '',
        locationLabel: placement.loc?.name ?? null,
      }
    })
  })

  let objective = $derived(simStore.objective)

  function handleKeydown(event: KeyboardEvent) {
    if (!ready || !playerFactionId) return
    const code = modeShortcut(event)
    if (code === '?' || code === 'KeyH')
      return runModeCommand(event, () => (manualOpen = !manualOpen))
    if (manualOpen || simStore.gameOver) return
    if (code === 'KeyF' && orderReady) runModeCommand(event, queueOrder)
    if (code === 'Shift+Enter' && !document.pointerLockElement) runModeCommand(event, handleEndTurn)
  }

  const orderReady = $derived(
    !!selectedCharacterId &&
      (selectedOrderType === 'GUARD'
        ? !!currentLocationId(selectedCharacterId)
        : !!selectedLocationId) &&
      (selectedOrderType !== 'HATSU' || !!selectedAbilityId),
  )

  $effect(() =>
    bindNenLoadout(
      availableHatsu
        .filter(
          ({ id }) =>
            id !== 'cats-name' && (simStore.hatsuCooldowns[id] ?? 0) <= simStore.currentTurn,
        )
        .map(({ id }) => id),
      $locale === 'fr'
        ? 'Sélectionnez une unité. Seules ses techniques actives disponibles peuvent être préparées.'
        : 'Select a unit to prepare one of its available active techniques.',
      (id) => {
        selectedOrderType = 'HATSU'
        selectedAbilityId = id
      },
    ),
  )

  onMount(() => {
    if (data.baseState) {
      simStore.init({
        baseState: data.baseState,
        factions: data.factions,
        locations: data.locations,
        scenario: localizedScenario ?? undefined,
        locale: $locale,
      })
      ready = true
      const saved = decodeStrategySave(
        localStorage.getItem(STRATEGY_SAVE_KEY) ?? localStorage.getItem(LEGACY_STRATEGY_SAVE_KEY),
      )
      campaignSave = decodeCampaignSave(localStorage.getItem(STRATEGY_CAMPAIGN_KEY))
      if (!campaignSave) {
        campaignSave = saved
          ? migrateStrategySaveV2(saved)
          : createCampaignSave(
              createStrategyCampaign(`${data.cutoff?.eventId ?? 'strategy'}:campaign`, $locale),
              new Date().toISOString(),
            )
        localStorage.setItem(STRATEGY_CAMPAIGN_KEY, encodeCampaignSave(campaignSave))
      }
      if (
        saved &&
        saved.baseEventId === data.cutoff?.eventId &&
        saved.scenarioId === data.scenario?.id
      )
        availableSave = saved
    }
  })

  function selectFaction(id: string) {
    playerFactionId = id
    pendingOrders = []
    selectedCharacterId = ''
    selectedLocationId = ''
    selectedAbilityId = ''
    pendingDiplomacy = []
    errorMessage = null
    simStore.selectFaction(id)
    if (campaignSave)
      simStore.restoreCampaignState(
        campaignSave.campaign.relationships,
        campaignSave.campaign.unitConditions,
      )
  }

  function resumeScenario() {
    if (!availableSave) return
    selectFaction(availableSave.selectedFactionId)
    for (const turn of availableSave.turns) {
      if (simStore.gameOver) break
      simStore.endTurn(availableSave.selectedFactionId, turn.orders, turn.diplomacy)
    }
  }

  function restartScenario() {
    if (!data.baseState || !playerFactionId) return
    const factionId = playerFactionId
    localStorage.removeItem(STRATEGY_SAVE_KEY)
    availableSave = null
    simStore.init({
      baseState: data.baseState,
      factions: data.factions,
      locations: data.locations,
      scenario: localizedScenario ?? undefined,
      locale: $locale,
    })
    selectFaction(factionId)
  }

  function continueCampaign() {
    if (!campaignSave || !data.scenario || !playerFactionId) return
    if (currentCampaignScenario(campaignSave.campaign)?.id !== data.scenario.id) return
    const campaign = completeCampaignScenario(
      $state.snapshot(campaignSave.campaign),
      {
        scenarioId: data.scenario.id,
        selectedFactionId: playerFactionId,
        won: simStore.gameWon,
        turnsPlayed: Math.min(simStore.currentTurn - 1, data.scenario.maxTurns),
        victoryPoints: simStore.victoryPoints,
        relationships: $state.snapshot(simStore.relationships),
        unitConditions: $state.snapshot(simStore.unitConditions),
      },
      $locale,
    )
    campaignSave = createCampaignSave(campaign, new Date().toISOString())
    localStorage.setItem(STRATEGY_CAMPAIGN_KEY, encodeCampaignSave(campaignSave))
    const next = currentCampaignScenario(campaign)
    if (next) window.location.assign($link(`/strategy?scenario=${next.id}`))
  }

  function currentLocation(characterId: string): string {
    const state = simStore.currentState
    if (!state) return $t.strategy.ui.unknownPosition
    const entity = entityForCharacter(state, characterId)
    const locationId = entity ? state.presences[entity.id]?.locationId : undefined
    return locationId
      ? (locationById.get(locationId)?.name ?? locationId)
      : $t.strategy.ui.unknownPosition
  }

  function conditionForCharacter(characterId: string): string {
    const state = simStore.currentState
    const entity = state ? entityForCharacter(state, characterId) : undefined
    const condition = entity ? simStore.unitConditions[entity.id] : undefined
    return $t.strategy.ui.conditions[condition ?? 'READY']
  }

  function queueOrder() {
    if (!selectedCharacterId) return
    if (selectedOrderType === 'HATSU' && !selectedAbilityId) return
    const destination =
      selectedOrderType === 'GUARD' ? currentLocationId(selectedCharacterId) : selectedLocationId
    if (!destination) return
    const nextOrder = {
      characterId: selectedCharacterId,
      locationId: destination,
      type: selectedOrderType,
      ...(selectedOrderType === 'HATSU' ? { abilityId: selectedAbilityId } : {}),
    }
    const nextOrders = [
      ...pendingOrders.filter((order) => order.characterId !== selectedCharacterId),
      nextOrder,
    ]
    if (planCost(nextOrders) > COMMAND_POINTS_PER_TURN) {
      errorMessage = $t.strategy.errors.planExceedsPoints
      return
    }
    pendingOrders = nextOrders
    selectedCharacterId = ''
    selectedLocationId = ''
    selectedAbilityId = ''
    errorMessage = null
  }

  function currentLocationId(characterId: string): string {
    const state = simStore.currentState
    if (!state) return ''
    const entity = entityForCharacter(state, characterId)
    return entity ? (state.presences[entity.id]?.locationId ?? '') : ''
  }

  function removeOrder(characterId: string) {
    pendingOrders = pendingOrders.filter((order) => order.characterId !== characterId)
  }

  function queueDiplomacy() {
    if (!selectedDiplomacyFactionId) return
    const next = [
      ...pendingDiplomacy.filter((order) => order.factionId !== selectedDiplomacyFactionId),
      { factionId: selectedDiplomacyFactionId, action: selectedDiplomacyAction },
    ]
    if (planCost(pendingOrders) + diplomacyCost(next) > COMMAND_POINTS_PER_TURN) {
      errorMessage = $t.strategy.errors.diplomacyExceedsPoints
      return
    }
    pendingDiplomacy = next
    selectedDiplomacyFactionId = ''
    errorMessage = null
  }

  function handleEndTurn() {
    if (!playerFactionId) return
    errorMessage = null
    try {
      simStore.endTurn(playerFactionId, pendingOrders, pendingDiplomacy)
      pendingOrders = []
      pendingDiplomacy = []
      const save = scenarioSaveFor({
        savedAt: new Date().toISOString(),
        cutoffEventId: data.cutoff?.eventId,
        factionId: playerFactionId,
        turnHistory: $state.snapshot(simStore.turnHistory),
        scenario: data.scenario ?? undefined,
      })
      localStorage.setItem(STRATEGY_SAVE_KEY, encodeStrategySave(save))
    } catch (error) {
      errorMessage =
        error instanceof StrategyInputError ? error.message : $t.strategy.errors.turnFailed
      console.error('[strategy] turn', error)
    }
  }

  function memberName(characterId: string): string {
    return (
      playerFaction?.members.find((member) => member.character.id === characterId)?.character
        .canonicalName ?? characterId
    )
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<main class="strategy-shell min-h-[calc(100vh-4rem)] bg-[#020617] text-sky-50 font-sans">
  {#if data.error}
    <section
      class="mx-auto flex max-w-2xl flex-col items-center justify-center pt-24 text-center"
      role="alert"
    >
      <p class="mb-4 text-[10px] font-bold uppercase tracking-widest text-red-500">
        {$t.strategy.ui.accessDenied}
      </p>
      <h1 class="mb-4 font-black text-4xl text-white">{data.error}</h1>
      <span class="text-sm text-red-200/60">{$t.strategy.ui.checkConnection}</span>
    </section>
  {:else if !ready}
    <section
      class="mx-auto flex max-w-2xl flex-col items-center justify-center pt-24 text-center"
      aria-live="polite"
    >
      <div
        class="mb-4 flex items-center gap-3 rounded-full border border-sky-500/30 bg-sky-950/40 px-5 py-2"
      >
        <span class="h-2 w-2 animate-pulse rounded-full bg-sky-400"></span>
        <h1 class="text-[10px] font-bold uppercase tracking-widest text-sky-400">
          {$t.strategy.ui.initializing}
        </h1>
      </div>
    </section>
  {:else if !playerFactionId}
    <StrategyOperationNav scenarios={data.scenarios} currentId={data.scenario?.id} />
    <StrategyFactionPicker
      chapterNumber={data.cutoff?.chapterNumber}
      factions={playableFactions}
      scenario={data.scenario ?? undefined}
      saved={availableSave}
      onselect={selectFaction}
      onresume={resumeScenario}
    />
  {:else}
    <div
      class="grid min-h-[calc(100vh-4rem)] grid-cols-1 md:grid-cols-[minmax(22rem,28rem)_minmax(0,1fr)]"
    >
      <TourModeFullscreen />
      <aside class="mode-hud flex flex-col border-r border-sky-900/40 bg-[#0a0f1c]/95">
        <header class="mode-hud-surface p-6">
          <button
            class="mode-hud-button mb-4"
            type="button"
            onclick={() => (playerFactionId = null)}>← {$t.strategy.ui.backToFactions}</button
          >
          <p class="mode-hud-label">
            {$t.strategy.ui.tacticalNetwork}
          </p>
          <h1 class="mode-hud-title mt-1">{playerFaction?.name}</h1>
          <span class="mode-hud-label mt-2 block"
            >{$t.strategy.ui.turn}
            <strong class="mode-hud-value"
              >{Math.min(simStore.currentTurn, data.scenario?.maxTurns ?? 8)} / {data.scenario
                ?.maxTurns ?? 8}</strong
            ></span
          >
        </header>

        <div
          class="flex-1 overflow-y-auto p-5 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-sky-900/50"
        >
          {#if simStore.scenarioEvent}
            <section class="mb-6 rounded-sm border-l-2 border-amber-400 bg-amber-950/20 p-4">
              <span class="text-[9px] font-bold uppercase tracking-widest text-amber-500"
                >{$t.strategy.ui.scheduledEvent}</span
              >
              <strong class="mt-1 block font-black text-sm text-amber-200"
                >{simStore.scenarioEvent.title}</strong
              >
              <p class="mt-2 text-xs leading-relaxed text-amber-100/70">
                {simStore.scenarioEvent.description}
              </p>
            </section>
          {/if}
          <section class="mb-8">
            <div class="mode-hud-surface grid gap-3 p-4">
              <div>
                <p class="mode-hud-label">{$t.strategy.ui.currentObjective}</p>
                <strong class="mt-1 block text-sm text-white">
                  {objective?.title ?? $t.strategy.ui.objectiveUnavailable}
                </strong>
                <p class="mt-1 text-xs text-slate-300">
                  {objective?.description ?? $t.strategy.ui.tacticalAnalysis}
                </p>
              </div>
              {#if objective && objective.target > 0}
                <ModeHudGauge
                  label={objective.complete
                    ? $t.strategy.ui.completed
                    : $t.strategy.ui.currentObjective}
                  value={objective.current}
                  max={objective.target}
                  tone={objective.complete ? 'success' : undefined}
                  kind="progressbar"
                />
              {/if}
              <ModeHudGauge
                label={$t.strategy.ui.influence}
                value={simStore.victoryPoints}
                max={VICTORY_POINTS_TARGET}
                tone={simStore.gameWon ? 'success' : undefined}
                kind="progressbar"
              />
            </div>
          </section>

          <section class="mb-8 border-t border-sky-900/30 pt-6">
            <div class="mb-4 flex items-center justify-between">
              <h2 class="text-xs font-black uppercase tracking-widest text-white">
                {$t.strategy.ui.newOrder}
              </h2>
              <span class="mode-hud-value"
                >{remainingCommandPoints} / {COMMAND_POINTS_PER_TURN} PC</span
              >
            </div>

            <label class="mt-4 block">
              <span
                class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-sky-500/60"
                >{$t.strategy.ui.action}</span
              >
              <select
                bind:value={selectedOrderType}
                class="w-full rounded-sm border border-sky-900/50 bg-[#060b14] p-3 text-xs text-sky-50 outline-none transition-colors focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
              >
                <option value="MOVE">{$t.strategy.ui.orderOptions.MOVE}</option>
                <option value="SCOUT">{$t.strategy.ui.orderOptions.SCOUT}</option>
                <option value="GUARD">{$t.strategy.ui.orderOptions.GUARD}</option>
                <option value="HATSU">{$t.strategy.ui.orderOptions.HATSU}</option>
              </select>
            </label>
            {#if selectedOrderType === 'HATSU'}
              <label class="mt-4 block">
                <span
                  class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-sky-500/60"
                  >Hatsu</span
                >
                <select
                  bind:value={selectedAbilityId}
                  class="w-full rounded-sm border border-sky-900/50 bg-[#060b14] p-3 text-xs text-sky-50 outline-none transition-colors focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
                >
                  <option value="">{$t.strategy.ui.chooseAbility}</option>
                  {#each availableHatsu as profile (profile.id)}
                    <option
                      value={profile.id}
                      disabled={(simStore.hatsuCooldowns[profile.id] ?? 0) > simStore.currentTurn}
                      >{profile.name}{(simStore.hatsuCooldowns[profile.id] ?? 0) >
                      simStore.currentTurn
                        ? ` · ${$t.strategy.ui.availableTurn(simStore.hatsuCooldowns[profile.id])}`
                        : ''}</option
                    >
                  {/each}
                </select>
                {#if selectedCharacterId && !availableHatsu.length}
                  <span class="mt-1 block text-[10px] text-red-400/80"
                    >{$t.strategy.ui.noTacticalHatsu}</span
                  >
                {:else if selectedHatsu}
                  <span
                    class="mt-1 block text-[10px] font-bold uppercase tracking-widest text-sky-400/80"
                    >{$t.strategy.ui.hatsuRoles[strategicRoleForHatsu(selectedHatsu.kind)]}</span
                  >
                {/if}
              </label>
            {/if}
            <label class="mt-4 block">
              <span
                class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-sky-500/60"
                >{$t.strategy.ui.unit}</span
              >
              <select
                bind:value={selectedCharacterId}
                class="w-full rounded-sm border border-sky-900/50 bg-[#060b14] p-3 text-xs text-sky-50 outline-none transition-colors focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
              >
                <option value="">{$t.strategy.ui.chooseUnit}</option>
                {#each playerFaction?.members ?? [] as member (member.character.id)}
                  <option
                    value={member.character.id}
                    disabled={conditionForCharacter(member.character.id) === 'Eliminated'}
                    >{displayName(member.character.canonicalName, $locale)} · {conditionForCharacter(
                      member.character.id,
                    )} ·

                    {currentLocation(member.character.id)}</option
                  >
                {/each}
              </select>
            </label>
            {#if selectedOrderType !== 'GUARD'}
              <label class="mt-4 block">
                <span
                  class="mb-1 block text-[10px] font-bold uppercase tracking-widest text-sky-500/60"
                >
                  {selectedOrderType === 'SCOUT'
                    ? $t.strategy.ui.destinations.scout
                    : selectedOrderType === 'HATSU'
                      ? $t.strategy.ui.destinations.hatsu
                      : $t.strategy.ui.destinations.move}
                </span>
                <select
                  bind:value={selectedLocationId}
                  class="w-full rounded-sm border border-sky-900/50 bg-[#060b14] p-3 text-xs text-sky-50 outline-none transition-colors focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
                >
                  <option value="">{$t.strategy.ui.chooseZone}</option>
                  {#each playableLocations as location (location.id)}
                    <option value={location.id}>{location.name}</option>
                  {/each}
                </select>
              </label>
            {/if}
            <div class="mt-6 grid">
              <ModeCommand
                label={$t.strategy.ui.addToPlan}
                shortcut="F"
                disabled={!orderReady || simStore.gameOver}
                onclick={queueOrder}
              />
            </div>
          </section>

          <StrategyDiplomacyPanel
            factions={simStore.activeFactions.filter((faction) => faction.id !== playerFactionId)}
            relationships={simStore.relationships}
            pending={pendingDiplomacy}
            bind:selectedFactionId={selectedDiplomacyFactionId}
            bind:selectedAction={selectedDiplomacyAction}
            onqueue={queueDiplomacy}
          />

          <section class="mb-8 border-t border-sky-900/30 pt-6">
            <div class="mb-4">
              <h2 class="text-xs font-black uppercase tracking-widest text-white">
                {$t.strategy.ui.operationalSequence}
              </h2>
            </div>
            {#if pendingOrders.length}
              <ul class="space-y-3">
                {#each pendingOrders as order (order.characterId)}
                  <li
                    class="flex items-center justify-between gap-3 rounded-sm border border-sky-900/40 bg-[#060b14]/50 p-3"
                  >
                    <div class="min-w-0">
                      <strong class="block truncate text-xs text-sky-100"
                        >{memberName(order.characterId)}</strong
                      >
                      <span class="block truncate text-[10px] text-sky-200/50"
                        >{order.type === 'HATSU'
                          ? (hatsuById(order.abilityId)?.name ??
                            $t.strategy.ui.orderLabels[order.type])
                          : $t.strategy.ui.orderLabels[order.type]} · {locationById.get(
                          order.locationId,
                        )?.name ?? order.locationId}</span
                      >
                    </div>
                    <button
                      type="button"
                      class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-950/40 text-red-400 hover:bg-red-900 hover:text-white"
                      aria-label={$t.strategy.ui.removeOrder(memberName(order.characterId))}
                      onclick={() => removeOrder(order.characterId)}>×</button
                    >
                  </li>
                {/each}
              </ul>
            {:else}
              <p
                class="rounded-sm border border-sky-900/20 bg-sky-950/10 p-4 text-xs italic text-sky-200/40"
              >
                {$t.strategy.ui.emptyPlan}
              </p>
            {/if}
          </section>

          <section class="border-t border-sky-900/30 pt-6">
            <div class="mb-4">
              <h2 class="text-xs font-black uppercase tracking-widest text-white">
                {$t.strategy.ui.tacticalLog}
              </h2>
            </div>
            <div
              class="max-h-40 overflow-y-auto rounded-sm border border-sky-900/40 bg-[#040810] p-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-sky-900/50"
              aria-live="polite"
            >
              {#each simStore.turnReports as report, index (`${index}:${report}`)}<p
                  class="mb-2 text-[10px] leading-relaxed text-sky-200/60 last:mb-0"
                >
                  <span class="mr-1 text-sky-500/50">›</span>
                  {report}
                </p>{/each}
            </div>
          </section>
        </div>

        <footer class="border-t border-sky-900/50 bg-[#060b14]/80 p-5">
          {#if errorMessage}<p
              class="mb-3 rounded bg-red-950/40 p-2 text-xs font-medium text-red-400"
              role="alert"
            >
              {errorMessage}
            </p>{/if}
          <div class="grid">
            <ModeCommand
              label={simStore.gameWon
                ? $t.strategy.ui.strategicVictory
                : simStore.gameLost
                  ? $t.strategy.ui.operationEnded
                  : $t.strategy.ui.executeTurn(spentCommandPoints)}
              shortcut="Shift+Enter"
              keyLabel={$locale === 'fr' ? '⇧ Entrée' : '⇧ Enter'}
              primary
              disabled={simStore.gameOver}
              onclick={handleEndTurn}
            />
          </div>
        </footer>
      </aside>

      <section
        class="flex min-w-0 flex-col bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-sky-900/20 via-[#020617] to-black p-4 sm:p-8"
      >
        {#if simStore.gameOver}
          <StrategyDebrief
            won={simStore.gameWon}
            turn={Math.min(simStore.currentTurn - 1, data.scenario?.maxTurns ?? 8)}
            victoryPoints={simStore.victoryPoints}
            reports={simStore.turnReports}
            onrestart={restartScenario}
            oncontinue={campaignSave &&
            currentCampaignScenario(campaignSave.campaign)?.id === data.scenario?.id
              ? continueCampaign
              : undefined}
          />
        {/if}
        <div
          class="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p class="text-[10px] font-bold uppercase tracking-widest text-sky-500/50">
              {$t.strategy.ui.restrictedSituation}
            </p>
            <h2 class="mt-1 font-black text-3xl text-white">Black Whale</h2>
          </div>
        </div>
        <StrategyBattlefield {markers} hatsuCues={simStore.hatsuCues} inputDisabled={manualOpen} />
        <p
          class="mt-4 flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-sky-200/50"
        >
          <span class="flex items-center gap-1.5"
            ><i class="inline-block h-2 w-2 rounded-full border border-sky-400 bg-sky-900"></i>
            {$t.strategy.ui.yourUnits}</span
          >
          <span class="flex items-center gap-1.5"
            ><i class="inline-block h-2 w-2 rounded-full border border-sky-700 bg-[#0a0f1c]"></i>
            Contacts
            {$t.strategy.ui.observedContacts}</span
          >
        </p>
      </section>
    </div>
  {/if}

  <GameManualOverlay
    open={manualOpen}
    title="Strategy Mode"
    titleFr="Mode Stratégie"
    objective="Command your faction across the Black Whale. Deploy units, assign Hatsu roles, and achieve your objectives before turns run out."
    objectiveFr="Commandez votre faction à travers le Black Whale. Déployez vos unités, assignez des rôles Hatsu et atteignez vos objectifs avant la fin des tours."
    controls={[
      {
        keys: ['Click'],
        description: 'Select units and zones / Select orders',
        descriptionFr: 'Sélectionner unités et zones / Sélectionner ordres',
      },
      {
        keys: ['F'],
        description: 'Queue the prepared order',
        descriptionFr: 'Ajouter l’ordre préparé au plan',
      },
      {
        keys: ['M'],
        description: 'Switch between map and 3D',
        descriptionFr: 'Basculer carte tactique / 3D',
      },
      { keys: ['Shift+Enter'], description: 'Execute the turn', descriptionFr: 'Exécuter le tour' },
      {
        keys: ['?', 'H'],
        description: 'Open Instruction Manual',
        descriptionFr: "Ouvrir le mode d'emploi",
      },
    ]}
    onClose={() => (manualOpen = false)}
  />
</main>
