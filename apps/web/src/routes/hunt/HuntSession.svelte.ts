import { fromStore } from 'svelte/store'
import { readCheckpoint, type HuntCheckpoint } from '$lib/hunt/checkpoint'
import { floorOf } from '$lib/tour/blueprint'
import type { TourFlash } from '$lib/tour/apparitions'
import { interiorPoint } from '$lib/tour/geometry'
import { record } from '$lib/hunt/telemetry'
import { locale } from '$lib/i18n'
import type { WalkPose } from '$lib/tour/walkPose'
import { roomAnchor } from '$lib/hunt/walkable'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
import { DEFAULT_HUNT_TERRAIN, buildArena, huntShip, type HuntTerrainId } from '$lib/hunt/arena'
import { buildNavGraph, farthestRooms } from '$lib/hunt/navmesh'
import { HUNT_DT, huntIsOver, type HuntWorld } from '$lib/hunt/loop'
import {
  canLayEntrave,
  huntReducer,
  initialHuntState,
  reachableEntrave,
  type HuntAction,
} from '$lib/hunt/state'
import { canUseHuntAbility } from '$lib/hunt/useHatsu'
import { cuesFor } from '$lib/hunt/veil'
import { explorationNen, huntDuelNen } from '$lib/nen/tourAdapters'
import { sightings } from '$lib/hunt/sighting'
import { playHuntCue } from '$lib/hunt/audio'
import { huntContractById, listHuntContracts, listHuntPractice } from '$lib/hunt/contracts/registry'
import { carryIntoStage, nextStage } from '$lib/hunt/contracts/transition'
import { capabilitiesOf, type HuntVow } from '$lib/hunt/nen/advanced'
import { canSeeAtDistance, wallsForSeals } from '$lib/hunt/environment'
import * as huntSession from '$lib/hunt/session'
import { initialCampaign } from '$lib/hunt/campaign'
import { recordReplayAction, type HuntReplayV3 } from '$lib/hunt/replay'
import { ghostAt, ghostFigure } from '$lib/hunt/ghost'
import { hatsuFlash, presentHatsu } from '$lib/hunt/hatsuPresentation'
import type { HuntContractV3 } from '$lib/hunt/contracts/types'
import {
  DEFAULT_HUNTER_PROFILE,
  HUNTER_PROFILES,
  type HunterProfileId,
} from '$lib/hunt/hunter/profiles'
import {
  BUNGEE_GUM_HUNT,
  DEFAULT_HUNT_HATSU,
  DOWSING_CHAIN_HUNT,
  PARALLEL_FUTURE_HUNT,
  type HuntHatsuId,
} from '$lib/hunt/hatsu'

