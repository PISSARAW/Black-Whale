import { fromStore } from 'svelte/store'
import { untrack } from 'svelte'
import type { Sighting } from '$lib/arena/intel'
import { emptyNotebook, observe } from '$lib/arena/notebook'
import { CAMERA_DEFAULTS } from '$lib/arena/drive'
import { type SoloVerdict } from '$lib/arena/solo'
import { createPlayerNen } from '$lib/arena/nenPerception'
import { DuelView } from '$lib/arena/duel/drive'
import { type ArenaDifficulty, type OpponentDoctrine } from '$lib/arena/ai'
import { arenaHatsuEffect } from '$lib/arena/hatsu'
import { arenaDefinition } from '$lib/arena/hatsu/contract'
import { zoneFromPitch } from '$lib/arena/targeting'
import { ArenaSoundtrack } from '$lib/arena/soundtrack'
import { playArenaHatsu } from '$lib/arena/audio'
import { EMPTY_STATS, type ArenaStats } from '$lib/arena/progression'
import { pursuitShip } from '$lib/arena/pursuitMap'
import { WAREHOUSE_SECTOR_ID, buildCombatTerrain, arenaSetup } from '$lib/arena/terrain'
import { createArenaSectorSnapshot } from '$lib/arena/sectorPersistence'
import { arenaSectorSituation } from '$lib/arena/sectorTour'
import { ARENA_CHALLENGES } from '$lib/arena/challenges/catalogue'
import { evaluateChallenge, evaluateChallengeProgress } from '$lib/arena/challenges/evaluate'
import { arenaObjective } from '$lib/arena/challenges/label'
import type { ChallengeObjective } from '$lib/arena/challenges/types'
import { ArenaRecorder } from '$lib/arena/replay/recorder'
import type { ArenaReplay } from '$lib/arena/replay/types'
import { arenaFighter, arenaFighterColour } from '$lib/arena/fighting'
import { arenaBlinkyWorld } from '$lib/arena/blinkyWorld'
import { exchangeMotion, visibleExchange } from '$lib/arena/exchangeMotion'
import { reducedMotion } from '$lib/tour/comfort'
import { type ArenaOpponentId } from '$lib/arena/experience'
import { ARENA_FORMATS, type ArenaFormatId } from '$lib/arena/formats'
import { V3_OPPONENTS } from '$lib/arena/adaptation'
import { initialArenaMatchState, type ArenaActionCounts } from '$lib/arena/match'
import { DEFAULT_REPLAY_MATCH, type ArenaReplayMatch } from '$lib/arena/replay/types'
import { arenaPov } from '$lib/arena/pov'
import { readAura } from '$lib/combat/perception'
import { seesAcrossSector } from '$lib/combat/sector'
import { lineOfSightClear, STRIKE_RANGE } from '$lib/combat/resolve'
import { floorOf, theShip, crossingsOn, spaceAt } from '$lib/tour/blueprint'
import { TIER5_PARCEL_ACTIVITY } from '$lib/tour/simulation/tier5Loop'
import { localizeHatsu } from '$lib/i18n/hatsu'
import { activeHatsu } from '$lib/nen/hatsuState'
import { ModeNenState } from '$lib/nen/modeState.svelte'
import type { Apparition } from '$lib/tour/apparitions'
import type { Space, Structure, Vec2 } from '@black-whale/scene-kit/tour/types'
import { blockerAt, distance, facing } from '$lib/arena/sceneGeometry'
import { link, locale, t } from '$lib/i18n'
import type { PageData } from './$types'
import { arenaNen } from '$lib/nen/tourAdapters'
import { detectWithEn } from '@black-whale/nen-engine'
import type { FighterId } from '@black-whale/clash/types'
import { createKeyboardMapper, defaultBindings } from '$lib/fighting/fightInputBindings'
import { createHeldDirection, type ArenaDirection } from '$lib/arena/moveSlot'
import { type CommandAnimation } from '$lib/arena/nenCommands'
import { arenaSelfBody } from '$lib/arena/selfBody'
import { arenaOpponentActor } from '$lib/arena/combatActors'
import { arenaDuelPresence } from '$lib/arena/duelPresence'
import { arenaFootworkAvailable, RUSH_STOP_DISTANCE } from '$lib/arena/rush'
import { ryuDistribution } from '$lib/combat/ryu'
import { arenaReturnHref, type ArenaHandoff } from '$lib/arena/bridge'

