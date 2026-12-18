<script lang="ts">
  import { trackView } from '$lib/search/currentView'
  import { grimmelBodyIsInCast, type GrimmelPossession } from '$lib/tour/grimmel'
  import TourSectorEntry from './TourSectorEntry.svelte'
  import { createTouristControls } from './touristControls'
  import { onDestroy, onMount, untrack } from 'svelte'
  import { goto } from '$app/navigation'
  import { page } from '$app/stores'
  import TourPageIntro from '$lib/components/tour/TourPageIntro.svelte'
  import TourPageDialogs from '$lib/components/tour/TourPageDialogs.svelte'
  import TourPageStage from '$lib/components/tour/TourPageStage.svelte'
  import TourMelodyConcert from '$lib/components/tour/TourMelodyConcert.svelte'
  import TourSecretCard from '$lib/components/tour/TourSecretCard.svelte'
  import { concertWorld, type ConcertPerformance } from '$lib/tour/melodyConcert'
  import { applyMangaView } from '$lib/tour/mangaRequest.svelte'
  import TourWorkspace from '$lib/components/tour/TourWorkspace.svelte'
  import { activeHatsu, activateHatsu } from '$lib/nen/hatsuState'
  import {
    beginTourVision,
    endTourVision,
    projectLaplaceNen,
    playLaplaceReport,
    reachLaplaceBody,
    updateLaplaceWorld,
    watchLaplaceBeat,
  } from '$lib/tour/pageLaplace.svelte'
  import { LaplaceTimeline } from '$lib/tour/laplaceTimeline'
  import { hatsuById, type HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
  import { localizeHatsu } from '$lib/i18n/hatsu'
  import { doubleFacePair } from '$lib/tour/hatsuBook'
  import { exchangeHands } from '$lib/tour/convertHands'
  import type { ConvertHandsCast } from '$lib/tour/ConvertHandsGesture'
  import type { GhostwriterCue } from '$lib/tour/LovelyGhostwriterView'
  import type { SkillHunterPropCue } from '$lib/tour/SkillHunterPropView'
  import type { GalleryFakeCast } from '$lib/tour/galleryFake'
  import {
    reachableGallerySolid,
    requiresAimedCast,
    aimedCastTarget,
    routeAimedCast,
  } from '$lib/tour/pageCastRouting'
  import { copyReportHint, ghostwriterCueFor, propCueFor } from '$lib/tour/pageReportGestures'
  import type { Reach } from '$lib/tour/cast/reach'
  import { link, t } from '$lib/i18n'
  import { locale } from '$lib/i18n'
  import { theShip } from '$lib/tour/blueprint'
  import { reducedMotion } from '$lib/tour/comfort'
  import { presentationFor, type AbilitySurfaceAdapter } from '$lib/nen/abilityPresentation'
  import {
    tourAbilitySurfaceAdapter,
    tourSupportsAbility,
    type TourAbilityCommand,
  } from '$lib/tour/abilitySurface'
  import { flashFor, type TourFlash } from '$lib/tour/apparitions'
  import { TourChromeState } from '$lib/tour/pageChrome.svelte'
  import { TourHatsuAudio } from '$lib/tour/pageHatsuAudio.svelte'
  import { provenanceClass } from '$lib/tour/pagePresentation'
  import { playTourHatsuSound } from '$lib/tour/hatsuSound'
  import { hearTheRoom } from '$lib/tour/cast/hearing'
  import { punchRuns } from '$lib/tour/punch'
  import { daysLeft } from '$lib/tour/decipher'
  import { accrueEmperorTime, isTheVisitors, settleEmperorLifespan } from '$lib/tour/emperor'
  import { loadTourEmperorHours, saveTourEmperorHours } from '$lib/nen/persistence'
  import { TourWorldTicker } from '$lib/tour/pageWorldTicker'
  import {
    TourHatsuSession,
    type AppliedTourNenTransition,
  } from '$lib/tour/pageHatsuSession.svelte'
  import TourPostcardModal from '$lib/components/tour/TourPostcardModal.svelte'
  import { TourHatsuView } from '$lib/tour/pageHatsuView.svelte'
  import { type CastHand } from '$lib/tour/pageCasting'
  import { TourCastController } from '$lib/tour/pageCastController'
  import {
    EMPTY_WORLD,
    onFloorOf,
    TAKES_ORDERS,
    TOUR_KINDS,
    wearTheMask,
    disturbTourProjection,
    type TourReport,
    type TourWorld,
  } from '$lib/tour/hatsu'
  import { TourCastView } from '$lib/tour/pageCastView.svelte'
  import { TourBodyView } from '$lib/tour/pageBodyView.svelte'
  import { NO_CAST, readingIsFelt, spacesForLocation } from '$lib/tour/cast'
  import { NO_HOUR } from '$lib/tour/hour'
  import { viewsForSpace } from '$lib/tour/mangaViews'
  import { diningVisitActors } from '$lib/tour/diningVisitActors'
  import { evolveTourSimulation, type TourSimulationV1 } from '$lib/tour/simulation/state'
  import { loadTourSimulation, saveTourSimulation } from '$lib/tour/simulation/persistence'
  import { nenSimulationFor } from '$lib/tour/simulation/nenSession'
  import { ensureNenPilotZone } from '$lib/tour/simulation/nenEnvironment'
  import { WAREHOUSE_SPACE } from '$lib/tour/warehouseView'
  import {
    ARENA_SECTOR_STORAGE_KEY,
    parseArenaSector,
    type ArenaSectorSnapshot,
  } from '$lib/arena/sectorPersistence'
  import { safeStorageGet } from '$lib/arena/storage'
  import { projectArenaSectorIntoTour } from '$lib/arena/sectorTour'
  import TourNenProfilePanel from '$lib/components/tour/TourNenProfilePanel.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const cast = $derived(data?.cast ?? NO_CAST)
  /**
   * And what time that event happens at, which two windows in three hundred and
   * fourteen spaces read. Arbitrated on the server — see `$lib/tour/hour` — so
   * the sky behind the bay and the people in the rooms come from one answer.
   */
  const hour = $derived(data?.hour ?? NO_HOUR)

  const ship = theShip()
  const laplace = new LaplaceTimeline()
  let inVision = $state(false)
  const chrome = new TourChromeState()
  const hatsuAudio = new TourHatsuAudio()
  chrome.watch()
  import { createTourVisit } from './tourVisit.svelte'
  import { createTourReadouts } from './tourReadouts.svelte'
  let simulation = $state<TourSimulationV1 | null>(null)
  let arenaSector = $state<ArenaSectorSnapshot | null>(null)
  let previousPressure: 'none' | 'ren' | 'on' = 'none'
  const visit = createTourVisit({
    ship,
    chrome,
    get url() {
      return $page.url
    },
    get cast() {
      return cast
    },
    get world() {
      return world
    },
    get bodyView() {
      return bodyView
    },
    get availableCastPosts() {
      return availableCastPosts
    },
    get arenaSector() {
      return arenaSector
    },
  })
  const {
    navigation,
    nameOf,
    sourceOf,
    named,
    provenanceLabel,
    restartTserriednichRoute,
    closeTserriednichRoute,
    copyViewpoint,
    crossingLabel,
    keyboard,
    ask,
    close,
    goToSpace,
    selectTier,
  } = visit
  const grimmelPractice = $derived(visit.grimmelPractice)
  const grimmelPracticeCast = $derived(visit.grimmelPracticeCast)
  const tourMode = $derived(visit.tourMode)
  const routeActive = $derived(visit.routeActive)
  const routeHref = $derived(visit.routeHref)
  const diningRouteActive = $derived(visit.diningRouteActive)
  const diningHref = $derived(visit.diningHref)
  const tierId = $derived(visit.tierId)
  const diningActors = $derived(diningVisitActors(ship, tierId, tourMode))
  const currentSpace = $derived(visit.currentSpace)
  const fallback = $derived(visit.fallback)
  const touch = $derived(visit.touch)
  const position = $derived(visit.position)
  const heading = $derived(visit.heading)
  const aimedAt = $derived(visit.aimedAt)
  const aimedSolidAt = $derived(visit.aimedSolidAt)
  const plan = $derived(visit.plan)
  const deck = $derived(visit.deck)
  $effect(() => {
    return trackView($page.url, {
      tier: deck?.id,
      space: currentSpace?.id,
      chapter: cast.chapterNumber,
    })
  })
  const french = $derived(visit.french)
  const sectorSituation = $derived(visit.sectorSituation)
  const sortedSpaces = $derived(visit.sortedSpaces)
  const linkPrompt = $derived(visit.linkPrompt)
  const touchUseLabel = $derived(visit.touchUseLabel)
  const crossings = $derived(visit.crossings)
  let world = $state<TourWorld>({ ...EMPTY_WORLD, emperorLifeHours: loadTourEmperorHours() })
  let convertHandsCast = $state<(ConvertHandsCast & { reach: Reach }) | null>(null)
  let convertHandsSequence = 0

  function finishConvertHands(sequence: number, touched: boolean) {
    const cast = convertHandsCast
    if (!cast || cast.sequence !== sequence) return
    convertHandsCast = null
    if (!touched || !hatsuSession.canUse(activeKind)) return
    if (activeKind === 'identity-swap' || openPages?.includes('identity-swap')) {
      updateWorld(exchangeHands(world, cast.characterId))
      announceBodyReach(cast.reach)
    }
  }
  let concert = $state<ConcertPerformance>({ mode: null, playing: false })
  const sceneWorld = $derived({ ...concertWorld(world, concert), vestiges: cast.vestiges })
  hatsuAudio.watch(() => sceneWorld)
  let now = $state(Date.now())
  $effect(() => {
    const i = setInterval(() => {
      now = Date.now()
    }, 100)
    return () => clearInterval(i)
  })
  const isAutopilot = $derived(
    world.body.autopilotUntil !== null && world.body.autopilotUntil > now,
  )
  let report = $state<TourReport | null>(null)
  let flash = $state<(TourFlash & { seq: number }) | null>(null)
  let flashes = 0
  let propCue = $state.raw<SkillHunterPropCue | null>(null)
  let propSequence = 0
  let chainTarget = $state.raw<{
    sequence: number
    id: string
    characterId: string
    kind: string
  } | null>(null)
  let chainSequence = 0
  let ghostwriterCue = $state.raw<GhostwriterCue | null>(null)
  function show(shown: TourReport) {
    const seen = flashFor({ report: shown, from: position, heading }, ship, world)
    const source = $activeHatsu
    const copyHint = copyReportHint(shown.kind, $t.tour.hatsu.reports)
    if (copyHint) readouts.note = { line: copyHint, until: Date.now() + NOTE_MS }
    const nextSequence = () => ++propSequence
    const heldProp = propCueFor(shown, nextSequence)
    if (heldProp) propCue = heldProp
    const ghostwriter = ghostwriterCueFor(
      shown,
      { ship, world, nameOf },
      { words: $t.tour.hatsu.verse, nextSequence },
    )
    if (ghostwriter) ghostwriterCue = ghostwriter
    playLaplaceReport(laplace, () => {
      if (seen) flash = { ...seen, seq: ++flashes }
      playTourHatsuSound(source, shown)
    })
  }
  const worldAccess = { read: () => world, update: (next: TourWorld) => (world = next) }
  function updateWorld(next: TourWorld) {
    // Leaving the technique settles its elapsed cost before replacing the world.
    const settled = settleEmperorLifespan(world, next, Date.now())
    if (world.book.stolenFrom && !settled.book.stolenFrom)
      bodyView.releaseDrainedBody(world.book.stolenFrom)
    if (laplace.phase === 'idle' && settled.emperorLifeHours !== world.emperorLifeHours)
      saveTourEmperorHours(settled.emperorLifeHours ?? 0)
    updateLaplaceWorld(laplace, worldAccess, settled)
  }
  const ticker = new TourWorldTicker({
    read: () => ({ world, ship, position, standingIn: currentSpace?.id ?? null }),
    updateWorld,
    updateReport: (next) => (report = next),
    show,
  })
  const hatsuView = new TourHatsuView({
    active: () => $activeHatsu,
    world: () => world,
    locale: () => $locale,
    tuneName: (air) => $t.tour.hatsu.tunes[air],
  })
  const technique = $derived(hatsuView.technique)
  const grimmelActive = $derived(technique?.kind === 'arrow')
  let grimmelPossession = $state.raw<GrimmelPossession | null>(null)
  let fireGrimmel = $state<(() => void) | null>(null)
  const grimmelBodyName = $derived(
    cast.members.find((member) => member.characterId === grimmelPossession?.body.human?.identity)
      ?.name ??
      (grimmelPractice && grimmelPossession?.body.id === 'cast:balsamilco-might'
        ? 'Balsamilco'
        : undefined),
  )
  const openPages = $derived(hatsuView.openPages)
  const controlKeys = $derived(hatsuView.controlKeys)
  const hands = $derived(hatsuView.hands)
  const tunes = $derived(hatsuView.tunes)
  const twoHanded = $derived(hatsuView.twoHanded)
  const selfCastable = $derived(hatsuView.selfCastable)
  /**
   * The word the wheel offers to whatever this technique has already sent out.
   *
   * Only the three that leave something standing in a room have one — the
   * double, the owl, the insect — and for them the second place on the wheel
   * changes its orders rather than casting again. `null` everywhere else,
   * which is what keeps the wheel from opening on a technique that is only
   * ever cast.
   */
  const orders = $derived(
    !technique || !TAKES_ORDERS.has(technique.kind)
      ? null
      : technique.kind === 'guardian'
        ? $t.tour.hatsu.double.watch
        : technique.kind === 'surveillance'
          ? $t.tour.hatsu.owl.watch
          : $t.tour.hatsu.insect.orders,
  )
  let nextHand = $state<Record<CastHand, 'sun' | 'moon'>>({
    first: 'sun',
    second: 'sun',
    third: 'sun',
  })
  const casting = new TourCastController({
    isVision: () => inVision,
    read: () => ({
      world: { ...world, vestiges: cast.vestiges },
      ship,
      activeKind: technique?.kind ?? null,
      pages: openPages,
      hands: nextHand,
      currentSpace,
      aimedAt,
      aimedSolidAt,
      position,
      heading,
    }),
    updateWorld,
    updateReport: (next) => (report = next),
    updateHands: (next) => (nextHand = next),
    show,
    goToSpace,
    vowRules: (subjectId) => {
      const subjectName =
        subjectId === 'self' ? $t.tour.hatsu.vow.self : nameOf(ship.spaces.get(subjectId)!)
      return [$t.tour.hatsu.vow.ruleA(subjectName), $t.tour.hatsu.vow.ruleB(subjectName)]
    },
  })
  const simulationAccess = {
    readSimulation: () => simulation,
    writeSimulation: (next: TourSimulationV1) => (simulation = next),
  }
  const projectNen = (applied: AppliedTourNenTransition) =>
    projectLaplaceNen(
      laplace,
      {
        ...simulationAccess,
        cast: castView,
        position,
        spaceId: currentSpace?.id ?? null,
        previousPressure,
        writePressure: (next) => (previousPressure = next),
        note: (cause) => hatsuSession.note(cause),
      },
      applied,
    )
  const hatsuSession = new TourHatsuSession({
    isVision: () => inVision,
    readActivation: () => ({
      ship,
      activeKind: technique?.kind ?? null,
      hasAura: Boolean($activeHatsu),
      position,
      spaceId: currentSpace?.id ?? null,
      bookPair: doubleFacePair($page.url.searchParams.get('double-face')),
    }),
    read: () => ({
      world,
      ship,
      activeKind: technique?.kind ?? null,
      hasAura: Boolean($activeHatsu),
      position,
      spaceId: currentSpace?.id ?? null,
    }),
    updateWorld,
    updateReport: (next) => (report = next),
    resetHands: () => (nextHand = { first: 'sun', second: 'sun', third: 'sun' }),
    show,
    goToSpace: (spaceId) => {
      const space = ship.spaces.get(spaceId)
      if (space) goToSpace(space)
    },
    reboundText: () => $t.tour.hatsu.reports.snakesRebound,
    vowText: (subjectId) =>
      subjectId === 'self'
        ? $t.tour.hatsu.reports.vowBroken($t.tour.hatsu.vow.self)
        : $t.tour.hatsu.reports.vowBroken(nameOf(ship.spaces.get(subjectId)!)),
    onNenApplied: projectNen,
  })
  hatsuSession.watchActivation()
  onMount(() => {
    simulation = nenSimulationFor({
      mode: tourMode,
      stored: loadTourSimulation(localStorage),
      spaceId: currentSpace?.id,
    })
    if (!simulation) return
    arenaSector = parseArenaSector(safeStorageGet(localStorage, ARENA_SECTOR_STORAGE_KEY))
    world = projectArenaSectorIntoTour(world, arenaSector)
    simulation = ensureNenPilotZone(simulation)
    hatsuSession.nen = simulation.player.nen
    hatsuSession.reserve = simulation.player.aura
    previousPressure = hatsuSession.nen.on ? 'on' : hatsuSession.nen.mode === 'ren' ? 'ren' : 'none'
  })
  $effect(() => {
    if (typeof localStorage !== 'undefined' && simulation && !inVision)
      saveTourSimulation(localStorage, simulation)
  })
  const cycleDouble = () => hatsuSession.turn('guardian')
  const cycleEye = () => hatsuSession.turn('scout')
  const cycleOwl = () => hatsuSession.turn('surveillance')
  const turn = hatsuSession.turn
  const release = hatsuSession.release
  let galleryFakeCast = $state.raw<GalleryFakeCast | null>(null)
  let galleryFakeSequence = 0
  let completeGalleryFake: (() => TourReport | null) | null = null

  function startGalleryFake(solidId: string | null, cast: () => TourReport | null) {
    if (galleryFakeCast) return null
    const solid = reachableGallerySolid(ship, world, {
      id: solidId,
      position,
      spaceId: currentSpace?.id ?? null,
    })
    if (!solid) return cast()
    readouts.note = null
    completeGalleryFake = cast
    galleryFakeCast = { sequence: ++galleryFakeSequence, solidId: solid.id }
    return null
  }

  function finishGalleryFake(sequence: number, touched: boolean) {
    if (galleryFakeCast?.sequence !== sequence) return false
    const cast = completeGalleryFake
    completeGalleryFake = null
    if (touched) return cast?.()?.kind === 'copied'
    report = { kind: 'copy-out-of-reach' }
    show(report)
    return false
  }
  function endGalleryFake(sequence: number) {
    if (galleryFakeCast?.sequence !== sequence) return
    galleryFakeCast = null
    completeGalleryFake = null
  }
  const saveEmperorBeforeLeaving = () => {
    if (laplace.phase === 'idle' && isTheVisitors(world.scarlet))
      saveTourEmperorHours(accrueEmperorTime(world, Date.now()).emperorLifeHours ?? 0)
  }
  onMount(() => {
    window.addEventListener('pagehide', saveEmperorBeforeLeaving)
    return () => window.removeEventListener('pagehide', saveEmperorBeforeLeaving)
  })
  onDestroy(() => {
    if (inVision) endTourVision()
    saveEmperorBeforeLeaving()
    hatsuSession.dispose()
    hatsuAudio.dispose()
  })
  const activeKind = $derived(technique?.kind ?? null)
  const canCast = () =>
    hatsuSession.canUse(activeKind) && (activeKind !== 'future' || canStartLaplace())
  const castOn = (
    spaceId: string | null,
    solidId: string | null = null,
    hand: CastHand = 'first',
  ) => {
    if (!canCast()) return null
    if (kindAtHand(hand) === 'chain-bind') {
      const missed: TourReport = { kind: 'no-target' }
      report = missed
      show(missed)
      return missed
    }
    if (kindAtHand(hand) === 'clone')
      return startGalleryFake(solidId, () =>
        kindAtHand(hand) === 'clone' && hatsuSession.canUse(activeKind)
          ? casting.castOn(spaceId, solidId, hand)
          : null,
      )
    const castReport = casting.castOn(spaceId, solidId, hand)
    if (castReport?.kind === 'foreseen') startLaplace()
    return castReport
  }
  const castPage = (kind: HatsuInteractionKind) => {
    if (!hatsuSession.canUse(kind)) return
    if (kind === 'clone') {
      const target = aimedSolidAt?.id ?? null
      const profile = technique?.id
      return startGalleryFake(target, () =>
        technique?.id === profile && hatsuSession.canUse(kind)
          ? casting.castPage(kind, target)
          : null,
      )
    }
    if (kind === 'identity-swap' && reachBody(kind)) return
    casting.castPage(kind)
  }
  const castHand = (hand: CastHand) => {
    if (!canCast()) return
    const aim = aimedCastTarget(aimedAt, aimedSolidAt)
    if (requiresAimedCast(activeKind)) return castAt(aim.space, aim.solid, hand)
    if (grimmelActive && fireGrimmel) {
      fireGrimmel()
      return
    }
    if (kindAtHand(hand) === 'clone') return castOn(aim.space, aim.solid, hand)
    if (kindAtHand(hand) === 'identity-swap' && reachBody('identity-swap')) return
    const castReport = casting.castHand(hand)
    if (castReport?.kind === 'foreseen') startLaplace()
  }
  const canStartLaplace = () => laplace.ready && laplace.phase === 'idle'
  function startLaplace() {
    beginTourVision(
      laplace,
      { hatsu: hatsuSession, body: bodyView, cast: castView },
      {
        read: () => ({
          world,
          simulation,
          previousPressure,
          concert,
          note: readouts.note,
          exhibit: visit.exhibit,
          asking: visit.asking,
          activeMangaView: visit.activeMangaView,
          nextHand,
          grimmelPossession,
        }),
        restore: (saved) => {
          world = { ...saved.world, foreseen: null }
          simulation = saved.simulation
          previousPressure = saved.previousPressure
          concert = saved.concert
          readouts.note = saved.note
          visit.exhibit = saved.exhibit
          visit.asking = saved.asking
          visit.activeMangaView = saved.activeMangaView
          nextHand = saved.nextHand
          grimmelPossession = saved.grimmelPossession
          flash = null
          report = null
        },
        setVision: (active) => (inVision = active),
      },
    )
  }
  const turnTheRibbon = casting.turnRibbon
  const bookAction = $derived.by(() => {
    if (openPages) return 'turn' as const
    if (technique?.kind === 'devour' && world.book.pages.length) return 'reopen' as const
    if (technique?.kind === 'theft' && world.book.pages.length > 1) return 'pin' as const
    return null
  })
  function useBookShortcut() {
    if (!bookAction || !hatsuSession.canUse(technique?.kind ?? null)) return
    if (bookAction === 'turn') return turnTheRibbon()
    const profile = hatsuById(bookAction === 'reopen' ? 'skill-hunter' : 'double-face')
    if (profile) activateHatsu(profile)
  }
  function hanzoContact() {
    const result = disturbTourProjection(world)
    const destination = result?.travelTo && ship.spaces.get(result.travelTo)
    if (!result || !destination) return
    updateWorld(result.world)
    report = result.report
    show(result.report)
    goToSpace(destination, result.landing)
  }

  function arrived(spaceId: string | null) {
    hatsuSession.arrived(spaceId)
    if (simulation && spaceId)
      simulation = evolveTourSimulation(simulation, (draft) => {
        draft.player.spaceId = spaceId
      })
    // Walking out ends everything the walk was holding on anybody, and closes
    // the exchange with them: ADR-004 §2.3, kept by the mechanism rather than
    // by discipline.
    bodyView.release()
  }
  /**
   * A cast, offered to the body in front of you before it is offered to the room.
   *
   * The order is the gesture's own: a visitor with a technique up and a person
   * down the reticle meant the person. A technique that has nothing to say to
   * anybody falls straight through and does to the ship what it always did —
   * `reach` returns false for exactly that case, and for nobody being there.
   */
  const kindAtHand = (hand: CastHand) => openPages?.[hand === 'second' ? 1 : 0] ?? technique?.kind

  const reachBody = (kind?: HatsuInteractionKind) =>
    reachLaplaceBody(laplace, bodyView, {
      kind,
      technique: kind === 'identity-swap' ? hatsuById('convert-hands') : technique,
    })
  const castAt = (spaceId: string | null, solidId?: string | null, hand: CastHand = 'first') => {
    if (!hatsuSession.canUse(activeKind)) return
    if (grimmelActive && fireGrimmel) return fireGrimmel()
    const route = routeAimedCast({
      hand,
      activeKind,
      heldKind: kindAtHand(hand),
      space: spaceId,
      current: currentSpace,
      loan: world.book.loan,
    })
    if (route.kind === 'loan') return casting.castPage(route.page, solidId)
    if (route.kind === 'room') return castOn(route.space, null, hand)
    if (route.kind === 'body' && reachBody(route.page)) return
    return castOn(spaceId, solidId, hand)
  }
  const fishEat = ticker.fishEat
  const beastStep = ticker.beastStep
  const takeCoin = ticker.takeCoin
  const polarityWalk = ticker.polarityWalk
  const owlFlight = ticker.owlFlight
  const scoutFlight = ticker.scoutFlight
  const owlSecond = ticker.owlSecond
  const crossWorm = ticker.crossWorm

  const readouts = createTourReadouts(visit, {
    ship,
    chrome,
    laplace,
    get cast() {
      return cast
    },
    get world() {
      return world
    },
    get now() {
      return now
    },
    get technique() {
      return technique
    },
    get controlKeys() {
      return controlKeys
    },
  })
  const { targetName, overlayView, techniqueName, bodyNameOf, NOTE_MS, announceBodyReach } =
    readouts
  const targets = $derived(readouts.targets)
  const targetMode = $derived(readouts.targetMode)
  const solidTargets = $derived(readouts.solidTargets)
  const naming = $derived(readouts.naming)
  const spoken = $derived(readouts.spoken)
  const planVerb = $derived(readouts.planVerb)
  const blindWalls = $derived(readouts.blindWalls)
  const handPlacedDoors = $derived(readouts.handPlacedDoors)
  const addressWords = $derived(readouts.addressWords)
  const bodyWords = $derived(readouts.bodyWords)
  const bodyNote = $derived(readouts.bodyNote)
  const scarletWash = $derived(readouts.scarletWash)

  const castView = new TourCastView({
    ship,
    readCast: () => cast,
    read: () => ({
      world: { ...world, vestiges: cast.vestiges },
      tierId,
      visitorIn: currentSpace?.id ?? null,
      casting: Boolean(technique),
      mangaView: visit.activeMangaView,
      concert,
    }),
    simulation: () => simulation,
    calm: () => $reducedMotion,
    readBodies: () => ({
      aimedAt: readingIsFelt(hatsuSession.nen) ? bodyView.aimedId : null,
      ...bodyView.castHolds,
      drained: [world.book.stolenFrom, bodyView.jailedId].filter((id): id is string => id != null),
    }),
    readVisitor: () => ({ at: position, nen: hatsuSession.nen, awakened: hatsuSession.awakened }),
    updateWorld,
  })
  /**
   * The people, as things one can read, reach and address (ADR-004).
   *
   * It reads the distribution the cast view already computed rather than
   * aiming a second time, which is §2.1: the body one interrogates is the body
   * whose fiche is already on screen.
   */
  const availableCastPosts = $derived(
    castView.walking.filter((post) =>
      grimmelBodyIsInCast(`cast:${post.member.characterId}`, grimmelPossession, grimmelActive),
    ),
  )
  const bodyView: TourBodyView = new TourBodyView({
    read: () => ({
      cast,
      posts: availableCastPosts,
      spaceId: currentSpace?.id ?? null,
      position,
      heading,
      ...hatsuSession.perceiver,
      emperorTime: isTheVisitors(world.scarlet),
      activeKind: technique?.kind ?? null,
      beastFor: castView.beastFor,
      auraFor: castView.auraOf,
      book: world.book,
      decipherDays: world.decipher ? daysLeft(world.decipher) : 0,
      throughMatter: (to) =>
        punchRuns({ from: position, to, onFloor: onFloorOf(ship, tierId) }) !== null,
    }),
    words: () => addressWords,
    placeOf: (location) => {
      const space = spacesForLocation(ship, location)[0]
      return space ? nameOf(named(space)) : null
    },
    report: announceBodyReach,
    // The console goes on somebody and starts counting. Which of the three
    // attested readings it is follows from who they are: Beyond's curse is the
    // one the archive puts a year on, and everything else the walk can read is
    // a Guardian Spirit Beast at ten days. There is no fourth duration to pick.
    // The room is taken with them, because the days are counted against the
    // compartment rather than against the person: outside one there is nothing
    // to be beside, and a reading opened there could never bank a day.
    startReading: (characterId) => {
      const spaceId = currentSpace?.id
      if (!spaceId) return
      const cursed = world.curse?.victim === characterId || world.curse?.sacrifice === characterId
      updateWorld({
        ...world,
        decipher: {
          characterId,
          spaceId,
          reading: cursed ? 'decodeCurse' : 'guardianBeast',
          days: 0,
        },
      })
    },
    wear: (characterId) => updateWorld(wearTheMask(world, characterId)),
    sendChain: (characterId, kind) => {
      if (!chainTarget)
        chainTarget = {
          characterId,
          id: `cast:${characterId}`,
          sequence: ++chainSequence,
          kind,
        }
    },
    exchangeHands: (reach) => {
      if (!convertHandsCast)
        convertHandsCast = {
          characterId: reach.characterId,
          sequence: ++convertHandsSequence,
          reach,
        }
    },
    // The book holds what a technique *does* rather than whose it was, and a
    // cast member's repertoire is already in that vocabulary: the server builds
    // it from the catalogue's `kind`, filtered to what the walk performs. Asking
    // the registry to turn it into a kind a second time — by *ability id* — was
    // the whole of why Steal Chain took nothing: the lookup never matched, the
    // page returned early, and the finger went in and came out empty.
    // One the walk cannot perform is still not filed: a page the visitor could
    // turn to and get nothing from would be worse than none.
    steal: (characterId, technique) => {
      const kind = TOUR_KINDS.has(technique as HatsuInteractionKind)
        ? (technique as HatsuInteractionKind)
        : null
      if (!kind) return
      world = {
        ...world,
        book: {
          ...world.book,
          pages: [...new Set([...world.book.pages, kind])],
          open: kind,
          // The person, in `stolenFrom`. `zetsu` is a list of *rooms* — the
          // engine tests it with `ship.spaces.get(target.id)` — and pushing a
          // character id into it put the two vocabularies in one array, where
          // a drained guard read as a drained compartment.
          stolenFrom: characterId,
          stolenTechnique: kind,
        },
      }
    },
    // The thumb aimed back at whoever it emptied. The page comes out of the
    // book with the ability, because a technique the visitor can still cast
    // after giving it back is a technique that was never given back.
    giveBack: (characterId) => {
      if (world.book.stolenFrom !== characterId) return
      const gone = world.book.stolenTechnique ?? world.book.open
      world = {
        ...world,
        book: {
          ...world.book,
          pages: world.book.pages.filter((page) => page !== gone),
          open: world.book.open === gone ? null : world.book.open,
          bookmark: world.book.bookmark === gone ? null : world.book.bookmark,
          loan: world.book.loan === gone ? null : world.book.loan,
          stolenFrom: null,
          stolenTechnique: null,
        },
      }
    },
  })
  watchLaplaceBeat(laplace, {
    ...simulationAccess,
    cast: castView,
    body: bodyView,
    hatsu: hatsuSession,
    ticker,
  })
  /**
   * Everybody is let go of when the aura comes down.
   *
   * The other half of §2.3 — walking out of the room — is `arrived`. Between
   * the two there is no way to keep a hold on somebody the visitor is not
   * standing in front of with their aura up.
   */
  $effect(() => {
    const held = Boolean($activeHatsu) && hatsuSession.nen.mode !== 'zetsu'
    if (!held) untrack(() => bodyView.release())
  })

  /**
   * The far end of the filament when it is stuck to a person rather than a thing.
   *
   * Resolved here because this is the one place holding both halves: the hold
   * lives in `bodyView` and the position lives in `castView`. The scene is
   * handed a point rather than an identity, so it never has to look anybody up.
   * Somebody the projection has stopped drawing takes the strand with them,
   * which is the honest answer — the walk cannot draw a line to a body it is
   * not drawing.
   */
  const strandOn = $derived.by(() => {
    if (!bodyView.strandOn) return null
    const post = availableCastPosts.find((each) => each.member.characterId === bodyView.strandOn)
    return post ? { spaceId: post.spaceId, at: post.at } : null
  })

  const abilitySurfaceTargetId = $derived(
    bodyView.aimedId ?? aimedSolidAt?.id ?? aimedAt?.id ?? null,
  )
  const abilitySurfaceWorldHolds = $derived(world.gumTraps.length + (world.gum ? 1 : 0))
  const abilitySurfaceBodyRefusal = $derived.by(() => {
    if (!bodyView.aimedId) return null
    const result = bodyView.preview(Date.now())
    return result.outcome === 'refused' ? bodyWords.refusal(result.reason) : null
  })

  function executeTourAbility(command: TourAbilityCommand) {
    if (command === 'cast-body') {
      reachBody()
      return
    }
    if (command === 'cast-primary') {
      castAt(aimedAt?.id ?? null, aimedSolidAt?.id ?? null)
      return
    }
    if (command === 'release-bodies') {
      bodyView.release()
      return
    }
    hatsuSession.release()
    bodyView.release()
  }

  const abilityAdapter = $derived.by<AbilitySurfaceAdapter | null>(() => {
    const profile = $activeHatsu
    const presentation = presentationFor(profile?.id)
    if (!profile || !presentation) return null
    if (!tourSupportsAbility(presentation.abilityId)) return null

    return tourAbilitySurfaceAdapter({
      presentation,
      name: localizeHatsu(profile, $locale).name,
      owner: localizeHatsu(profile, $locale).owner,
      reducedMotion: $reducedMotion,
      targetId: abilitySurfaceTargetId,
      bodyTargetId: bodyView.aimedId,
      bodyRefusal: abilitySurfaceBodyRefusal,
      concealed: hatsuSession.nen.in,
      bodyHolds: bodyView.bodies.holds.length,
      worldHolds: abilitySurfaceWorldHolds,
      reasons: $t.abilities.surface,
      execute: executeTourAbility,
    })
  })

  /**
   * What Melody's ear picks up in the room, or null when she is not the one
   * being held.
   *
   * Continuous rather than cast, because that is what absolute hearing is: she
   * is not doing anything, she is in the room. So it follows the technique in
   * hand and the flute — put the flute up and the listening stops, which is
   * `hearing.ts`'s own first answer.
   */
  const heard = $derived(
    technique?.kind === 'melody'
      ? hearTheRoom({
          posts: castView.posts,
          spaceId: currentSpace?.id ?? null,
          auraFor: castView.auraOf,
          playing: world.body.playing !== null,
        })
      : null,
  )

  let takeScreenshot = $state<(() => Promise<Blob | null>) | null>(null)
  let postcardPhotoBlob = $state<Blob | null>(null)
  const gyoMode = $derived(hatsuSession.nen.gyo)
  const currentMangaViews = $derived(viewsForSpace(currentSpace?.id ?? null))
  const currentMangaView = $derived(currentMangaViews[0] ?? null)

  const tourist = $derived(
    createTouristControls({
      view: currentMangaView,
      french,
      princeLabel: $t.tour.sceneOverlay.princeView,
      url: () => $page.url,
      openUrl: (url) => void goto(url.toString(), { keepFocus: true, noScroll: true }),
      apply: (view) => {
        visit.activeMangaView = view
        applyMangaView(navigation, view)
      },
      screenshot: () => takeScreenshot,
      save: (blob) => (postcardPhotoBlob = blob),
    }),
  )
</script>

{#if postcardPhotoBlob}
  <TourPostcardModal photoBlob={postcardPhotoBlob} onClose={() => (postcardPhotoBlob = null)} />
{/if}

<svelte:window onkeydown={keyboard.onKeydown} />

<TourPageIntro {ship} {routeHref} {diningHref} />

<TourWorkspace
  {cast}
  immersive={chrome.immersive}
  bind:panelOpen={chrome.panelOpen}
  navigation={{
    immersive: chrome.immersive,
    reveal: chrome.reveal,
    copied: chrome.copied,
    decks: ship.decks.map((tier) => ({
      id: tier.id,
      label: nameOf(tier),
      active: tier.id === deck?.id,
    })),
    onFullscreen: () => chrome.toggleFullscreen(),
    onSelectDeck: selectTier,
    onOpenPlan: () => (chrome.planOpen = true),
    onOpenFinder: () => (chrome.findOpen = true),
    onToggleReveal: () => (chrome.reveal = !chrome.reveal),
    onCopy: copyViewpoint,
  }}
  hatsu={$activeHatsu
    ? {
        ship,
        profile: $activeHatsu,
        castable: Boolean(technique),
        world,
        report,
        aimedAt,
        aimedSolidAt,
        at: [...position] as [number, number],
        standingIn: currentSpace?.id ?? null,
        touch,
        nameOf,
        sourceOf,
        personName: bodyNameOf,
        heard,
        abilityAdapter,
        onRelease: release,
        onCycleDouble: cycleDouble,
        onCycleOwl: cycleOwl,
        onCycleEye: cycleEye,
        onCastPage: castPage,
        onCastHand: castHand,
        bookAction,
        onBookAction: useBookShortcut,
        onSelfInjury: hatsuSession.selfInjure,
      }
    : null}
  targets={{
    mode: targetMode,
    solidGroups: solidTargets,
    spaceGroups: targets,
    deckSpaces: sortedSpaces,
    currentSpaceId: currentSpace?.id ?? null,
    techniqueColor: technique?.color ?? null,
    nameOf: targetName,
    roomName: (solid) => targetName(ship.spaces.get(solid.spaceId) ?? solid),
    provenanceLabel,
    provenanceClass,
    isSolidActive: (solidId) => Boolean(world.solids[solidId]),
    onSolid: (spaceId, solidId) => castOn(spaceId, solidId),
    onSpace: (space) => (technique ? castOn(space.id) : goToSpace(space)),
  }}
  controls={{
    hasTechnique: Boolean(technique),
    secondHand: hands?.second ?? null,
    twoHanded,
    selfCastable,
    touch,
  }}
  calm={chrome.calm}
  provenance={{
    reveal: chrome.reveal,
    blindWalls,
    handPlacedDoors,
    sourcesHref: $link('/tour/sources'),
  }}
>
  <TourPageStage
    bind:unavailable={visit.sceneUnavailable}
    immersive={chrome.immersive}
    {navigation}
    bind:takeScreenshot
    bind:fireGrimmel
    {gyoMode}
    route={routeActive
      ? {
          currentSpaceId: currentSpace?.id ?? null,
          position,
          french,
          onRestart: restartTserriednichRoute,
          onClose: closeTserriednichRoute,
        }
      : null}
    scene={{
      ship,
      laplace,
      laplaceAmbush: $page.url.searchParams.get('laplace') === 'ambush',
      world: sceneWorld,
      concert,
      flash,
      auraColour: technique?.color ?? null,
      ...hatsuSession.scene,
      field: castView,
      french,
      paceMultiplier:
        hatsuSession.staggeredUntil > Date.now()
          ? 0.45
          : !hatsuSession.awakened && castView.pressureAtVisitor !== 'none'
            ? 0.65
            : 1,
      aiming: Boolean(technique),
      selfCastable,
      reveal: chrome.reveal,
      hanzoContactExercise:
        $page.url.searchParams.get('hanzo') === 'contact' && (cast.spoilerLimit ?? Infinity) >= 375,
      onHanzoContact: hanzoContact,
      bookPageName: techniqueName,
      onBookShortcut: bookAction ? useBookShortcut : undefined,
      convertHandsExercise: $page.url.searchParams.get('double-face') === 'hands-sun-moon',
      convertHandsCast,
      onConvertHandsContact: finishConvertHands,
      galleryFakeCast,
      onGalleryFakeContact: finishGalleryFake,
      onGalleryFakeEnd: endGalleryFake,
      skillHunterProp: propCue,
      ghostwriterCue,
      chainTarget,
      onChainContact: (sequence: number, arrived: boolean) => {
        if (chainTarget?.sequence !== sequence) return
        const { characterId, kind } = chainTarget
        chainTarget = null
        if (arrived && technique?.kind === kind && hatsuSession.canUse(technique.kind))
          bodyView.landChain(characterId, Date.now())
      },
      chainPrisoner: bodyView.jailedId,
      grimmelActive,
      grimmelCanCast: grimmelActive && hatsuSession.canUse('arrow'),
      grimmelPossession,
      grimmelBodyName,
      onGrimmelImpact: (possession) => {
        grimmelPossession = possession
        bodyView.release()
      },
      onCast: castAt,
      onHatsu: castAt,
      hatsuAllowedInZetsu: technique?.kind === 'future',
      hatsuRequiresZetsu: technique?.kind === 'future',
      onArrive: arrived,
      onWorm: crossWorm,
      onFish: fishEat,
      onOwl: owlFlight,
      onOwlSecond: owlSecond,
      onScout: scoutFlight,
      onBeast: beastStep,
      onCoin: takeCoin,
      onPolarity: polarityWalk,
      hands,
      tunes,
      twoHanded,
      orders,
      onOrder: () => technique && turn(technique.kind),
      swings: technique?.kind === 'stitch',
      propels: technique?.kind === 'elastic',
      gumOn: strandOn,
      touchUseLabel,
      gangwayLabels: $t.tour.gangway,
      touchLabels: { move: $t.tour.touch.move, cast: $t.tour.touch.cast },
      soundLabels: { silence: $t.tour.sound.silence, restore: $t.tour.sound.restore },
      loadingLabel: $t.tour.loading,
      unsupportedLabel: $t.tour.unsupported,
      fallbackActions: {
        french,
        mapHref: $link(fallback?.mapHref ?? '/ship'),
        onOpenPlan: () => (chrome.planOpen = true),
      },
      freeCrowd: tourMode === 'FREE_LIFE' && !visit.activeMangaView && !grimmelPractice,
      extras: [
        ...[
          ...castView.apparitions.filter(
            (body) =>
              !grimmelPracticeCast.some(
                (actor) => actor.id === body.id || actor.spaceId === body.spaceId,
              ),
          ),
          ...grimmelPracticeCast.filter((actor) => actor.tierId === tierId),
        ].filter((body) => grimmelBodyIsInCast(body.id, grimmelPossession, grimmelActive)),
        ...(grimmelPossession?.formerBodies.filter((body) => body.tierId === tierId) ?? []),
        ...diningActors,
      ],
      landingActors: (tierId, spaceId) => [
        ...castView.landingActors(tierId, spaceId),
        ...diningVisitActors(ship, tierId, tourMode),
      ],
      roomOccupancy: castView.occupancy,
      // Only a beast can answer here.
      onPick: (id) => {
        castView.speak(id)
        laplace.gesture()
        laplace.record(() => {
          if (castView.voiceAt(id)) castView.speak(id)
        })
      },
      hour,
    }}
    overlay={{
      autopilot: isAutopilot,
      reticleColor: technique?.color ?? null,
      spoken,
      location: overlayView.location,
      penalty: hatsuSession.penalty,
      note: bodyNote,
      aim: overlayView.aim,
      controls: overlayView.controls,
      statusHint: overlayView.status,
      tourist,
      gyo: {
        active: gyoMode,
        onToggle: () => hatsuSession.useNen({ type: 'GYO', on: !gyoMode }),
      },
      linkPrompt: touch ? null : linkPrompt,
      // The provenance card of the light, beside the deck: the visitor can
      // see why the bay is black at chapter 374 and a drawn noon elsewhere.
      hour: hour.label,
      scarlet: scarletWash,
      // Hidden while the card is up: the same gesture puts it back, and the
      // card carries its own way out.
      examine:
        visit.asking || bodyView.talk || bodyView.conversation
          ? null
          : { label: $t.tour.examine.open, key: touch ? null : 'P', onOpen: ask },
    }}
    examine={{
      open: visit.asking,
      exhibit: visit.exhibit,
      sourcesHref: $link('/tour/sources'),
      onClose: close,
      // The way on to the exchange, only in front of somebody the server
      // sent a dossier for. The evidence card steps aside for it: both are
      // the same card in the same place, about the same body.
      talk: bodyView.contextLine
        ? {
            label: $t.tour.dialogue.open,
            onOpen: () => {
              close()
              bodyView.speak()
            },
          }
        : null,
      address: bodyView.dossier
        ? {
            label: $t.tour.address.open,
            onOpen: () => {
              close()
              bodyView.address()
            },
          }
        : null,
    }}
    dialogue={{
      conversation: bodyView.conversation,
      onClose: bodyView.close,
      onOpenArchive: bodyView.address,
    }}
    address={{
      talk: bodyView.talk,
      extracted: bodyView.extracted,
      reading: bodyView.reading,
      held: bodyView.heldMark,
      onClose: bodyView.close,
    }}
  >
    {#snippet concertPanel()}
      <TourMelodyConcert
        {ship}
        {navigation}
        bind:world
        bind:performance={concert}
        allowed={hatsuSession.canUse('melody')}
        cap={cast.spoilerLimit}
      />
    {/snippet}
  </TourPageStage>
</TourWorkspace>

{#if simulation && currentSpace?.id === WAREHOUSE_SPACE}
  <TourSectorEntry
    situation={sectorSituation}
    {french}
    href={$link('/arena?terrain=tier-5-warehouse&fighter=kurapika&enemy=hisoka&source=tour')}
  />
{/if}

{#if simulation && !diningRouteActive}
  <TourNenProfilePanel
    {simulation}
    spaceId={currentSpace?.id ?? null}
    {french}
    onChange={(next) => (simulation = next)}
  />
{/if}

<TourPageDialogs
  bind:dialog={chrome.planDialog}
  bind:finderOpen={chrome.findOpen}
  {ship}
  plan={ship.plans.get(fallback?.tierId ?? tierId) ?? plan}
  position={fallback?.position ?? position}
  {heading}
  currentSpaceId={fallback?.spaceId ?? currentSpace?.id ?? null}
  {spoken}
  {crossings}
  {crossingLabel}
  nameOf={(entity) => (entity ? ('tierId' in entity ? nameOf(named(entity)) : nameOf(entity)) : '')}
  selectLabel={planVerb}
  {naming}
  onClosePlan={() => (chrome.planOpen = false)}
  onSelect={goToSpace}
  onGo={goToSpace}
/>

{#if castView.secret}
  <TourSecretCard secret={castView.secret} {french} onClose={() => (castView.secret = null)} />
{/if}
