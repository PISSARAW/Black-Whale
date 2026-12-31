import { provideVisitWalk } from '$lib/tour/visitWalk.svelte'
import { arrivalFromMap, provideMapReturn } from '$lib/tour/mapReturn'
import { portugueseName } from '$lib/i18n/tour/portugueseNames'
import { spanishName } from '$lib/i18n/tour/spanishNames'
import { liftStart } from '$lib/tour/passage.svelte'
import { grimmelPracticeActors, grimmelPracticeSetup } from '$lib/tour/grimmel'
import { diningVisitHref, tserriednichVisitHref } from './touristControls'
import { onDestroy, onMount, untrack } from 'svelte'
import { goto } from '$app/navigation'
import { initialTierForRequest, watchMangaRequest } from '$lib/tour/mangaRequest.svelte'
import { activateHatsu } from '$lib/nen/hatsuState'
import { hatsuById } from '$lib/nen/hatsuRegistry'
import { arabicName } from '$lib/i18n/tour/names'
import { isArabicWalk, isPortugueseWalk, isSpanishWalk } from '$lib/i18n/tour/path'
import { link, t } from '$lib/i18n'
import { locale } from '$lib/i18n'
import { crossingsOn, deckOf, theShip, type Crossing } from '$lib/tour/blueprint'
import { loadComfort, reducedMotion } from '$lib/tour/comfort'
import { tourFallback } from '$lib/tour/pageFallback'
import { TourChromeState } from '$lib/tour/pageChrome.svelte'
import { localizedName, localizedSource } from '$lib/tour/pagePresentation'
import { TourKeyboardController } from '$lib/tour/pageKeyboard'
import { examine, type Exhibit } from '$lib/tour/exhibit'
import { TourNavigationState } from '$lib/tour/pageNavigationState.svelte'
import {
  crossingLabel as describeCrossing,
  linkPrompt as describeLink,
  type LinkWords,
} from '$lib/tour/pageNavigation'
import { identityOf, type TourWorld } from '$lib/tour/hatsu'
import type { Provenance, Space } from '@black-whale/scene-kit/tour/types'
import { TourBodyView } from '$lib/tour/pageBodyView.svelte'
import { aimedPerson, personExhibit } from '$lib/tour/cast/provenance'
import { NO_CAST } from '$lib/tour/cast'
import { mangaViewById, type MangaView } from '$lib/tour/mangaViews'
import { TSERRIEDNICH_ROUTE_ID, TSERRIEDNICH_ROUTE_START } from '$lib/tour/tserriednichRoute'
import {
  DINING_VISIT,
  DINING_VISIT_HEADING,
  DINING_VISIT_START,
  isDiningVisitStart,
} from '$lib/tour/diningVisit'
import { tourWorldMode } from '$lib/tour/simulation/mode'
import { type ArenaSectorSnapshot } from '$lib/arena/sectorPersistence'
import { arenaSectorSituation } from '$lib/arena/sectorTour'
import { fromStore } from 'svelte/store'
interface VisitInput {
  ship: ReturnType<typeof theShip>
  chrome: TourChromeState
  url: URL
  cast: typeof NO_CAST
  world: TourWorld
  bodyView: TourBodyView
  availableCastPosts: Parameters<typeof aimedPerson>[0]
  arenaSector: ArenaSectorSnapshot | null
}
export function createTourVisit(input: VisitInput) {
  const { ship, chrome } = input
  const motion = fromStore(reducedMotion)
  const links = fromStore(link)
  const language = fromStore(locale)
  const copyStore = fromStore(t)
  const requestedSpace = $derived(
    ship.spaces.get(input.url.searchParams.get('space') ?? '') ?? null,
  )
  const requestedDeck = $derived(input.url.searchParams.get('deck'))
  const grimmelPractice = $derived(
    (input.cast.spoilerLimit ?? Infinity) >= 411
      ? grimmelPracticeSetup(input.url.searchParams.get('grimmel'))
      : null,
  )
  const grimmelPracticeCast = $derived(
    grimmelPractice ? grimmelPracticeActors(ship, grimmelPractice) : [],
  )
  const requestedMangaView = $derived(mangaViewById(input.url.searchParams.get('mangaView')))
  let activeMangaView = $state<MangaView | null>(untrack(() => requestedMangaView))
  const initialTierId = untrack(() => initialTierForRequest(ship, input.url))
  const navigation = new TourNavigationState(ship, initialTierId)
  provideMapReturn(ship, navigation)
  const walk = provideVisitWalk(() => (chrome.planOpen = true))
  $effect(() => {
    const zoom = input.url.searchParams.get('zoom')
    untrack(() => walk.lens.restoreZoom(zoom))
  })
  onDestroy(() => walk.release())
  $effect(() => {
    if (chrome.planOpen || chrome.findOpen || chrome.panelOpen || chrome.reveal) walk.cancel()
  })
  const tourMode = $derived(tourWorldMode(input.url.searchParams.get('world')))
  const routeActive = $derived(
    (input.cast.spoilerLimit ?? Infinity) >= 420 &&
      input.url.searchParams.get('route') === TSERRIEDNICH_ROUTE_ID,
  )
  const routeHref = $derived(links.current(tserriednichVisitHref(input.url)))
  const diningRouteActive = $derived(input.url.searchParams.get('route') === DINING_VISIT)
  const diningHref = $derived(links.current(diningVisitHref(input.url)))
  const tierId = $derived(navigation.tierId)
  const currentSpace = $derived(navigation.currentSpace)
  let sceneUnavailable = $state(false)
  const fallback = $derived(
    sceneUnavailable
      ? tourFallback({ ship, navigation, eventId: input.cast.eventId, url: input.url })
      : null,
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
  const french = $derived(language.current === 'fr')
  const sectorSituation = $derived(
    input.arenaSector ? arenaSectorSituation(input.arenaSector) : null,
  )
  const portuguese = $derived(isPortugueseWalk(input.url.pathname))
  const spanish = $derived(isSpanishWalk(input.url.pathname))
  const arabic = $derived(isArabicWalk(input.url.pathname))
  const nameOf = (entity: { name: string; nameFr: string }) =>
    portuguese
      ? portugueseName(entity.name)
      : spanish
        ? spanishName(entity.name)
        : arabic
          ? arabicName(entity.name)
          : localizedName(entity, french)
  const sourceOf = (entity: { source: string; sourceFr: string }) => localizedSource(entity, french)
  const sortedSpaces = $derived(
    [...plan.spaces].sort((a, b) =>
      nameOf(a).localeCompare(
        nameOf(b),
        portuguese ? 'pt-BR' : spanish ? 'es' : arabic ? 'ar' : french ? 'fr' : 'en',
      ),
    ),
  )
  const named = (space: Space) => identityOf(ship, input.world, space)
  const provenanceLabel = (thing: { provenance: Provenance }) =>
    copyStore.current.tour.provenance[thing.provenance]
  const promptFor = (words: LinkWords) =>
    describeLink({ available: availableLink, ship, nameOf, words })
  const linkPrompt = $derived(promptFor(copyStore.current.tour))
  const touchUseLabel = $derived(promptFor(copyStore.current.tour.touch))
  const { goToSpace, selectTier } = navigation
  const restartTserriednichRoute = () => {
    const start = ship.spaces.get(TSERRIEDNICH_ROUTE_START)
    if (start) navigation.goToSpace(start)
  }
  const closeTserriednichRoute = () => {
    const url = new URL(input.url)
    url.searchParams.delete('route')
    void goto(url.toString(), { keepFocus: true, noScroll: true })
  }
  watchMangaRequest({
    navigation,
    read: () => ({
      space: requestedSpace,
      deck: requestedDeck,
      view: requestedMangaView,
      arrival:
        arrivalFromMap(input.url, requestedSpace, ship) ??
        liftStart(input.url) ??
        (isDiningVisitStart(input.url)
          ? { at: DINING_VISIT_START, heading: DINING_VISIT_HEADING }
          : grimmelPractice && requestedSpace?.id === grimmelPractice.spaceId
            ? { at: grimmelPractice.at, heading: 0 }
            : null),
    }),
    onView: (view) => (activeMangaView = view),
  })

  async function copyViewpoint() {
    const pose = walk.pose()
    const voyage = input.cast.voyage
    const view = requestedMangaView
    const authored =
      !!view &&
      view.spaceId === pose?.space &&
      view.at[0] === pose.at[0] &&
      view.at[1] === pose.at[1]
    await chrome.copyViewpoint({
      current: input.url,
      spaceId: currentSpace?.id ?? null,
      tierId,
      pose,
      authored,
      eventId: voyage?.stops[voyage.index]?.id ?? input.cast.eventId,
    })
  }

  const crossings = $derived(crossingsOn(ship, tierId))

  const crossingLabel = (crossing: Crossing) => {
    return describeCrossing({
      crossing,
      ship,
      nameOf,
      named,
      up: copyStore.current.tour.plan.crossingUp,
      down: copyStore.current.tour.plan.crossingDown,
      across: copyStore.current.tour.plan.crossingAcross,
      retractableLabel: copyStore.current.tour.retractableShort,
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
      if (input.bodyView.talk || input.bodyView.conversation) input.bodyView.close()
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
    const person = aimedPerson(input.availableCastPosts, {
      from: position,
      heading,
      spaceId: currentSpace?.id ?? null,
    })
    if (person)
      return personExhibit(person, currentSpace ? nameOf(named(currentSpace)) : null, {
        badge: (provenance) => copyStore.current.tour.provenance[provenance],
        language: spanish ? 'es' : arabic ? 'ar' : language.current,
        since: copyStore.current.tour.examine.person.since,
        sinceUnknown: copyStore.current.tour.examine.person.sinceUnknown,
        claim: copyStore.current.tour.examine.person.claim,
        approximateClaim: copyStore.current.tour.examine.person.approximateClaim,
        standingIn: copyStore.current.tour.examine.standingIn,
        standingAbout: copyStore.current.tour.examine.standingAbout,
        role: copyStore.current.tour.examine.person.role,
        drawnFrom: copyStore.current.tour.examine.person.drawnFrom,
      })
    return examine(
      ship,
      { detail: aimedDetailAt, solid: aimedSolidAt, space: aimedAt ?? currentSpace },
      {
        nameOf,
        sourceOf,
        badge: (provenance) => copyStore.current.tour.provenance[provenance],
        claim: (kind) => copyStore.current.tour.examine.claims[kind],
        roomClaim: copyStore.current.tour.examine.room,
        detailClaim: copyStore.current.tour.examine.detail,
        measured: copyStore.current.tour.examine.measured,
        standingIn: copyStore.current.tour.examine.standingIn,
      },
    )
  }
  onMount(() => {
    loadComfort()
    const requested = hatsuById(new URLSearchParams(window.location.search).get('hatsu'))
    if (requested) activateHatsu(requested, 'link')
  })
  $effect(() => {
    chrome.calm = motion.current
  })
  onDestroy(() => {
    chrome.dispose()
  })
  return {
    get grimmelPractice() {
      return grimmelPractice
    },
    get grimmelPracticeCast() {
      return grimmelPracticeCast
    },
    get activeMangaView() {
      return activeMangaView
    },
    set activeMangaView(value) {
      activeMangaView = value
    },
    navigation,
    get tourMode() {
      return tourMode
    },
    get routeActive() {
      return routeActive
    },
    get routeHref() {
      return routeHref
    },
    get diningRouteActive() {
      return diningRouteActive
    },
    get diningHref() {
      return diningHref
    },
    get tierId() {
      return tierId
    },
    get currentSpace() {
      return currentSpace
    },
    get sceneUnavailable() {
      return sceneUnavailable
    },
    set sceneUnavailable(value) {
      sceneUnavailable = value
    },
    get fallback() {
      return fallback
    },
    get engaged() {
      return engaged
    },
    get touch() {
      return touch
    },
    get position() {
      return position
    },
    get heading() {
      return heading
    },
    get aimedAt() {
      return aimedAt
    },
    get aimedSolidAt() {
      return aimedSolidAt
    },
    get aimedDetailAt() {
      return aimedDetailAt
    },
    get plan() {
      return plan
    },
    get deck() {
      return deck
    },
    get insideInterior() {
      return insideInterior
    },
    get french() {
      return french
    },
    get sectorSituation() {
      return sectorSituation
    },
    nameOf,
    sourceOf,
    get sortedSpaces() {
      return sortedSpaces
    },
    named,
    provenanceLabel,
    get linkPrompt() {
      return linkPrompt
    },
    get touchUseLabel() {
      return touchUseLabel
    },
    restartTserriednichRoute,
    closeTserriednichRoute,
    copyViewpoint,
    get crossings() {
      return crossings
    },
    crossingLabel,
    keyboard,
    get exhibit() {
      return exhibit
    },
    set exhibit(value) {
      exhibit = value
    },
    get asking() {
      return asking
    },
    set asking(value) {
      asking = value
    },
    ask,
    close,
    goToSpace,
    selectTier,
  }
}