type ArenaPanel = 'map' | 'status' | 'ryu' | 'keys' | 'match' | 'camera'
export function createArenaSession(readData: () => PageData) {
  const data = $derived(readData())
  const localeStore = fromStore(locale)
  const linkStore = fromStore(link)
  const tStore = fromStore(t)
  const reducedMotionStore = fromStore(reducedMotion)
  const activeHatsuStore = fromStore(activeHatsu)
  class ArenaSession {
    get data() {
      return data
    }
    DT = 1 / 60
    terrain = untrack(() => buildCombatTerrain(data.terrainId, data.quickPlay))
    ship = pursuitShip(theShip(), this.terrain)
    persistentSector = this.terrain.id === WAREHOUSE_SECTOR_ID
    plan = $state(this.ship.plans.get(this.terrain.tierId)!)
    ground = $derived(floorOf(this.terrain.space, this.plan.tier))
    soundtrack = new ArenaSoundtrack()
    game = $state.raw(this.freshGame())
    book = $state.raw(emptyNotebook())

    onSighting = (sighting: Sighting) => {
      this.book = observe(this.book, sighting)
      if (this.audibleOpponent) playArenaHatsu('impact', null, this.audibleOpponent)
    }
    started = $state(false)
    briefingOpen = $state(untrack(() => !data.quickPlay))
    manualOpen = $state(false)
    arenaPanel = $state<ArenaPanel | null>(null)
    position = $state<Vec2>(this.terrain.spawns[0])
    heading = $state(0)
    lookPitch = $state(0)
    aimedSolidAt = $state<Structure | null>(null)
    currentSpace = $state<Space | null>(null)
    view = new DuelView()
    tierId = $state(this.terrain.tierId)
    sectorSnapshot = $state(createArenaSectorSnapshot())

    nameOf = (entity: Space | { name: string; nameFr: string } | undefined) => {
      if (!entity) return ''
      return localeStore.current === 'fr' ? entity.nameFr : entity.name
    }

    selectTier = (id: string) => {
      if (id !== this.terrain.tierId) return
      this.tierId = id
      const newPlan = this.ship.plans.get(id)
      if (newPlan) this.plan = newPlan
    }
    crossings = $derived(crossingsOn(this.ship, this.tierId))
    decks = $derived(
      this.ship.decks.map((tier) => ({
        id: tier.id,
        label: this.nameOf(tier),
        active: tier.id === this.tierId,
      })),
    )
    jumpTo = $state<string | null>(this.terrain.space.id)
    jumpAt = $state<Vec2 | null>(this.terrain.spawns[0])
    jumpHeading = $state<number | null>(facing(this.terrain.spawns[0], this.terrain.spawns[1]))
    jumpPitch = $state<number | null>(null)

    agreed: Vec2 = this.terrain.spawns[0]
    frame = 0
    owed = 0
    last = 0
    commandAnimation = $state<CommandAnimation | null>(null)
    camera = $state({ ...CAMERA_DEFAULTS })
    heldDirection = createHeldDirection()

    onStick = (value: Vec2 | null) => {
      this.heldDirection.setStick(value)
      this.moveDirection = this.heldDirection.current()
    }
    clashKeyboard = createKeyboardMapper()
    clashBindings = $state(defaultBindings())
    clashAuraHeld = false
    clashGuardHeld = false
    touchGuardHeld = false
    rushTime = $state(0)
    rushAttack = false
    moveDirection = $state<ArenaDirection>(null)
    hatsuNote = $state<{ feedback: string[]; until: number } | null>(null)
    commandAnimationSeq = $state(0)
    hatsuAnimationSeq = $state(0)
    lesson = $state(0)
    initial = untrack(() => data)
    opponentDoctrine = $state<OpponentDoctrine>(this.initial.doctrine)
    difficulty = $state<ArenaDifficulty>(this.initial.difficulty)
    formatId = $state<ArenaFormatId>(this.initial.formatId)
    opponentId = $state<ArenaOpponentId>(this.initial.opponentId)
    fighterId = $state<FighterId>(this.initial.fighterId)
    opponentFighterId = $state<FighterId>(this.initial.opponentFighterId)

    recorder!: ArenaRecorder
    objective = $state(untrack(() => data.objective))
    arcade = $state(untrack(() => data.arcade))
    solo = $state<SoloVerdict | null>(null)
    practice = false
    lastReplay = $state.raw<ArenaReplay | null>(null)
    stats = $state<ArenaStats>({ ...EMPTY_STATS })
    actionCounts = $state<ArenaActionCounts>({})
    bestGrade = $state<string | null>(null)
    graded = $state(false)
    selectedChallengeId = $state<string | null>(this.initial.challengeId)
    sourceHandoff = $state<ArenaHandoff | null>(null)
    returnHref = $derived(arenaReturnHref(this.sourceHandoff))
    missionId = $state<string | null>(this.initial.missionId)

    returnLabel = (): string => {
      if (this.sourceHandoff?.sourceMode === 'INFILTRATION')
        return localeStore.current === 'fr'
          ? "Retourner à l'infiltration"
          : 'Return to infiltration'
      if (this.sourceHandoff?.sourceMode === 'INVESTIGATION')
        return localeStore.current === 'fr' ? "Retourner à l'enquête" : 'Return to investigation'
      return localeStore.current === 'fr' ? 'Retourner à la traque' : 'Return to the hunt'
    }

    commandTimer: number | undefined
    hideOpponentIntent = $derived(this.replayMatch().bossRule === 'no-visible-intent')
    pov = $derived(visibleExchange(arenaPov(this.game, 'player'), this.hideOpponentIntent))
    reading = $derived(readAura(this.pov.player, this.pov.opponent))
    carriedHatsu = $derived(
      activeHatsuStore.current
        ? localizeHatsu(activeHatsuStore.current, localeStore.current)
        : null,
    )
    hatsuEffect = $derived(arenaHatsuEffect(activeHatsuStore.current))
    hatsuDefinition = $derived(arenaDefinition(activeHatsuStore.current))
    playerAt = $derived(this.game.player.position)
    opponentAt = $derived(this.game.opponent.position)
    visibleOpponentAt = $derived(
      seesAcrossSector(this.game, 'player') &&
        lineOfSightClear(this.game.terrain.walls, this.playerAt, this.opponentAt)
        ? this.opponentAt
        : null,
    )
    opponentVisible = $derived(this.visibleOpponentAt !== null)
    opponentGap = $derived(distance(this.playerAt, this.opponentAt))
    inRange = $derived(this.opponentVisible && this.opponentGap <= STRIKE_RANGE)
    rushAvailable = $derived(
      this.opponentGap > RUSH_STOP_DISTANCE && arenaFootworkAvailable(this.game.player),
    )
    aimedZone = $derived(zoneFromPitch(this.lookPitch))
    extendedNen = new ModeNenState()
    projectNen = createPlayerNen()
    playerNen = $derived(this.projectNen(this.game.player, this.extendedNen.value.on))
    opponentNen = $derived(arenaNen(this.pov.opponent))
    sensedOpponent = $derived(
      (!this.opponentVisible || this.reading.concealed) &&
        this.playerNen.en !== null &&
        detectWithEn({ at: this.playerAt, nen: this.playerNen }, [
          { id: 'arena-opponent', at: this.game.opponent.position },
        ]).length > 0,
    )
    playerFighter = $derived(arenaFighter(this.fighterId))
    opponentFighter = $derived(arenaFighter(this.opponentFighterId))
    playerSpaceId = $derived(
      spaceAt(this.plan, this.game.player.position)?.id ?? this.terrain.space.id,
    )
    opponentSpaceId = $derived(
      spaceAt(this.plan, this.game.opponent.position)?.id ?? this.terrain.space.id,
    )
    sectorReturnHref = $derived(
      this.persistentSector
        ? linkStore.current(
            `/tour?world=${this.sectorSnapshot.simulation.mode === 'FREE_LIFE' ? 'free' : 'alternative'}&space=${this.playerSpaceId}`,
          )
        : null,
    )
    playerBeat = $derived(exchangeMotion(this.pov, 'player'))
    opponentBeat = $derived(exchangeMotion(this.pov, 'opponent'))
    playerMotion = $derived(this.playerBeat.motion)
    audibleOpponent = $derived(
      this.opponentVisible && !this.reading.concealed
        ? { at: this.opponentAt, spaceId: this.opponentSpaceId }
        : null,
    )
    opponentPresence = $derived(
      arenaDuelPresence({
        state: this.pov,
        subject: 'opponent',
        fighterId: this.opponentFighterId,
        motion: this.opponentBeat.motion,
      }),
    )
    opponentActor = $derived<Apparition[]>([
      arenaOpponentActor({
        fighter: this.opponentFighter,
        state: this.game.opponent,
        motion: this.opponentBeat.motion,
        contact: reducedMotionStore.current ? undefined : this.opponentBeat.contact,
        intentVisible: Boolean(this.pov.opponent.intent),
        ground: this.ground,
        spaceId: this.opponentSpaceId,
        tierId: this.terrain.tierId,
        colour: arenaFighterColour(this.opponentFighterId),
        nen: this.opponentNen,
        expression: this.opponentPresence.expression,
        heading: facing(this.game.opponent.position, this.game.player.position) + Math.PI,
      }),
    ])
    selfActor = $derived(
      arenaSelfBody({
        fighter: this.playerFighter,
        state: this.game.player,
        motion: this.playerMotion,
        contact: reducedMotionStore.current ? undefined : this.playerBeat.contact,
        at: this.position,
        heading: this.heading,
        place: {
          spaceId: this.playerSpaceId,
          tierId: this.terrain.tierId,
          ground: this.ground + this.game.player.height,
        },
        perspective: this.camera.free ? 'first-person' : 'third-person',
        nen: this.playerNen,
      }),
    )
    opponentWalls = $derived(blockerAt(this.game.opponent.position, this.opponentSpaceId))
    selectedChallenge = $derived(
      ARENA_CHALLENGES.find((challenge) => challenge.id === this.selectedChallengeId) ?? null,
    )
    activeFormat = $derived(
      ARENA_FORMATS.find(({ id }) => id === this.formatId) ?? ARENA_FORMATS[0],
    )
    activeOpponentProfile = $derived(V3_OPPONENTS.find(({ id }) => id === this.opponentId) ?? null)
    opponentDisplayName = $derived(this.opponentFighter.name)
    remainingSeconds = $derived(
      this.activeFormat.timeLimit === null
        ? null
        : Math.max(0, this.activeFormat.timeLimit - this.game.clock),
    )
    waitingForRequiredAction = $derived(
      Boolean(
        this.activeFormat.requiredAction &&
        this.game.player.score >= this.activeFormat.scoreToWin &&
        !this.actionCounts[this.activeFormat.requiredAction],
      ),
    )
    challengeResult = $derived(
      this.selectedChallenge && this.lastReplay
        ? evaluateChallenge(this.selectedChallenge, this.lastReplay)
        : null,
    )
    challengeProgress = $derived(
      this.selectedChallenge
        ? evaluateChallengeProgress(this.selectedChallenge, {
            state: this.game,
            actions: this.actionCounts,
            stats: this.stats,
          })
        : null,
    )
    detailedRyu = $derived(ryuDistribution(this.game.player))
    sceneWorld = $derived(arenaBlinkyWorld(this.game))
    sectorLead = $derived(
      this.sectorSnapshot.simulation.activities[TIER5_PARCEL_ACTIVITY]?.stage ?? 'UNNOTICED',
    )
    sectorSituation = $derived(arenaSectorSituation(this.sectorSnapshot))

    objectiveLabel = (objective: ChallengeObjective) => {
      return arenaObjective(objective, tStore.current.arena.ui.objective)
    }

    sectorResolutionLabel = (): string => {
      const resolution = this.sectorSnapshot.lastResolution
      if (resolution === 'controlled')
        return localeStore.current === 'fr' ? 'Secteur sous contrôle' : 'Sector under control'
      if (resolution === 'exposed')
        return localeStore.current === 'fr'
          ? 'Victoire, mais couverture perdue'
          : 'Victory, but cover blown'
      if (resolution === 'intercepted')
        return localeStore.current === 'fr'
          ? 'Interception de la sécurité'
          : 'Security intervention'
      return localeStore.current === 'fr' ? 'Hisoka conserve le secteur' : 'Hisoka holds the sector'
    }

    freshGame(
      match: ArenaReplayMatch = {
        ...DEFAULT_REPLAY_MATCH,
        formatId: data.formatId,
        objective: data.objective,
        opponentId: data.opponentId,
        challengeId: data.challengeId,
        missionId: data.missionId,
        fighterId: data.fighterId,
        opponentFighterId: data.opponentFighterId,
      },
    ) {
      return initialArenaMatchState(arenaSetup(this.terrain), match)
    }

    replayMatch(): ArenaReplayMatch {
      return {
        formatId: this.formatId,
        opponentId: this.opponentId,
        challengeId: this.selectedChallengeId,
        missionId: this.missionId,
        bossRule: this.activeOpponentProfile?.bossRule ?? null,
        fighterId: this.fighterId,
        opponentFighterId: this.opponentFighterId,
        objective: this.objective,
        arcade: this.arcade,
        nenRules: 'clash',
      }
    }
  }
  const session = new ArenaSession()

  return session
}
export type ArenaSession = ReturnType<typeof createArenaSession>
