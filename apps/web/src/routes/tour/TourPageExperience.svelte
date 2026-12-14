<script lang="ts">
  import {
    grimmelBodyIsInCast,
    grimmelPracticeActors,
    grimmelPracticeSetup,
    type GrimmelPossession,
  } from '$lib/tour/grimmel'
  import TourSectorEntry from './TourSectorEntry.svelte'
  import { createTouristControls, diningVisitHref, tserriednichVisitHref } from './touristControls'
  import { onDestroy, onMount, untrack } from 'svelte'
  import { goto } from '$app/navigation'
  import { page } from '$app/stores'
  import TourPageIntro from '$lib/components/tour/TourPageIntro.svelte'
  import TourPageDialogs from '$lib/components/tour/TourPageDialogs.svelte'
  import TourPageStage from '$lib/components/tour/TourPageStage.svelte'
  import TourMelodyConcert from '$lib/components/tour/TourMelodyConcert.svelte'
  import TourSecretCard from '$lib/components/tour/TourSecretCard.svelte'
  import { concertWorld, type ConcertPerformance } from '$lib/tour/melodyConcert'
  import {
    applyMangaView,
    initialTierForRequest,
    watchMangaRequest,
  } from '$lib/tour/mangaRequest.svelte'
  import TourWorkspace from '$lib/components/tour/TourWorkspace.svelte'
  import { activeHatsu, activateHatsu, tourFutureSeconds } from '$lib/nen/hatsuState'
  import { beginTourVision, endTourVision } from '$lib/tour/pageLaplace.svelte'
  import { LaplaceTimeline } from '$lib/tour/laplaceTimeline'
  import { applyLaplacePatch, laplacePatch, laplaceWorldPatch } from '$lib/tour/laplaceWorldPatch'
  import { trackBodyReach } from '$lib/analytics/client'
  import { HATSU_PROFILES, hatsuById, type HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
  import { localizeHatsu } from '$lib/i18n/hatsu'
  import { doubleFacePair } from '$lib/tour/hatsuBook'
  import { exchangeHands } from '$lib/tour/convertHands'
  import type { ConvertHandsCast } from '$lib/tour/ConvertHandsGesture'
  import type { GhostwriterCue } from '$lib/tour/LovelyGhostwriterView'
  import { ghostwriterVerse } from '$lib/tour/ghostwriterVerse'
  import type { SkillHunterPropCue } from '$lib/tour/SkillHunterPropView'
  import { galleryFakeCanCloseBook, galleryFakeTouch, type GalleryFakeCast } from '$lib/tour/galleryFake'
  import type { Reach } from '$lib/tour/cast/reach'
  import { link, t } from '$lib/i18n'
  import { locale } from '$lib/i18n'
  import { crossingsOn, deckOf, theShip, type Crossing } from '$lib/tour/blueprint'
  import { loadComfort, reducedMotion } from '$lib/tour/comfort'
  import { presentationFor, type AbilitySurfaceAdapter } from '$lib/nen/abilityPresentation'
  import {
    tourAbilitySurfaceAdapter,
    tourSupportsAbility,
    type TourAbilityCommand,
  } from '$lib/tour/abilitySurface'
  import { flashFor, type TourFlash } from '$lib/tour/apparitions'
  import { describeSpace } from '$lib/tour/describe'
  import { tourFallback } from '$lib/tour/pageFallback'
  import { TourChromeState } from '$lib/tour/pageChrome.svelte'
  import { TourHatsuAudio } from '$lib/tour/pageHatsuAudio.svelte'
  import { placeOf, type Naming } from '$lib/tour/search'
  import { localizedName, localizedSource, provenanceClass } from '$lib/tour/pagePresentation'
  import { playTourHatsuSound } from '$lib/tour/hatsuSound'
  import { playNenTechniqueSound } from '$lib/audio/nenSounds'
  import { playTourReachSound } from '$lib/tour/reachSound'
  import { hearTheRoom } from '$lib/tour/cast/hearing'
  import { punchRuns } from '$lib/tour/punch'
  import { daysLeft } from '$lib/tour/decipher'
  import { keepTheBeat } from '$lib/tour/pageBeat.svelte'
  import { blindWallReasons, declaredDoorReasons } from '$lib/tour/pageTargets'
  import { TourKeyboardController } from '$lib/tour/pageKeyboard'
  import { examine, type Exhibit } from '$lib/tour/exhibit'
  import { accrueEmperorTime, isTheVisitors } from '$lib/tour/emperor'
  import { loadTourEmperorHours, saveTourEmperorHours } from '$lib/nen/persistence'
  import { scarletWashOf, TourWorldTicker } from '$lib/tour/pageWorldTicker'
  import {
    TourHatsuSession,
    type AppliedTourNenTransition,
  } from '$lib/tour/pageHatsuSession.svelte'
  import TourPostcardModal from '$lib/components/tour/TourPostcardModal.svelte'
  import { TourHatsuView } from '$lib/tour/pageHatsuView.svelte'
  import { TourNavigationState } from '$lib/tour/pageNavigationState.svelte'
  import { TourTargetView } from '$lib/tour/pageTargetView.svelte'
  import { type CastHand } from '$lib/tour/pageCasting'
  import { TourCastController } from '$lib/tour/pageCastController'
  import { TourOverlayView } from '$lib/tour/pageOverlayView.svelte'
  import {
    crossingLabel as describeCrossing,
    linkPrompt as describeLink,
    type LinkWords,
  } from '$lib/tour/pageNavigation'
  import {
    EMPTY_WORLD,
    identityOf,
    onFloorOf,
    TAKES_ORDERS,
    TOUR_KINDS,
    wearTheMask,
    disturbTourProjection,
    solidById,
    solidNow,
    type TourReport,
    type TourWorld,
  } from '$lib/tour/hatsu'
  import type { Provenance, Space } from '$lib/tour/types'
  import { TourCastView } from '$lib/tour/pageCastView.svelte'
  import { TourBodyView } from '$lib/tour/pageBodyView.svelte'
  import { noteFor } from '$lib/tour/pageBodyReadout'
  import { aimedPerson, personExhibit } from '$lib/tour/cast/provenance'
  import { NO_CAST, readingIsFelt, spacesForLocation, type AddressWords } from '$lib/tour/cast'
  import type { BodyReadoutWords } from '$lib/tour/pageBodyReadout'
  import { NO_HOUR } from '$lib/tour/hour'
  import { mangaViewById, viewsForSpace, type MangaView } from '$lib/tour/mangaViews'
  import { TSERRIEDNICH_ROUTE_ID, TSERRIEDNICH_ROUTE_START } from '$lib/tour/tserriednichRoute'
  import {
    DINING_VISIT,
    DINING_VISIT_HEADING,
    DINING_VISIT_START,
    isDiningVisitStart,
  } from '$lib/tour/diningVisit'
  import { diningVisitActors } from '$lib/tour/diningVisitActors'
  import { tourWorldMode } from '$lib/tour/simulation/mode'
  import { evolveTourSimulation, type TourSimulationV1 } from '$lib/tour/simulation/state'
  import { loadTourSimulation, saveTourSimulation } from '$lib/tour/simulation/persistence'
  import { useSystemicNen } from '$lib/tour/simulation/systemicNen'
  import { advanceDynamicEvents } from '$lib/tour/simulation/events'
  import { pressureWitnesses, systemicNenWitnesses } from '$lib/tour/simulation/nenWitnesses'
  import { nenSimulationFor } from '$lib/tour/simulation/nenSession'
  import { ensureNenPilotZone } from '$lib/tour/simulation/nenEnvironment'
  import { WAREHOUSE_SPACE } from '$lib/tour/warehouseView'
  import {
    ARENA_SECTOR_STORAGE_KEY,
    parseArenaSector,
    type ArenaSectorSnapshot,
  } from '$lib/arena/sectorPersistence'
  import { safeStorageGet } from '$lib/arena/storage'
  import { arenaSectorSituation, projectArenaSectorIntoTour } from '$lib/arena/sectorTour'
  import TourNenProfilePanel from '$lib/components/tour/TourNenProfilePanel.svelte'
  import type { PageData } from './$types'

  // The walk is no longer only a ship: the server hands it the cast of the
  // canon at the event under the reader's cap. See ADR-003.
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
  const requestedSpace = $derived(
    ship.spaces.get($page.url.searchParams.get('space') ?? '') ?? null,
  )
  const requestedDeck = $derived($page.url.searchParams.get('deck'))
  const grimmelPractice = $derived(
    (cast.spoilerLimit ?? Infinity) >= 411
      ? grimmelPracticeSetup($page.url.searchParams.get('grimmel'))
      : null,
  )
  const grimmelPracticeCast = $derived(grimmelPractice ? grimmelPracticeActors(ship, grimmelPractice) : [])
  const requestedMangaView = $derived(mangaViewById($page.url.searchParams.get('mangaView')))
  let activeMangaView = $state<MangaView | null>(untrack(() => requestedMangaView))
  const initialTierId = untrack(() => initialTierForRequest(ship, $page.url))
  const navigation = new TourNavigationState(ship, initialTierId)
  const tourMode = $derived(tourWorldMode($page.url.searchParams.get('world')))
  let simulation = $state<TourSimulationV1 | null>(null)
  let arenaSector = $state<ArenaSectorSnapshot | null>(null)
  let previousPressure: 'none' | 'ren' | 'on' = 'none'
  const routeActive = $derived(
    (cast.spoilerLimit ?? Infinity) >= 420 &&
      $page.url.searchParams.get('route') === TSERRIEDNICH_ROUTE_ID,
  )
  const routeHref = $derived($link(tserriednichVisitHref($page.url)))
  const diningRouteActive = $derived($page.url.searchParams.get('route') === DINING_VISIT)
  const diningHref = $derived($link(diningVisitHref($page.url)))
  const tierId = $derived(navigation.tierId)
  const diningActors = $derived(diningVisitActors(ship, tierId, tourMode))
  const currentSpace = $derived(navigation.currentSpace)
  let sceneUnavailable = $state(false)
  const fallback = $derived(
    sceneUnavailable ? tourFallback({ ship, navigation, eventId: cast.eventId }) : null,
  )
  const availableLink = $derived(navigation.availableLink)
  const engaged = $derived(navigation.engaged)
  const touch = $derived(navigation.touch)
  const position = $derived(navigation.position)
  const heading = $derived(navigation.heading)
  const aimedAt = $derived(navigation.aimedAt)
  const aimedSolidAt = $derived(navigation.aimedSolidAt)
  const aimedDetailAt = $derived(navigation.aimedDetailAt)
  const plan = $derived(ship.plans.get(tierId)!)
  const deck = $derived(deckOf(ship, tierId))
  const insideInterior = $derived(plan.tier.kind === 'interior')
  const french = $derived($locale === 'fr')
  const sectorSituation = $derived(arenaSector ? arenaSectorSituation(arenaSector) : null)
  const nameOf = (entity: { name: string; nameFr: string }) => localizedName(entity, french)
  const sourceOf = (entity: { source: string; sourceFr: string }) => localizedSource(entity, french)
  const sortedSpaces = $derived(
    [...plan.spaces].sort((a, b) => nameOf(a).localeCompare(nameOf(b), french ? 'fr' : 'en')),
  )
  const named = (space: Space) => identityOf(ship, world, space)
  const provenanceLabel = (thing: { provenance: Provenance }) =>
    $t.tour.provenance[thing.provenance]
  const promptFor = (words: LinkWords) =>
    describeLink({ available: availableLink, ship, nameOf, words })
  const linkPrompt = $derived(promptFor($t.tour))
  const touchUseLabel = $derived(promptFor($t.tour.touch))
  const { goToSpace, selectTier } = navigation
  const restartTserriednichRoute = () => {
    const start = ship.spaces.get(TSERRIEDNICH_ROUTE_START)
    if (start) navigation.goToSpace(start)
  }
  const closeTserriednichRoute = () => {
    const url = new URL($page.url)
    url.searchParams.delete('route')
    void goto(url.toString(), { keepFocus: true, noScroll: true })
  }
  watchMangaRequest({
    navigation,
    read: () => ({
      space: requestedSpace,
      deck: requestedDeck,
      view: requestedMangaView,
      arrival: isDiningVisitStart($page.url)
        ? { at: DINING_VISIT_START, heading: DINING_VISIT_HEADING }
        : grimmelPractice && requestedSpace?.id === grimmelPractice.spaceId
          ? { at: grimmelPractice.at, heading: 0 }
          : null,
    }),
    onView: (view) => (activeMangaView = view),
  })

  async function copyViewpoint() {
    await chrome.copyViewpoint({ current: $page.url, spaceId: currentSpace?.id ?? null, tierId })
  }

  const crossings = $derived(crossingsOn(ship, tierId))

  const crossingLabel = (crossing: Crossing) => {
    return describeCrossing({
      crossing,
      ship,
      nameOf,
      named,
      up: $t.tour.plan.crossingUp,
      down: $t.tour.plan.crossingDown,
      across: $t.tour.plan.crossingAcross,
      retractableLabel: $t.tour.retractableShort,
    })
  }
  const keyboard = new TourKeyboardController({
    read: () => ({
      immersive: chrome.immersive,
      nativeFullscreen: chrome.nativeFullscreen,
      engaged,
      planOpen: chrome.planOpen,
      finderOpen: chrome.findOpen,
    }),
    toggleReveal: () => (chrome.reveal = !chrome.reveal),
    toggleFullscreen: () => chrome.toggleFullscreen(),
    togglePlan: () => (chrome.planOpen = !chrome.planOpen),
    // One key for the cards, and it puts back whichever is up: the exchange
    // first, since it is the one the visitor opened from the other.
    examine: () => {
      if (bodyView.talk || bodyView.conversation) bodyView.close()
      else if (asking) close()
      else ask()
    },
  })

  /**
   * The evidence for what is down the reticle, once it has been asked for.
   *
   * Held rather than derived from the aim. A card that re-read the reticle every
   * frame would rewrite itself as the visitor's head drifted a degree, and a
   * piece of evidence you cannot look away from while reading is not one you
   * have been handed — it is one being waved at you. The same key puts it back.
   */
  let exhibit = $state<Exhibit | null>(null)
  let asking = $state(false)
  const ask = () => {
    exhibit = examineAim()
    asking = true
  }
  const close = () => {
    asking = false
    exhibit = null
  }

  /**
   * What the reticle is on, in the order the visitor meant it.
   *
   * A person first: aiming at somebody is the least ambiguous thing a visitor
   * can do in a room, and a silhouette owes the same account as a coffin — who
   * they are, since which chapter, in what role. Then the solid, then the room,
   * exactly as before.
   */
  const examineAim = (): Exhibit | null => {
    const person = aimedPerson(availableCastPosts, {
      from: position,
      heading,
      spaceId: currentSpace?.id ?? null,
    })
    if (person)
      return personExhibit(person, currentSpace ? nameOf(named(currentSpace)) : null, {
        badge: (provenance) => $t.tour.provenance[provenance],
        since: $t.tour.examine.person.since,
        sinceUnknown: $t.tour.examine.person.sinceUnknown,
        claim: $t.tour.examine.person.claim,
        approximateClaim: $t.tour.examine.person.approximateClaim,
        standingIn: $t.tour.examine.standingIn,
        standingAbout: $t.tour.examine.standingAbout,
        role: $t.tour.examine.person.role,
        drawnFrom: $t.tour.examine.person.drawnFrom,
      })
    return examine(
      ship,
      { detail: aimedDetailAt, solid: aimedSolidAt, space: aimedAt ?? currentSpace },
      {
        nameOf,
        sourceOf,
        badge: (provenance) => $t.tour.provenance[provenance],
        claim: (kind) => $t.tour.examine.claims[kind],
        roomClaim: $t.tour.examine.room,
        detailClaim: $t.tour.examine.detail,
        measured: $t.tour.examine.measured,
        standingIn: $t.tour.examine.standingIn,
      },
    )
  }
  onMount(() => {
    loadComfort()
    const requested = hatsuById(new URLSearchParams(window.location.search).get('hatsu'))
    if (requested) activateHatsu(requested)
  })
  $effect(() => {
    chrome.calm = $reducedMotion
  })
  onDestroy(() => {
    chrome.dispose()
  })
  let world = $state<TourWorld>({ ...EMPTY_WORLD, emperorLifeHours: loadTourEmperorHours() })
  let convertHandsCast = $state<(ConvertHandsCast & { reach: Reach }) | null>(null)
  let convertHandsSequence = 0

  function finishConvertHands(sequence: number, touched: boolean) {
    const cast = convertHandsCast
    if (!cast || cast.sequence !== sequence) return
    convertHandsCast = null
    if (!touched || !hatsuSession.canUse(technique?.kind ?? null)) return
    if (technique?.kind === 'identity-swap' || openPages?.includes('identity-swap')) {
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
  let chainTarget = $state.raw<{ sequence: number; id: string; characterId: string; kind: string } | null>(null)
  let chainSequence = 0
  let ghostwriterCue = $state.raw<GhostwriterCue | null>(null)
  function show(shown: TourReport) {
    const seen = flashFor({ report: shown, from: position, heading }, ship, world)
    if (seen) flash = { ...seen, seq: ++flashes }
    const source = $activeHatsu
    const copyHint = shown.kind === 'copy-out-of-reach' ? $t.tour.hatsu.reports.copyOutOfReach
      : shown.kind === 'copy-needs-bookmark' ? $t.tour.hatsu.reports.copyNeedsBookmark
      : shown.kind === 'copy-no-space' ? $t.tour.hatsu.reports.copyNoSpace
      : null
    if (copyHint) note = { line: copyHint, until: Date.now() + NOTE_MS }
    if (shown.kind === 'dial-read' || shown.kind === 'dial-set')
      propCue = { sequence: ++propSequence, kind: 'phone', reading: shown.kind === 'dial-read' ? shown.reading : 0 }
    if (shown.kind === 'wrapped' || shown.kind === 'unwrapped')
      propCue = { sequence: ++propSequence, kind: 'cloth', solidId: shown.solidId, unpacking: shown.kind === 'unwrapped' }
    if (shown.kind === 'written') {
      const room = ship.spaces.get(shown.spaceId)
      const verse = world.verses.find((entry) => entry.spaceId === shown.spaceId)
      if (room && verse) ghostwriterCue = {
        sequence: ++propSequence,
        room: nameOf(room),
        lines: ghostwriterVerse(verse.lines, $t.tour.hatsu.verse),
      }
    }
    playTourHatsuSound(source, shown)
    if (laplace.phase === 'vision') {
      laplace.gesture()
      laplace.record(() => {
        if (seen) flash = { ...seen, seq: ++flashes }
        playTourHatsuSound(source, shown)
      })
    }
  }
  function updateWorld(next: TourWorld) {
    // Clearing a Hatsu launch or a room can never reimburse lifespan.
    const leavingEmperor = isTheVisitors(world.scarlet) && !isTheVisitors(next.scarlet)
    const previousLife = (leavingEmperor ? accrueEmperorTime(world, Date.now()) : world).emperorLifeHours ?? 0
    if (previousLife > (next.emperorLifeHours ?? 0)) next = { ...next, emperorLifeHours: previousLife }
    if (world.book.stolenFrom && !next.book.stolenFrom)
      bodyView.releaseDrainedBody(world.book.stolenFrom)
    if (laplace.phase === 'vision') {
      const patch = untrack(() =>
        laplaceWorldPatch($state.snapshot(world), $state.snapshot(next)),
      )
      if (patch) laplace.record(() => { world = applyLaplacePatch(world, patch) })
    }
    if (laplace.phase === 'idle' && next.emperorLifeHours !== world.emperorLifeHours)
      saveTourEmperorHours(next.emperorLifeHours ?? 0)
    world = next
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
    cast.members.find((member) => member.characterId === grimmelPossession?.body.human?.identity)?.name ??
      (grimmelPractice && grimmelPossession?.body.id === 'cast:balsamilco-might' ? 'Balsamilco' : undefined),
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
  type AuraPressure = 'none' | 'ren' | 'on'

  function pressureOf(applied: AppliedTourNenTransition): AuraPressure {
    if (applied.nen.on) return 'on'
    return applied.nen.mode === 'ren' ? 'ren' : 'none'
  }

  function noteEnContacts(applied: AppliedTourNenTransition): void {
    if (applied.action.type === 'EN' && applied.action.radius !== null)
      for (const post of castView.walking) {
        const distance = Math.hypot(post.at[0] - position[0], post.at[1] - position[1])
        if (distance <= applied.action.radius)
          hatsuSession.note({ code: 'EN_CONTACT', name: post.member.name })
      }
  }

  function notePressureWitnesses(rising: boolean, pressure: AuraPressure): void {
    if (!rising) return
    for (const post of pressureWitnesses(postsHere(), castView.situation))
      hatsuSession.note({
        code: 'PRESSURE_WITNESS',
        name: post.member.name,
        pressure: pressure === 'on' ? 'on' : 'ren',
      })
  }

  function postsHere() {
    return castView.walking.filter((post) => post.spaceId === currentSpace?.id)
  }

  function simulationWitnesses() {
    return systemicNenWitnesses(postsHere(), castView.situation)
  }

  function projectNen(applied: AppliedTourNenTransition) {
    const pressure = pressureOf(applied)
    const rising = previousPressure === 'none' && pressure !== 'none'
    previousPressure = pressure
    noteEnContacts(applied)
    notePressureWitnesses(rising, pressure)
    if (laplace.phase === 'vision') {
      laplace.recordNen(applied.action, $state.snapshot(applied.nen))
      laplace.gesture()
      laplace.record(() => playNenTechniqueSound(applied.action))
    }
    if (!simulation) return
    const result = useSystemicNen(
      simulation,
      { ...applied, pressureRising: rising },
      { spaceId: currentSpace?.id, witnesses: simulationWitnesses() },
    )
    if (laplace.phase === 'vision') {
      const { player: _beforePlayer, revision: _beforeRevision, ...before } = $state.snapshot(simulation)
      const { player: _afterPlayer, revision: _afterRevision, ...after } = $state.snapshot(result.state)
      const patch = laplacePatch(before, after)
      if (patch) laplace.record(() => {
        if (simulation) simulation = applyLaplacePatch(simulation, patch)
      })
    }
    simulation = result.state
    for (const event of result.scheduled)
      hatsuSession.note({
        code: event,
        spaceId: currentSpace?.id ?? simulation.player.spaceId,
      })
  }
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
  function cycleDouble() {
    hatsuSession.turn('guardian')
  }
  function cycleEye() {
    hatsuSession.turn('scout')
  }
  function cycleOwl() {
    hatsuSession.turn('surveillance')
  }
  const turn = hatsuSession.turn
  const release = hatsuSession.release
  let galleryFakeCast = $state.raw<GalleryFakeCast | null>(null)
  let galleryFakeSequence = 0
  let completeGalleryFake: (() => TourReport | null) | null = null

  function startGalleryFake(solidId: string | null, cast: () => TourReport | null) {
    if (galleryFakeCast) return null
    const solid = solidById(ship, world, solidId)
    const hold = solid && world.solids[solid.id]
    if (!solid || hold?.gone || hold?.pocketed || hold?.bound ||
        !galleryFakeCanCloseBook(world.holding, world.book.bookmark) ||
        !galleryFakeTouch(solidNow(solid, hold ?? undefined), position, currentSpace?.id ?? null))
      return cast()
    note = null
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
  const castOn = (
    spaceId: string | null,
    solidId: string | null = null,
    hand: CastHand = 'first',
  ) => {
    const kind = technique?.kind ?? null
    if (!hatsuSession.canUse(kind) || (kind === 'future' && !canStartLaplace())) return null
    if (kindAtHand(hand) === 'chain-bind') {
      const missed: TourReport = { kind: 'no-target' }
      report = missed
      show(missed)
      return missed
    }
    if (kindAtHand(hand) === 'clone')
      return startGalleryFake(solidId, () =>
        kindAtHand(hand) === 'clone' && hatsuSession.canUse(technique?.kind ?? null)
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
        technique?.id === profile && hatsuSession.canUse(kind) ? casting.castPage(kind, target) : null,
      )
    }
    if (kind === 'identity-swap' && reachBody(kind)) return
    casting.castPage(kind)
  }
  const castHand = (hand: CastHand) => {
    const kind = technique?.kind ?? null
    if (!hatsuSession.canUse(kind) || (kind === 'future' && !canStartLaplace())) return
    if (kind === 'dowsing' || kind === 'chain-bind' || kind === 'chain-rule' ||
      kind === 'healing' || kind === 'heart-vow' || kind === 'ability-loan')
      return castAt(aimedAt?.id ?? null, aimedSolidAt?.id ?? null, hand)
    if (grimmelActive && fireGrimmel) {
      fireGrimmel()
      return
    }
    if (kindAtHand(hand) === 'clone')
      return castOn(aimedAt?.id ?? null, aimedSolidAt?.id ?? null, hand)
    if (kindAtHand(hand) === 'identity-swap' && reachBody('identity-swap')) return
    const castReport = casting.castHand(hand)
    if (castReport?.kind === 'foreseen') startLaplace()
  }
  const canStartLaplace = () => laplace.ready && laplace.phase === 'idle'

  function startLaplace() {
    beginTourVision(laplace, { hatsu: hatsuSession, body: bodyView, cast: castView }, {
      read: () => ({
        world,
        simulation,
        previousPressure,
        concert,
        note,
        exhibit,
        asking,
        activeMangaView,
        nextHand,
        grimmelPossession,
      }),
      restore: (saved) => {
        world = { ...saved.world, foreseen: null }
        simulation = saved.simulation
        previousPressure = saved.previousPressure
        concert = saved.concert
        note = saved.note
        exhibit = saved.exhibit
        asking = saved.asking
        activeMangaView = saved.activeMangaView
        nextHand = saved.nextHand
        grimmelPossession = saved.grimmelPossession
        flash = null
        report = null
      },
      setVision: (active) => (inVision = active),
    })
  }
  const turnTheRibbon = casting.turnRibbon
  const bookAction = $derived.by(() => {
    if (openPages) return 'turn' as const
    if (technique?.kind === 'devour' && world.book.pages.length)
      return 'reopen' as const
    if (technique?.kind === 'theft' && world.book.pages.length > 1)
      return 'pin' as const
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
  const kindAtHand = (hand: CastHand) =>
    openPages?.[hand === 'second' ? 1 : 0] ?? technique?.kind

  function reachBody(pageKind?: HatsuInteractionKind) {
    const before = inVision ? $state.snapshot(bodyView.bodies) : null
    const reached = bodyView.reach(Date.now(), pageKind)
    if (!inVision) trackBodyReach(reached, pageKind === 'identity-swap' ? hatsuById('convert-hands') : technique)
    if (before && reached) {
      laplace.gesture()
      const patch = laplacePatch(before, $state.snapshot(bodyView.bodies))
      if (patch) laplace.record(() => { bodyView.bodies = applyLaplacePatch(bodyView.bodies, patch) })
    }
    return reached
  }
  const castAt = (
    spaceId: string | null,
    solidId: string | null = null,
    hand: CastHand = 'first',
  ) => {
    if (!hatsuSession.canUse(technique?.kind ?? null)) return
    if (grimmelActive && fireGrimmel) return fireGrimmel()
    if (kindAtHand(hand) === 'clone') return castOn(spaceId, solidId, hand)
    if (technique?.kind === 'ability-loan' && world.book.loan)
      return casting.castPage(world.book.loan, solidId)
    if (hand === 'second' && technique?.kind === 'dowsing')
      return castOn(spaceId ?? currentSpace?.id ?? null, null, hand)
    if (hand === 'second' && (technique?.kind === 'heart-vow' || technique?.kind === 'healing'))
      return castOn(null, null, hand)
    const pageKind = kindAtHand(hand) === 'identity-swap' ? 'identity-swap' : undefined
    return reachBody(pageKind) ? undefined : castOn(spaceId, solidId, hand)
  }
  const fishEat = ticker.fishEat
  const beastStep = ticker.beastStep
  const takeCoin = ticker.takeCoin
  const polarityWalk = ticker.polarityWalk
  const owlFlight = ticker.owlFlight
  const scoutFlight = ticker.scoutFlight
  const owlSecond = ticker.owlSecond
  const crossWorm = ticker.crossWorm

  const targetView = new TourTargetView({
    ship,
    read: () => ({ technique, world, french }),
    nameOf,
    named,
  })
  const targets = $derived(targetView.spaces)
  const onSolids = $derived(targetView.onSolids)
  const targetMode = $derived(targetView.mode)
  const targetName = targetView.name
  const solidTargets = $derived(targetView.solids)
  const mute = $derived(world.sealed >= 3)
  const naming = $derived<Naming>({
    nameOf,
    sourceOf,
    insideOf: (room: string) => $t.tour.insideOf(room),
  })
  const spoken = $derived(
    currentSpace && !mute
      ? describeSpace(ship, named(currentSpace), {
          nameOf,
          placeOf: (space: Space) => placeOf(ship, space, naming),
          size: $t.tour.room.size,
          exits: $t.tour.room.exits,
          solids: $t.tour.room.solids,
          bare: $t.tour.room.bare,
        })
      : '',
  )
  const planVerb = $derived($t.tour.goTo)
  const blindWalls = $derived(chrome.reveal ? blindWallReasons(plan, french) : [])
  const handPlacedDoors = $derived(chrome.reveal ? declaredDoorReasons({ plan, ship, french }) : [])
  const overlayView = new TourOverlayView({
    read: () => ({
      muted: mute,
      levelName: deck ? nameOf(deck) : nameOf(plan.tier),
      tierName: nameOf(plan.tier),
      insideInterior,
      currentSpace,
      isolatedCopy: Boolean(
        world.isolated && !world.isolated.occupant && world.isolated.spaceId === currentSpace?.id,
      ),
      onSolids,
      aimedAt,
      aimedSolidAt,
      aimedDetailAt,
      color: technique?.color ?? null,
      touch,
      engaged,
      controls: controlKeys,
    }),
    labels: () => ({
      insideOf: $t.tour.insideOf,
      outside: $t.tour.outside,
      noSource: $t.tour.noSource,
      copyBadge: $t.tour.hatsu.copy,
      copySource: $t.tour.hatsu.copySource,
      aimingSolid: $t.tour.hatsu.solids.aiming,
      aimingNothingSolid: $t.tour.hatsu.solids.aimingNothing,
      aimingSpace: $t.tour.hatsu.aiming,
      aimingNothingSpace: $t.tour.hatsu.aimingNothing,
      click: $t.tour.hatsu.keys.click,
      action: (key) => $t.tour.hatsu.keys.actions[key],
      engaged: $t.tour.engaged,
      touch: $t.tour.touch.hint,
      enter: $t.tour.enter,
    }),
    named,
    nameOf,
    badgeOf: provenanceLabel,
    badgeClassOf: provenanceClass,
    sourceOf,
  })
  /**
   * The people in the ship, and what they are doing while the visitor walks.
   *
   * Everything it needs, it reads; everything it decides, it decides in
   * `lib/tour/cast/`. The page carries four lines of it because that was the
   * deal ADR-003 §4 made with ADR-002.
   */
  /**
   * The words the exchange and the read-out are worded in.
   *
   * Both packs are handed to pure modules as parameters — `cast/address.ts` and
   * `pageBodyReadout.ts` never touch i18n — and both are derived, so a visitor
   * who changes language mid-walk sees the next answer in it.
   */
  const addressWords = $derived<AddressWords>({
    question: (topic) => $t.tour.address.questions[topic],
    role: $t.tour.address.role,
    faction: $t.tour.address.faction,
    since: $t.tour.address.since,
    step: $t.tour.address.step,
    route: $t.tour.address.route,
    category: $t.tour.address.category,
    techniques: $t.tour.address.techniques,
    silent: $t.tour.address.silent,
    capped: $t.tour.address.capped,
  })
  /**
   * The name a visitor knows a technique by, from the kind the walk files it
   * under. Same lookup the HUD makes for the pages of the book, and for the same
   * reason: what the chain took is an ability, not somebody's copy of one — so
   * the line has to say "Little Eye" where the engine says `scout`.
   */
  const techniqueName = (kind: string) => {
    const profile = HATSU_PROFILES.find((candidate) => candidate.kind === kind)
    return profile ? localizeHatsu(profile, $locale).name : kind
  }
  const bodyWords = $derived<BodyReadoutWords>({
    ...$t.tour.body,
    refusal: (reason) => $t.tour.body.refusals[reason],
    tell: (tell) => $t.tour.body.tells[tell],
    mark: (mark) => $t.tour.body.marks[mark],
    stolen: (name, technique) => $t.tour.body.stolen(name, techniqueName(technique)),
    returned: (name, technique) => $t.tour.body.returned(name, techniqueName(technique)),
  })
  const bodyNameOf = (characterId: string) =>
    cast.members.find((member) => member.characterId === characterId)?.name ?? ''
  /**
   * What the last physical cast came to, and until when.
   *
   * Dated rather than cleared by a timer: the page already ticks `now`, and a
   * line that outlived the gesture it reports would sit over the next room.
   */
  const NOTE_MS = 6000
  let note = $state<{ line: string; until: number } | null>(null)
  const bodyNote = $derived(note && note.until > now ? note.line : null)
  function announceBodyReach(reach: Reach) {
    const line = noteFor(reach, bodyWords, bodyNameOf)
    if (line) note = { line, until: Date.now() + NOTE_MS }
    playTourReachSound(reach)
    laplace.record(() => playTourReachSound(reach))
  }

  // Emperor Time over the scene: see `scarletWashOf` in `pageWorldTicker`.
  const scarletWash = $derived(
    scarletWashOf(world, (hours) => $t.tour.hatsu.reports.eyesHeld(hours.toLocaleString($locale))),
  )

  const castView = new TourCastView({
    ship,
    readCast: () => cast,
    read: () => ({
      world: { ...world, vestiges: cast.vestiges },
      tierId,
      visitorIn: currentSpace?.id ?? null,
      casting: Boolean(technique),
      mangaView: activeMangaView,
      concert,
    }),
    // ADR-004: aim and holds, documented on `Contact.aimedAt` in `cast/sensing`.
    readBodies: () => ({
      aimedAt: readingIsFelt(hatsuSession.nen) ? bodyView.aimedId : null,
      ...bodyView.castHolds,
      drained: [world.book.stolenFrom, bodyView.jailedId]
        .filter((id): id is string => id != null),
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
      if (!chainTarget) chainTarget = {
        characterId, id: `cast:${characterId}`, sequence: ++chainSequence, kind,
      }
    },
    exchangeHands: (reach) => {
      if (!convertHandsCast) convertHandsCast = {
        characterId: reach.characterId, sequence: ++convertHandsSequence, reach,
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
  // The walk's one clock: what hangs on it, and why, is `pageBeat.svelte.ts`.
  let walkClock = 0
  let walkEpoch = 0
  const beat = [
    () => castView.step(Math.floor((walkEpoch + walkClock * 1000) / 1000), walkClock),
    () => bodyView.step(Date.now()),
    ticker.consoleDay,
    ticker.scarletSecond,
    ticker.copyHour,
    () => hatsuSession.breathe(castView.pressureAtVisitor),
    () => {
      if (!simulation) return
      const before = new Set(simulation.incidents)
      const knowledgeBefore = new Set(simulation.player.knowledge)
      simulation = advanceDynamicEvents(simulation, 1)
      simulation.player.aura = hatsuSession.reserve
      simulation.player.nen = hatsuSession.nen
      for (const incident of simulation.incidents)
        if (!before.has(incident) && incident.startsWith('security-sweep:'))
          hatsuSession.note({ code: 'SECURITY_SWEEP', spaceId: incident.slice(15) })
      for (const knowledge of simulation.player.knowledge)
        if (!knowledgeBefore.has(knowledge) && knowledge.startsWith('rumor:'))
          hatsuSession.note({ code: 'RUMOR_SPREAD', spaceId: knowledge.slice(6) })
    },
  ]
  function stepWalk(clock: number) {
    walkClock = clock
    if (!walkEpoch) walkEpoch = Date.now() - clock * 1000
    for (const step of beat) step()
  }
  keepTheBeat([() => stepWalk(laplace.clock(performance.now() / 1000))], () => laplace.phase === 'idle')
  laplace.onSecond = (clock, elapsed, phase) => {
    stepWalk(clock)
    if (phase === 'vision') tourFutureSeconds.set(elapsed)
  }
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
        activeMangaView = view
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
    bind:unavailable={sceneUnavailable}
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
      hanzoContactExercise: $page.url.searchParams.get('hanzo') === 'contact' &&
        (cast.spoilerLimit ?? Infinity) >= 375,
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
      extras: [
        ...[
          ...castView.apparitions.filter((body) =>
            !grimmelPracticeCast.some((actor) => actor.id === body.id || actor.spaceId === body.spaceId),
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
      // Taking hold of a beast is the one thing §2.4 lets one do: it answers,
      // and nothing else in the ship changes.
      onPick: (id) => {
        castView.speak(id)
        laplace.gesture()
        laplace.record(() => { if (castView.voiceAt(id)) castView.speak(id) })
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
        asking || bodyView.talk || bodyView.conversation
          ? null
          : { label: $t.tour.examine.open, key: touch ? null : 'P', onOpen: ask },
    }}
    examine={{
      open: asking,
      exhibit,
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
