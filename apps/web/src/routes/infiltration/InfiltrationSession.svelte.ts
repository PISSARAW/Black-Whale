import { fromStore } from 'svelte/store'
import { bindNenLoadout, equipNen } from '$lib/nen/loadout'
import { onMount, untrack } from 'svelte'
import {
  createNenTechniqueState,
  transitionNen,
  type NenTechniqueAction,
} from '@black-whale/nen-engine'
import { link, locale, t } from '$lib/i18n'
import { modeNumberSlot, modeShortcut, runModeCommand } from '$lib/components/game/modeKeyboard'
import { prepareInfiltrationEscape } from '$lib/components/infiltration/escapeHandoff'
import { explainCover } from '$lib/components/infiltration/missionCopy'
import { buildArena } from '$lib/hunt/arena'
import { buildNavGraph } from '$lib/hunt/navmesh'
import { centroid } from '$lib/tour/hatsu'
import { walkFrameDelta, type WalkPose } from '$lib/tour/walkPose'
import { missionWalk } from '$lib/infiltration/missionWalk'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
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
import { dialogueOptions, type DialogueOptionId } from '$lib/infiltration/social/dialogue'
import { socialStatus } from '$lib/infiltration/social/state'
import {
  consumeInfiltrationArenaCheckpoint,
  type InfiltrationArenaCheckpoint,
} from '$lib/infiltration/arenaBridge'
import { consumeArenaHandoffResult, type ArenaHandoffResult } from '$lib/arena/bridge'