export function createHuntSession() {
  const localeStore = fromStore(locale)
  class HuntSession {
    ship = huntShip()
    selectedTerrain = $state<HuntTerrainId>(DEFAULT_HUNT_TERRAIN)
    initialArena = buildArena()
    initialGraph = buildNavGraph(this.initialArena)
    arena = $state.raw(this.initialArena)
    plan = $state.raw(this.ship.plans.get(this.initialArena.tierId)!)
    graph = $state.raw(this.initialGraph)
    rooms = $derived(new Set(this.arena.spaces.map(({ id }) => id)))
    world = $state.raw<HuntWorld>({
      dt: HUNT_DT,
      arena: this.initialArena,
      graph: this.initialGraph,
    })
    initialOpening = farthestRooms(this.initialArena, this.initialGraph)
    opening = $state.raw(this.initialOpening)

    nameForDeck = (entity: Space | { name: string; nameFr: string } | undefined) =>
      entity ? (localeStore.current === 'fr' ? entity.nameFr : entity.name) : ''

    spaceById = (id: string | null) => this.arena.spaces.find((space) => space.id === id)

    roomName = (id: string | null) => this.nameForDeck(this.spaceById(id))
    hatsuProfiles = [BUNGEE_GUM_HUNT, PARALLEL_FUTURE_HUNT, DOWSING_CHAIN_HUNT]
    builtInContracts = listHuntContracts()
    practice = listHuntPractice()
    customContract = $state.raw<HuntContractV3 | null>(null)
    resumedContract = $state.raw<HuntContractV3 | null>(null)
    contracts = $derived(
      this.customContract ? [...this.builtInContracts, this.customContract] : this.builtInContracts,
    )
    selectedContract = $state('royal-apartments')
    contractStage = $state(0)
    selectedHatsu = $state<HuntHatsuId>(DEFAULT_HUNT_HATSU)
    hatsuFlashSeq = $state(0)
    activeHatsuFlash = $state.raw<(TourFlash & { seq: number }) | null>(null)
    selectedHunter = $state<HunterProfileId>(DEFAULT_HUNTER_PROFILE)
    selectedVow = $state<HuntVow | null>(null)
    runSeed = $state(0x5eed)
    campaign = $state.raw(initialCampaign())
    campaignRecorded = false
    checkpoint = $state.raw<HuntCheckpoint | null>(null)
    importError = $state(false)
    runId = ''
    checkpointClock = -1
    replayKey = 'black-whale:hunt-v3-last-replay'
    replay = $state.raw<HuntReplayV3 | null>(null)
    lastReplay = $state.raw<HuntReplayV3 | null>(null)
    lastReplayMovementAt = -Infinity
    activeContract = $derived(
      this.resumedContract ??
        (this.customContract?.id === this.selectedContract
          ? this.customContract
          : huntContractById(this.selectedContract)) ??
        this.builtInContracts[0],
    )
    availableHatsuProfiles = $derived(
      this.hatsuProfiles.filter((profile) => this.activeContract.allowedHatsu.includes(profile.id)),
    )
    availableHunterProfiles = $derived(
      HUNTER_PROFILES.filter((profile) => this.activeContract.hunterProfiles.includes(profile.id)),
    )

    freshGame() {
      const fresh = initialHuntState({
        playerAt: {
          position: roomAnchor(
            this.arena,
            this.opening.from.id,
            interiorPoint(this.opening.from.footprint),
          ),
          spaceId: this.opening.from.id,
        },
        hunterAt: {
          position: roomAnchor(
            this.arena,
            this.opening.to.id,
            interiorPoint(this.opening.to.footprint),
          ),
          spaceId: this.opening.to.id,
        },
        targetSpaceId: huntSession.targetForStage(
          this.activeContract,
          this.contractStage,
          this.opening.to.id,
        ),
        seed: this.runSeed,
        hatsu: this.selectedHatsu,
        hunterProfile: this.selectedHunter,
        terrain: this.selectedTerrain,
      })
      return this.selectedVow ? huntReducer(fresh, { type: 'VOW', vow: this.selectedVow }) : fresh
    }
    game = $state(this.freshGame())
    position = $state<Vec2>(interiorPoint(this.initialOpening.from.footprint))
    jumpTo = $state<string | null>(null)
    jumpAt = $state<Vec2 | null>(null)
    jumpHeading = $state<number | null>(null)
    heading = $state(0)
    currentSpace = $state<Space | null>(null)
    engaged = $state(false)
    tierId = $state(this.initialArena.tierId)

    pose: WalkPose | null = null
    moving = false
    unavailable = $state(false)

    onWalkPose = (next: WalkPose) => {
      if (this.jumpTo || next.tierId !== this.arena.tierId) return
      this.moving =
        !!this.pose &&
        Math.hypot(
          next.position[0] - this.pose.position[0],
          next.position[1] - this.pose.position[1],
        ) > 1e-5
      this.pose = next
    }

    placeScene = () => {
      this.pose = null
      this.moving = false
      this.position = this.game.player.position
      this.heading = this.game.player.heading
      this.currentSpace = this.spaceById(this.game.player.spaceId) ?? null
      this.jumpTo = this.currentSpace?.id ?? this.opening.from.id
      this.jumpAt = this.position
      this.jumpHeading = this.heading
    }

    selectTerrain = (id: HuntTerrainId) => {
      this.selectedTerrain = id
      this.arena = buildArena(id)
      this.plan = this.ship.plans.get(this.arena.tierId)!
      this.graph = buildNavGraph(this.arena)
      this.world = {
        dt: HUNT_DT,
        arena: this.arena,
        graph: this.graph,
        environment: this.activeContract.environment,
        durationSeconds: this.activeContract.durationSeconds,
      }
      this.opening = farthestRooms(this.arena, this.graph)
      this.tierId = this.arena.tierId
      this.game = this.freshGame()
      this.placeScene()
    }

    selectContract = (id: string) => {
      const contract = this.customContract?.id === id ? this.customContract : huntContractById(id)
      if (!contract) return
      this.resumedContract = null
      this.selectedContract = contract.id
      this.campaignRecorded = false
      this.contractStage = 0
      if (!contract.allowedHatsu.includes(this.selectedHatsu))
        this.selectedHatsu = contract.allowedHatsu[0]
      if (!contract.hunterProfiles.includes(this.selectedHunter)) {
        this.selectedHunter = contract.hunterProfiles[0]
      }
      this.selectTerrain(contract.terrainSequence[0])
      this.checkpoint = readCheckpoint(sessionStorage, contract.id)
    }

    advanceContractZone = (): boolean => {
      const upcoming = nextStage(this.activeContract, this.contractStage)
      if (!upcoming) return false
      const previous = this.game
      this.contractStage = upcoming.index
      this.selectTerrain(upcoming.terrain)
      this.game = carryIntoStage(previous, this.game)
      this.game = {
        ...this.game,
        log: record(this.game.log, this.game.clock, {
          stage: this.contractStage,
          actor: 'player',
          kind: 'enteredRoom',
          where: this.game.player.spaceId,
        }),
      }
      return true
    }
    markedRoom = $derived(
      huntSession.markedRoom(this.activeContract, this.contractStage, this.game),
    )
    objectives = $derived(
      huntSession.readObjectives(
        this.activeContract,
        { id: this.selectedTerrain, stage: this.contractStage },
        this.game,
      ),
    )
    inDuel = $derived(this.game.duel !== null)
    finished = $derived(huntIsOver(this.game.outcome))
    calm = $state(false)
    briefed = $state(false)
    briefingReady = $state(false)
    manualOpen = $state(false)
    duelSeat = $state<{ at: Vec2; heading: number; eye: number } | null>(null)

    replayFigure() {
      const frame =
        this.lastReplay?.contractId === this.selectedContract &&
        this.lastReplay.terrain === this.activeContract.terrainSequence[0]
          ? ghostAt(this.lastReplay, this.game.clock, {
              stage: this.contractStage,
              rooms: this.rooms,
            })
          : null
      return ghostFigure(frame, {
        tierId: this.arena.tierId,
        floor: floorOf(
          this.spaceById(frame?.spaceId ?? null) ?? this.arena.spaces[0],
          this.plan.tier,
        ),
      })
    }
    figures = $derived.by(() => {
      const gap = Math.hypot(
        this.game.player.position[0] - this.game.hunter.position[0],
        this.game.player.position[1] - this.game.hunter.position[1],
      )
      const visible = canSeeAtDistance(this.activeContract.environment, {
        distance: gap,
        gyo: this.game.duel?.player.gyo ?? this.game.advancedNen.gyo ?? false,
        targetAuraVisible: this.game.hunter.pool.available > 0,
      })
        ? sightings({
            hunter: this.game.hunter,
            tierId: this.arena.tierId,
            floor: floorOf(
              this.spaceById(this.game.hunter.spaceId) ?? this.arena.spaces[0],
              this.plan.tier,
            ),
            duel: this.game.duel,
          })
        : []
      const ghost = this.replayFigure()
      return ghost ? [...visible, ghost] : visible
    })
    cues = $derived(
      cuesFor({
        echoes: this.game.echoes,
        nen: this.game.player.nen,
        at: this.game.player.position,
        heading: this.game.player.heading,
        duel: this.game.duel,
      }),
    )
    playerNen = $derived(
      this.game.duel
        ? huntDuelNen(this.game.duel.player)
        : explorationNen(this.game.player.nen, this.game.advancedNen),
    )
    hatsuPresentation = $derived(presentHatsu(this.game))
    sealedWalls = $derived(wallsForSeals(this.arena.doorways, this.game.sealedExits))
    capabilities = $derived(capabilitiesOf(this.game.advancedNen))
    strikeNotice = $state('')

    send = (action: HuntAction) => {
      const before = this.game
      this.game = huntReducer(this.game, action)
      if (this.game === before) return
      const flash = hatsuFlash(before, this.game)
      if (flash) this.activeHatsuFlash = { ...flash, seq: ++this.hatsuFlashSeq }
      if (this.replay) {
        const recordMovement =
          action.type !== 'WALKED' || this.game.clock - this.lastReplayMovementAt >= 0.25
        if (recordMovement) {
          recordReplayAction(this.replay, {
            at: this.game.clock,
            stage: this.contractStage,
            action: $state.snapshot(action),
          })
          if (action.type === 'WALKED') this.lastReplayMovementAt = this.game.clock
        }
      }
      if (action.type === 'HATSU') playHuntCue(this.game.hatsu.id)
      if (action.type === 'LAY') playHuntCue('bungee-gum')
      if (action.type === 'TAKE') playHuntCue('trap')
    }
    canLay = $derived(canLayEntrave(this.game))
    canTake = $derived(Boolean(reachableEntrave(this.game)))
    canUseHuntHatsu = $derived(canUseHuntAbility(this.game))
  }
  const session = new HuntSession()

  return session
}
export type HuntSession = ReturnType<typeof createHuntSession>
