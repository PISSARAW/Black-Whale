import { fromStore } from 'svelte/store'
import { loadCampaign } from './campaign'
import { bindNenLoadout } from '$lib/nen/loadout'
import { modeShortcut, runModeCommand } from '$lib/components/game/modeKeyboard'
import { onMount } from 'svelte'
import type { Location, Presence } from '@black-whale/domain'
import { entityForCharacter } from '$lib/strategy/selectors'
import type { PageData } from './$types'
import { calculatePresencePosition } from '$lib/components/map/markerProjection'
import { hatsuById } from '$lib/nen/hatsuRegistry'
import { isPlayableScenarioFaction } from '$lib/strategy/scenario'
import { completeCampaignScenario, currentCampaignScenario } from '$lib/strategy/campaign/engine'
import {
  STRATEGY_CAMPAIGN_KEY,
  createCampaignSave,
  encodeCampaignSave,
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
import { COMMAND_POINTS_PER_TURN, planCost } from '$lib/strategy/rules'
import { link, locale, t } from '$lib/i18n'
import { localizeStrategyScenario } from '$lib/strategy/localization'
import { scenarioSaveFor } from '$lib/strategy/scenarioSave'

export function createStrategySession(readData: () => PageData) {
  const data = $derived(readData())
  const localeStore = fromStore(locale)
  const linkStore = fromStore(link)
  const tStore = fromStore(t)
  class StrategySession {
    simStore = createSimulationStore()
    ready = $state(false)
    playerFactionId = $state<string | null>(null)
    pendingOrders = $state<StrategyMoveOrder[]>([])
    selectedCharacterId = $state('')
    selectedLocationId = $state('')
    selectedOrderType = $state<StrategyOrderType>('MOVE')
    selectedAbilityId = $state('')
    pendingDiplomacy = $state<DiplomacyOrder[]>([])
    selectedDiplomacyFactionId = $state('')
    selectedDiplomacyAction = $state<DiplomacyAction>('SHARE_INTEL')
    errorMessage = $state<string | null>(null)
    manualOpen = $state(false)
    availableSave = $state<StrategySave | null>(null)
    campaignSave = $state<StrategyCampaignSaveV3 | null>(null)
    playerFaction = $derived(data.factions.find((faction) => faction.id === this.playerFactionId))
    localizedScenario = $derived(
      data.scenario ? localizeStrategyScenario(data.scenario, localeStore.current) : null,
    )
    playableFactions = $derived(
      data.factions.filter((faction) =>
        data.scenario ? isPlayableScenarioFaction(faction.id, data.scenario) : false,
      ),
    )
    locationById = $derived(new Map(data.locations.map((location) => [location.id, location])))
    spentCommandPoints = $derived(
      planCost(this.pendingOrders) + diplomacyCost(this.pendingDiplomacy),
    )
    remainingCommandPoints = $derived(COMMAND_POINTS_PER_TURN - this.spentCommandPoints)
    availableHatsu = $derived.by(() =>
      this.selectedCharacterId
        ? this.simStore.abilityIdsForCharacter(this.selectedCharacterId).flatMap((abilityId) => {
            const profile = hatsuById(abilityId)
            return profile ? [profile] : []
          })
        : [],
    )
    selectedHatsu = $derived(hatsuById(this.selectedAbilityId))
    playableLocations = $derived(
      this.simStore.scenarioLocations.length ? this.simStore.scenarioLocations : data.locations,
    )
    controlledEntities = $derived.by(() => {
      const state = this.simStore.currentState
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
    mapPresences = $derived.by(() => {
      const state = this.simStore.currentState
      if (!state) return [] as Presence[]
      return Object.values(this.simStore.intel)
        .filter(
          (sighting) =>
            Boolean(this.controlledEntities[sighting.entityId]) &&
            this.simStore.unitConditions[sighting.entityId] !== 'ELIMINATED',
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

    unitName(id: string) {
      return (
        this.controlledEntities[id]?.characterName ??
        this.simStore.currentState?.entities[id]?.label ??
        id
      )
    }
    markers = $derived.by(() => {
      const locations = data.locations as Location[]
      return this.mapPresences.map((presence) => {
        const placement = calculatePresencePosition(presence, this.mapPresences, locations)
        const owner = this.controlledEntities[presence.entityId]
        return {
          id: presence.entityId,
          label: this.unitName(presence.entityId),
          x: placement.x,
          y: placement.y,
          tier: placement.tierId,
          state:
            presence.certainty === 'CONFIRMED'
              ? ('confirmed' as const)
              : presence.certainty === 'PROBABLE'
                ? ('believed' as const)
                : ('outdated' as const),
          isObserver: owner?.factionId === this.playerFactionId,
          human: true,
          locationId: presence.locationId ?? '',
          locationLabel: placement.loc?.name ?? null,
        }
      })
    })
    objective = $derived(this.simStore.objective)
    commandsBlocked = $derived(this.manualOpen || this.simStore.gameOver)

    handleKeydown = (event: KeyboardEvent) => {
      if (!this.ready || !this.playerFactionId) return
      const code = modeShortcut(event)
      if (code === '?' || code === 'KeyH')
        return runModeCommand(event, () => (this.manualOpen = !this.manualOpen))
      if (this.commandsBlocked) return
      if (code === 'KeyF' && this.orderReady) runModeCommand(event, this.queueOrder)
      if (code === 'Shift+Enter' && !document.pointerLockElement)
        runModeCommand(event, this.handleEndTurn)
    }
    orderReady = $derived(
      !!this.selectedCharacterId &&
        (this.selectedOrderType === 'GUARD'
          ? !!this.currentLocationId(this.selectedCharacterId)
          : !!this.selectedLocationId) &&
        (this.selectedOrderType !== 'HATSU' || !!this.selectedAbilityId),
    )

    selectFaction = (id: string) => {
      this.playerFactionId = id
      this.pendingOrders = []
      this.selectedCharacterId = ''
      this.selectedLocationId = ''
      this.selectedAbilityId = ''
      this.pendingDiplomacy = []
      this.errorMessage = null
      this.simStore.selectFaction(id)
      if (this.campaignSave)
        this.simStore.restoreCampaignState(
          this.campaignSave.campaign.relationships,
          this.campaignSave.campaign.unitConditions,
        )
    }

    resumeScenario = () => {
      if (!this.availableSave) return
      this.selectFaction(this.availableSave.selectedFactionId)
      for (const turn of this.availableSave.turns) {
        if (this.simStore.gameOver) break
        this.simStore.endTurn(this.availableSave.selectedFactionId, turn.orders, turn.diplomacy)
      }
    }

    restartScenario = () => {
      if (!data.baseState || !this.playerFactionId) return
      const factionId = this.playerFactionId
      localStorage.removeItem(STRATEGY_SAVE_KEY)
      this.availableSave = null
      this.simStore.init({
        baseState: data.baseState,
        factions: data.factions,
        locations: data.locations,
        scenario: this.localizedScenario ?? undefined,
        locale: localeStore.current,
      })
      this.selectFaction(factionId)
    }

    continueCampaign = () => {
      if (!this.campaignSave || !data.scenario || !this.playerFactionId) return
      if (currentCampaignScenario(this.campaignSave.campaign)?.id !== data.scenario.id) return
      const campaign = completeCampaignScenario(
        $state.snapshot(this.campaignSave.campaign),
        {
          scenarioId: data.scenario.id,
          selectedFactionId: this.playerFactionId,
          won: this.simStore.gameWon,
          turnsPlayed: Math.min(this.simStore.currentTurn - 1, data.scenario.maxTurns),
          victoryPoints: this.simStore.victoryPoints,
          relationships: $state.snapshot(this.simStore.relationships),
          unitConditions: $state.snapshot(this.simStore.unitConditions),
        },
        localeStore.current,
      )
      this.campaignSave = createCampaignSave(campaign, new Date().toISOString())
      localStorage.setItem(STRATEGY_CAMPAIGN_KEY, encodeCampaignSave(this.campaignSave))
      const next = currentCampaignScenario(campaign)
      if (next && data.scenarios.some((s) => s.id === next.id))
        window.location.assign(linkStore.current(`/strategy?scenario=${next.id}`))
    }

    currentLocation = (characterId: string): string => {
      const state = this.simStore.currentState
      if (!state) return tStore.current.strategy.ui.unknownPosition
      const entity = entityForCharacter(state, characterId)
      const locationId = entity ? state.presences[entity.id]?.locationId : undefined
      return locationId
        ? (this.locationById.get(locationId)?.name ?? locationId)
        : tStore.current.strategy.ui.unknownPosition
    }

    conditionForCharacter = (characterId: string): string => {
      const state = this.simStore.currentState
      const entity = state ? entityForCharacter(state, characterId) : undefined
      const condition = entity ? this.simStore.unitConditions[entity.id] : undefined
      return tStore.current.strategy.ui.conditions[condition ?? 'READY']
    }

    queueOrder = () => {
      if (!this.selectedCharacterId) return
      if (this.selectedOrderType === 'HATSU' && !this.selectedAbilityId) return
      const destination =
        this.selectedOrderType === 'GUARD'
          ? this.currentLocationId(this.selectedCharacterId)
          : this.selectedLocationId
      if (!destination) return
      const nextOrder = {
        characterId: this.selectedCharacterId,
        locationId: destination,
        type: this.selectedOrderType,
        ...(this.selectedOrderType === 'HATSU' ? { abilityId: this.selectedAbilityId } : {}),
      }
      const nextOrders = [
        ...this.pendingOrders.filter((order) => order.characterId !== this.selectedCharacterId),
        nextOrder,
      ]
      if (planCost(nextOrders) > COMMAND_POINTS_PER_TURN) {
        this.errorMessage = tStore.current.strategy.errors.planExceedsPoints
        return
      }
      this.pendingOrders = nextOrders
      this.selectedCharacterId = ''
      this.selectedLocationId = ''
      this.selectedAbilityId = ''
      this.errorMessage = null
    }

    currentLocationId(characterId: string): string {
      const state = this.simStore.currentState
      if (!state) return ''
      const entity = entityForCharacter(state, characterId)
      return entity ? (state.presences[entity.id]?.locationId ?? '') : ''
    }

    removeOrder = (characterId: string) => {
      this.pendingOrders = this.pendingOrders.filter((order) => order.characterId !== characterId)
    }

    queueDiplomacy = () => {
      if (!this.selectedDiplomacyFactionId) return
      const next = [
        ...this.pendingDiplomacy.filter(
          (order) => order.factionId !== this.selectedDiplomacyFactionId,
        ),
        { factionId: this.selectedDiplomacyFactionId, action: this.selectedDiplomacyAction },
      ]
      if (planCost(this.pendingOrders) + diplomacyCost(next) > COMMAND_POINTS_PER_TURN) {
        this.errorMessage = tStore.current.strategy.errors.diplomacyExceedsPoints
        return
      }
      this.pendingDiplomacy = next
      this.selectedDiplomacyFactionId = ''
      this.errorMessage = null
    }

    handleEndTurn = () => {
      if (!this.playerFactionId) return
      this.errorMessage = null
      try {
        this.simStore.endTurn(this.playerFactionId, this.pendingOrders, this.pendingDiplomacy)
        this.pendingOrders = []
        this.pendingDiplomacy = []
        const save = scenarioSaveFor({
          savedAt: new Date().toISOString(),
          cutoffEventId: data.cutoff?.eventId,
          factionId: this.playerFactionId,
          turnHistory: $state.snapshot(this.simStore.turnHistory),
          scenario: data.scenario ?? undefined,
        })
        localStorage.setItem(STRATEGY_SAVE_KEY, encodeStrategySave(save))
      } catch (error) {
        this.errorMessage =
          error instanceof StrategyInputError
            ? error.message
            : tStore.current.strategy.errors.turnFailed
        console.error('[strategy] turn', error)
      }
    }

    memberName = (characterId: string): string => {
      return (
        this.playerFaction?.members.find((member) => member.character.id === characterId)?.character
          .canonicalName ?? characterId
      )
    }
  }
  const session = new StrategySession()
  $effect(() =>
    bindNenLoadout(
      session.availableHatsu
        .filter(
          ({ id }) =>
            id !== 'cats-name' &&
            (session.simStore.hatsuCooldowns[id] ?? 0) <= session.simStore.currentTurn,
        )
        .map(({ id }) => id),
      localeStore.current === 'fr'
        ? 'Sélectionnez une unité. Seules ses techniques actives disponibles peuvent être préparées.'
        : 'Select a unit to prepare one of its available active techniques.',
      (id) => {
        session.selectedOrderType = 'HATSU'
        session.selectedAbilityId = id
      },
    ),
  )

  onMount(() => {
    if (data.baseState) {
      session.simStore.init({
        baseState: data.baseState,
        factions: data.factions,
        locations: data.locations,
        scenario: session.localizedScenario ?? undefined,
        locale: localeStore.current,
      })
      session.ready = true
      const saved = decodeStrategySave(
        localStorage.getItem(STRATEGY_SAVE_KEY) ?? localStorage.getItem(LEGACY_STRATEGY_SAVE_KEY),
      )
      session.campaignSave = loadCampaign(data, saved, localeStore.current)
      if (
        saved &&
        saved.baseEventId === data.cutoff?.eventId &&
        saved.scenarioId === data.scenario?.id
      )
        session.availableSave = saved
    }
  })

  return session
}
export type StrategySession = ReturnType<typeof createStrategySession>