export function createInfiltrationSession() {
  const localeStore = fromStore(locale)
  const linkStore = fromStore(link)
  const tStore = fromStore(t)
  class InfiltrationSession {
    selectedMission = $state<MissionId>('missing-report')
    campaign = $state(initialCampaign())
    training = $state(false)
    arena = $derived(buildArena(MISSIONS[this.selectedMission].terrain))
    graph = $derived(buildNavGraph(this.arena))
    environment = $derived(buildInfiltrationEnvironment(this.arena))
    extraction = $derived(this.arena.spaces[0])
    firstVariant = untrack(() => MISSIONS[this.selectedMission].variants[0].id)
    initialSeed = seedFromText('black-whale-v2')
    selectedVariant = $state(this.firstVariant)
    seed = $state(this.initialSeed)

    freshGame() {
      return createMissionGame({
        missionId: this.selectedMission,
        variantId: this.selectedVariant,
        seed: this.seed,
        arena: this.arena,
        graph: this.graph,
        campaign: this.campaign,
        training: this.training,
      })
    }
    game = $state(this.freshGame())
    tierId = $state(untrack(() => this.arena.tierId))
    position = $state<Vec2>(untrack(() => this.game.player.position))
    jumpTo = $state<string | null>(untrack(() => this.game.player.spaceId))
    jumpAt = $state<Vec2 | null>(untrack(() => this.game.player.position))
    jumpHeading = $state<number | null>(0)
    heading = $state(0)
    currentSpace = $state<Space | null>(untrack(() => this.extraction))
    nen = $state(createNenTechniqueState())
    briefing = $state(true)
    pendingSave = $state<InfiltrationSave | null>(null)
    saveFailed = $state(false)
    manualOpen = $state(false)
    challengeReady = $state(false)
    resultRecorded = false
    handoffRequested = false
    frame = 0

    latestPose: WalkPose | null = null
    owed = 0
    last = 0
    finished = $derived(this.game.outcome !== 'playing')
    missionAction = $derived(planMissionAction(this.game))
    exit = $derived(extractionStatus(this.game))
    social = $derived(socialStatus(this.game))
    canFightToEscape = $derived(
      this.game.outcome === 'identified' && objectivesPermitExtraction(this.game.objectives),
    )
    scenePaused = $derived(
      this.briefing ||
        !!this.pendingSave ||
        this.finished ||
        this.manualOpen ||
        !!this.game.challenge ||
        this.jumpTo !== null,
    )
    destination = $derived(
      this.arena.spaces.find((space) => space.id === this.missionAction?.spaceId) ??
        this.extraction,
    )
    options = $derived(
      this.game.challenge ? dialogueOptions(this.game, this.game.challenge.witnessId) : [],
    )
    scoutRooms = $derived(
      this.game.hatsu.scout?.active
        ? this.arena.spaces.filter((space) =>
            this.graph.edges.get(this.game.hatsu.scout!.spaceId)?.includes(space.id),
          )
        : [],
    )
    anchorRooms = $derived(
      this.arena.spaces.filter(
        (space) =>
          this.game.hatsu.id === 'bungee-gum' &&
          filamentTargets(this.game).some(
            (anchor) => anchor.inReach && anchor.spaceId === space.id,
          ),
      ),
    )
    powerOptions = $derived(
      borrowableHatsu(this.game).map((power) => ({
        id: power.id,
        name: power.name,
        select: () => this.send({ type: 'TARGET_HATSU', abilityId: power.id }),
      })),
    )
    alertFeedback = $derived(
      explainCover(this.game, localeStore.current, tStore.current.infiltration.witnesses),
    )

    roomName = (space: Space | { name: string; nameFr: string } | null | undefined) => {
      return space ? (localeStore.current === 'fr' ? space.nameFr : space.name) : '—'
    }

    placeScene = (facing: number) => {
      this.latestPose = null
      this.currentSpace =
        this.arena.spaces.find((space) => space.id === this.game.player.spaceId) ?? this.extraction
      this.tierId = this.arena.tierId
      this.position = this.game.player.position
      this.jumpTo = this.currentSpace.id
      this.jumpAt = this.position
      this.heading = facing
      this.jumpHeading = facing
      const standard = createNenTechniqueState()
      this.nen =
        this.game.player.nen === 'zetsu'
          ? transitionNen(standard, { type: 'ZETSU' }).state
          : standard
      this.challengeReady = false
      this.resetClock()
    }

    resetClock = () => {
      this.last = 0
      this.owed = 0
    }

    prepareMission = (id: MissionId, variantId: string, missionSeed: number) => {
      this.selectedMission = id
      this.selectedVariant = variantId
      this.seed = missionSeed
      this.game = this.freshGame()
      this.resultRecorded = false
      this.handoffRequested = false
      this.placeScene(0)
    }

    chooseMission = (id: MissionId) => {
      this.prepareMission(id, MISSIONS[id].variants[0].id, this.initialSeed)
    }

    chooseVariant = (variantId: string) => {
      const loadout = this.game.hatsu
      this.prepareMission(this.selectedMission, variantId, this.seed)
      this.send({ type: 'SELECT_HATSU', id: loadout.id })
      this.send({
        type: 'CONFIGURE_HATSU',
        forgerySurface: loadout.forgerySurface,
        disguiseIdentity: loadout.disguiseIdentity,
      })
    }

    restoreMission = (state: InfiltrationState, facing = 0) => {
      this.game = state
      this.training = !!state.training
      this.selectedMission = state.mission.id
      this.selectedVariant = state.mission.variantId
      this.seed = state.mission.seed
      this.briefing = false
      this.resultRecorded = false
      this.handoffRequested = false
      this.placeScene(facing)
    }

    resumeSavedGame = () => {
      const saved = this.pendingSave
      if (!saved) return
      this.pendingSave = null
      this.restoreMission(saved.state, saved.heading ?? 0)
    }

    showNewMissionBriefing = () => {
      this.pendingSave = null
      this.chooseMission('missing-report')
      this.briefing = true
    }

    persistProgress = () => {
      if (!this.briefing && !this.pendingSave && this.game.outcome === 'playing') {
        this.saveFailed = !saveGame(this.game, {
          heading: this.latestPose?.heading ?? this.heading,
        })
      }
    }

    begin = () => {
      this.briefing = false
      this.resetClock()
      this.persistProgress()
    }

    recordResult = () => {
      if (this.resultRecorded || this.handoffRequested || this.game.outcome === 'playing') return
      this.campaign = recordCampaignOutcome(this.campaign, this.game)
      saveCampaign(this.campaign)
      this.resultRecorded = true
    }

    finishMission = () => {
      clearGame()
      if (!this.canFightToEscape) this.recordResult()
    }

    again = () => {
      this.recordResult()
      this.prepareMission(this.selectedMission, this.selectedVariant, this.seed)
      this.briefing = true
    }

    fightToEscape = () => {
      if (!prepareInfiltrationEscape(this.game, this.latestPose?.heading ?? this.heading)) return
      this.handoffRequested = true
      window.location.assign(
        linkStore.current(
          '/arena?opponent=custom&doctrine=binder&difficulty=fighter&format=first-to-three',
        ),
      )
    }

    returnFromArena = (
      checkpoint: InfiltrationArenaCheckpoint<{ selectedMission: MissionId; heading?: number }>,
      result: ArenaHandoffResult | null,
    ) => {
      this.restoreMission(checkpoint.state, checkpoint.context.heading ?? 0)
      if (result?.handoffId === checkpoint.handoffId)
        this.send({ type: 'ARENA_ESCAPE_RESOLVED', result })
      if (this.game.outcome !== 'playing') this.recordResult()
    }

    send = (action: InfiltrationAction) => {
      const prior = this.game
      this.game = infiltrationReducer(this.game, action)
      if (prior === this.game || action.type === 'WALKED') return
      if (action.type === 'CAST_HATSU') playInfiltrationHatsuSound(this.game.hatsu.id)
      if (action.type === 'ZETSU') {
        this.nen = transitionNen(this.nen, {
          type: this.game.player.nen === 'zetsu' ? 'ZETSU' : 'TEN',
        }).state
      }
      if (this.game.outcome === 'playing') this.persistProgress()
      else if (this.game.outcome !== prior.outcome) this.finishMission()
    }

    answer = (optionId: DialogueOptionId) => {
      this.send({ type: 'ANSWER', optionId })
    }

    act = () => {
      if (this.exit === 'available') this.send({ type: 'EXTRACT' })
      else if (this.missionAction?.available) this.send({ type: this.missionAction.action })
    }

    moveScoutTo = (space: Space) => {
      this.send({
        type: 'SCOUT_MOVE',
        position: centroid(space),
        spaceId: space.id,
        visibleToGuard: this.game.witnesses.some((witness) => witness.spaceId === space.id),
      })
    }

    useStandardNen = (action: NenTechniqueAction) => {
      if (this.scenePaused) return
      if (
        (action.type === 'TEN' && this.game.player.nen === 'zetsu') ||
        (action.type === 'ZETSU' && this.game.player.nen !== 'zetsu')
      )
        this.send({ type: 'ZETSU' })
      else this.nen = transitionNen(this.nen, action).state
    }

    openHelp = () => {
      if (document.pointerLockElement) document.exitPointerLock()
      this.manualOpen = !this.manualOpen
      this.resetClock()
    }

    onKeyDown = (event: KeyboardEvent) => {
      if (this.finished || this.pendingSave) return
      const code = modeShortcut(event)
      if (code === '?' && !this.briefing && !this.game.challenge)
        return runModeCommand(event, this.openHelp)
      if (!code || this.manualOpen) return
      this.handleAction(event, code)
    }

    handleAction(event: KeyboardEvent, code: string) {
      const slot = modeNumberSlot(code)
      if (this.game.challenge) {
        const option = this.options[slot]
        if (option?.available) runModeCommand(event, () => this.answer(option.id))
        return
      }
      if (this.briefing) {
        const ability = INFILTRATION_HATSU[slot]
        if (ability) runModeCommand(event, () => equipNen(ability.id))
        if (code === 'Enter') runModeCommand(event, this.begin)
        return
      }
      if (code === 'KeyV') runModeCommand(event, () => this.send({ type: 'DIVERT' }))
    }

    paused() {
      return (
        this.briefing ||
        this.pendingSave ||
        this.finished ||
        this.manualOpen ||
        this.jumpTo ||
        (this.game.challenge && !this.challengeReady)
      )
    }

    tick = (now: number) => {
      this.frame = requestAnimationFrame(this.tick)
      const elapsed = this.last === 0 ? 0 : walkFrameDelta(this.last, now)
      this.last = now
      if (this.paused()) return
      this.owed = Math.min(0.25, this.owed + elapsed)
      this.send(
        missionWalk(
          this.game,
          this.latestPose ?? { position: this.position, spaceId: this.currentSpace?.id ?? null },
          elapsed,
        ),
      )
      this.advanceMission()
    }

    advanceMission() {
      while (this.owed >= INFILTRATION_DT && this.game.outcome === 'playing') {
        const before = this.game.challenge
        this.game = updateInfiltration(this.game, {
          dt: INFILTRATION_DT,
          graph: this.graph,
          arena: this.arena,
          environment: this.environment,
        })
        this.owed -= INFILTRATION_DT
        if (!before && this.game.challenge) {
          this.challengeReady = false
          this.persistProgress()
          break
        }
      }
      if (this.finished) this.finishMission()
    }

    onHide = () => {
      this.persistProgress()
      if (this.finished) this.recordResult()
    }
  }
  const session = new InfiltrationSession()
  $effect(() =>
    bindNenLoadout(
      session.briefing && session.game.clock === 0 ? INFILTRATION_HATSU.map(({ id }) => id) : [],
      localeStore.current === 'fr'
        ? 'Équipez une technique d’infiltration pendant le briefing.'
        : 'Equip an infiltration technique during the briefing.',
      (id) => session.send({ type: 'SELECT_HATSU', id }),
    ),
  )

  onMount(() => {
    session.campaign = loadCampaign() ?? session.campaign
    session.pendingSave = loadGame()
    const checkpoint = consumeInfiltrationArenaCheckpoint<{
      selectedMission: MissionId
      heading?: number
    }>(sessionStorage)
    if (checkpoint) {
      session.pendingSave = null
      session.returnFromArena(checkpoint, consumeArenaHandoffResult(sessionStorage))
    } else session.chooseMission(session.selectedMission)

    const autosave = setInterval(session.persistProgress, 3000)
    window.addEventListener('keydown', session.onKeyDown)
    window.addEventListener('pagehide', session.onHide)
    document.addEventListener('visibilitychange', session.resetClock)
    session.frame = requestAnimationFrame(session.tick)
    return () => {
      clearInterval(autosave)
      window.removeEventListener('keydown', session.onKeyDown)
      window.removeEventListener('pagehide', session.onHide)
      document.removeEventListener('visibilitychange', session.resetClock)
      cancelAnimationFrame(session.frame)
      session.onHide()
    }
  })

  return session
}
export type InfiltrationSession = ReturnType<typeof createInfiltrationSession>
