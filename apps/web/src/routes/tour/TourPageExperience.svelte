<script lang="ts">
  import { trackView } from '$lib/search/currentView'
  import { grimmelBodyIsInCast } from '$lib/tour/grimmel'
  import TourSectorEntry from './TourSectorEntry.svelte'
  import { createTouristControls } from './touristControls'
  import { goto } from '$app/navigation'
  import { page } from '$app/stores'
  import TourPageIntro from '$lib/components/tour/TourPageIntro.svelte'
  import TourPageDialogs from '$lib/components/tour/TourPageDialogs.svelte'
  import TourPageStage from '$lib/components/tour/TourPageStage.svelte'
  import TourMelodyConcert from '$lib/components/tour/TourMelodyConcert.svelte'
  import TourSecretCard from '$lib/components/tour/TourSecretCard.svelte'
  import { applyMangaView } from '$lib/tour/mangaRequest.svelte'
  import TourWorkspace from '$lib/components/tour/TourWorkspace.svelte'
  import { activeHatsu } from '$lib/nen/hatsuState'
  import { link, t } from '$lib/i18n'
  import { theShip } from '$lib/tour/blueprint'
  import { TourChromeState } from '$lib/tour/pageChrome.svelte'
  import { provenanceClass } from '$lib/tour/pagePresentation'
  import TourPostcardModal from '$lib/components/tour/TourPostcardModal.svelte'
  import { NO_CAST } from '$lib/tour/cast'
  import { NO_HOUR } from '$lib/tour/hour'
  import { viewsForSpace } from '$lib/tour/mangaViews'
  import { diningVisitActors } from '$lib/tour/diningVisitActors'
  import { WAREHOUSE_SPACE } from '$lib/tour/warehouseView'
  import TourNenProfilePanel from '$lib/components/tour/TourNenProfilePanel.svelte'
  import type { PageData } from './$types'
  import { createTourVisit } from './tourVisit.svelte'

  import { createTourPlay } from './tourPlay.svelte'
  import { createTourPeople } from './tourPeople.svelte'
  import { createTourActions } from './tourActions.svelte'
  let { data }: { data: PageData } = $props()
  const cast = $derived(data?.cast ?? NO_CAST)
  // The server clock synchronizes the sky and the passengers in every space.
  const hour = $derived(data?.hour ?? NO_HOUR)

  const ship = theShip()
  const chrome = new TourChromeState()
  chrome.watch()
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
      return tour.world
    },
    get bodyView() {
      return people.bodyView
    },
    get availableCastPosts() {
      return people.availableCastPosts
    },
    get arenaSector() {
      return tour.arenaSector
    },
  })

  const tour = createTourPlay(visit, {
    ship,
    chrome,
    get cast() {
      return cast
    },
    get bodyView() {
      return people.bodyView
    },
    get castView() {
      return people.castView
    },
  })
  const { readouts } = tour
  const people = createTourPeople(tour)
  const actions = createTourActions(tour, people)
  const diningActors = $derived(diningVisitActors(ship, visit.tierId, visit.tourMode))
  $effect(() => {
    return trackView($page.url, {
      tier: visit.deck?.id,
      space: visit.currentSpace?.id,
      chapter: cast.chapterNumber,
    })
  })
  let takeScreenshot = $state<(() => Promise<Blob | null>) | null>(null)
  let postcardPhotoBlob = $state<Blob | null>(null)
  const gyoMode = $derived(tour.hatsuSession.nen.gyo)
  const currentMangaViews = $derived(viewsForSpace(visit.currentSpace?.id ?? null))
  const currentMangaView = $derived(currentMangaViews[0] ?? null)

  const tourist = $derived(
    createTouristControls({
      view: currentMangaView,
      french: visit.french,
      princeLabel: $t.tour.sceneOverlay.princeView,
      url: () => $page.url,
      openUrl: (url) => void goto(url.toString(), { keepFocus: true, noScroll: true }),
      apply: (view) => {
        visit.activeMangaView = view
        applyMangaView(visit.navigation, view)
      },
      screenshot: () => takeScreenshot,
      save: (blob) => (postcardPhotoBlob = blob),
    }),
  )
</script>

{#if postcardPhotoBlob}
  <TourPostcardModal photoBlob={postcardPhotoBlob} onClose={() => (postcardPhotoBlob = null)} />
{/if}

<svelte:window onkeydown={visit.keyboard.onKeydown} />

<TourPageIntro {ship} routeHref={visit.routeHref} diningHref={visit.diningHref} />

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
      label: visit.nameOf(tier),
      active: tier.id === visit.deck?.id,
    })),
    onFullscreen: () => chrome.toggleFullscreen(),
    onSelectDeck: visit.selectTier,
    onOpenPlan: () => (chrome.planOpen = true),
    onOpenFinder: () => (chrome.findOpen = true),
    onToggleReveal: () => (chrome.reveal = !chrome.reveal),
    onCopy: visit.copyViewpoint,
  }}
  hatsu={$activeHatsu
    ? {
        ship,
        profile: $activeHatsu,
        castable: Boolean(tour.technique),
        world: tour.world,
        report: tour.report,
        aimedAt: visit.aimedAt,
        aimedSolidAt: visit.aimedSolidAt,
        at: [...visit.position] as [number, number],
        standingIn: visit.currentSpace?.id ?? null,
        touch: visit.touch,
        nameOf: visit.nameOf,
        sourceOf: visit.sourceOf,
        personName: readouts.bodyNameOf,
        heard: actions.heard,
        abilityAdapter: actions.abilityAdapter,
        onRelease: actions.release,
        onCycleDouble: actions.cycleDouble,
        onCycleOwl: actions.cycleOwl,
        onCycleEye: actions.cycleEye,
        onCastPage: actions.castPage,
        onCastHand: actions.castHand,
        bookAction: actions.bookAction,
        onBookAction: actions.useBookShortcut,
        onSelfInjury: tour.hatsuSession.selfInjure,
      }
    : null}
  targets={{
    mode: readouts.targetMode,
    solidGroups: readouts.solidTargets,
    spaceGroups: readouts.targets,
    deckSpaces: visit.sortedSpaces,
    currentSpaceId: visit.currentSpace?.id ?? null,
    techniqueColor: tour.technique?.color ?? null,
    nameOf: readouts.targetName,
    roomName: (solid) => readouts.targetName(ship.spaces.get(solid.spaceId) ?? solid),
    provenanceLabel: visit.provenanceLabel,
    provenanceClass,
    isSolidActive: (solidId) => Boolean(tour.world.solids[solidId]),
    onSolid: (spaceId, solidId) => actions.castOn(spaceId, solidId),
    onSpace: (space) => (tour.technique ? actions.castOn(space.id) : visit.goToSpace(space)),
  }}
  controls={{
    hasTechnique: Boolean(tour.technique),
    secondHand: tour.hands?.second ?? null,
    twoHanded: tour.twoHanded,
    selfCastable: tour.selfCastable,
    touch: visit.touch,
  }}
  calm={chrome.calm}
  provenance={{
    reveal: chrome.reveal,
    blindWalls: readouts.blindWalls,
    handPlacedDoors: readouts.handPlacedDoors,
    sourcesHref: $link('/tour/sources'),
  }}
>
  <TourPageStage
    bind:unavailable={visit.sceneUnavailable}
    immersive={chrome.immersive}
    navigation={visit.navigation}
    bind:takeScreenshot
    bind:fireGrimmel={tour.fireGrimmel}
    {gyoMode}
    route={visit.routeActive
      ? {
          currentSpaceId: visit.currentSpace?.id ?? null,
          position: visit.position,
          french: visit.french,
          onRestart: visit.restartTserriednichRoute,
          onClose: visit.closeTserriednichRoute,
        }
      : null}
    scene={{
      ship,
      laplace: tour.laplace,
      laplaceAmbush: $page.url.searchParams.get('laplace') === 'ambush',
      world: tour.sceneWorld,
      concert: tour.concert,
      flash: tour.flash,
      auraColour: tour.technique?.color ?? null,
      ...tour.hatsuSession.scene,
      field: people.castView,
      french: visit.french,
      paceMultiplier:
        tour.hatsuSession.staggeredUntil > Date.now()
          ? 0.45
          : !tour.hatsuSession.awakened && people.castView.pressureAtVisitor !== 'none'
            ? 0.65
            : 1,
      aiming: Boolean(tour.technique),
      selfCastable: tour.selfCastable,
      reveal: chrome.reveal,
      hanzoContactExercise:
        $page.url.searchParams.get('hanzo') === 'contact' && (cast.spoilerLimit ?? Infinity) >= 375,
      onHanzoContact: actions.hanzoContact,
      bookPageName: readouts.techniqueName,
      onBookShortcut: actions.bookAction ? actions.useBookShortcut : undefined,
      convertHandsExercise: $page.url.searchParams.get('double-face') === 'hands-sun-moon',
      convertHandsCast: people.convertHandsCast,
      onConvertHandsContact: people.finishConvertHands,
      galleryFakeCast: actions.galleryFakeCast,
      onGalleryFakeContact: actions.finishGalleryFake,
      onGalleryFakeEnd: actions.endGalleryFake,
      skillHunterProp: tour.propCue,
      ghostwriterCue: tour.ghostwriterCue,
      chainTarget: people.chainTarget,
      onChainContact: (sequence: number, arrived: boolean) => {
        if (people.chainTarget?.sequence !== sequence) return
        const { characterId, kind } = people.chainTarget
        people.chainTarget = null
        if (
          arrived &&
          tour.technique?.kind === kind &&
          tour.hatsuSession.canUse(tour.technique.kind)
        )
          people.bodyView.landChain(characterId, Date.now())
      },
      chainPrisoner: people.bodyView.jailedId,
      grimmelActive: tour.grimmelActive,
      grimmelCanCast: tour.grimmelActive && tour.hatsuSession.canUse('arrow'),
      grimmelPossession: tour.grimmelPossession,
      grimmelBodyName: tour.grimmelBodyName,
      onGrimmelImpact: (possession) => {
        tour.grimmelPossession = possession
        people.bodyView.release()
      },
      onCast: actions.castAt,
      onHatsu: actions.castAt,
      hatsuAllowedInZetsu: tour.technique?.kind === 'future',
      hatsuRequiresZetsu: tour.technique?.kind === 'future',
      onArrive: actions.arrived,
      onWorm: actions.crossWorm,
      onFish: actions.fishEat,
      onOwl: actions.owlFlight,
      onOwlSecond: actions.owlSecond,
      onScout: actions.scoutFlight,
      onBeast: actions.beastStep,
      onCoin: actions.takeCoin,
      onPolarity: actions.polarityWalk,
      hands: tour.hands,
      tunes: tour.tunes,
      twoHanded: tour.twoHanded,
      orders: tour.orders,
      onOrder: () => tour.technique && actions.turn(tour.technique.kind),
      swings: tour.technique?.kind === 'stitch',
      propels: tour.technique?.kind === 'elastic',
      gumOn: people.strandOn,
      touchUseLabel: visit.touchUseLabel,
      gangwayLabels: $t.tour.gangway,
      touchLabels: { move: $t.tour.touch.move, cast: $t.tour.touch.cast },
      soundLabels: { silence: $t.tour.sound.silence, restore: $t.tour.sound.restore },
      loadingLabel: $t.tour.loading,
      unsupportedLabel: $t.tour.unsupported,
      fallbackActions: {
        french: visit.french,
        mapHref: $link(visit.fallback?.mapHref ?? '/ship'),
        onOpenPlan: () => (chrome.planOpen = true),
      },
      freeCrowd: visit.tourMode === 'FREE_LIFE' && !visit.activeMangaView && !visit.grimmelPractice,
      extras: [
        ...[
          ...people.castView.apparitions.filter(
            (body) =>
              !visit.grimmelPracticeCast.some(
                (actor) => actor.id === body.id || actor.spaceId === body.spaceId,
              ),
          ),
          ...visit.grimmelPracticeCast.filter((actor) => actor.tierId === visit.tierId),
        ].filter((body) =>
          grimmelBodyIsInCast(body.id, tour.grimmelPossession, tour.grimmelActive),
        ),
        ...(tour.grimmelPossession?.formerBodies.filter((body) => body.tierId === visit.tierId) ??
          []),
        ...diningActors,
      ],
      landingActors: (tierId, spaceId) => [
        ...people.castView.landingActors(tierId, spaceId),
        ...diningVisitActors(ship, tierId, visit.tourMode),
      ],
      roomOccupancy: people.castView.occupancy,
      // Only a beast can answer here.
      onPick: (id) => {
        people.castView.speak(id)
        tour.laplace.gesture()
        tour.laplace.record(() => {
          if (people.castView.voiceAt(id)) people.castView.speak(id)
        })
      },
      hour,
    }}
    overlay={{
      autopilot: tour.isAutopilot,
      reticleColor: tour.technique?.color ?? null,
      spoken: readouts.spoken,
      location: readouts.overlayView.location,
      penalty: tour.hatsuSession.penalty,
      note: readouts.bodyNote,
      aim: readouts.overlayView.aim,
      controls: readouts.overlayView.controls,
      statusHint: readouts.overlayView.status,
      tourist,
      gyo: {
        active: gyoMode,
        onToggle: () => tour.hatsuSession.useNen({ type: 'GYO', on: !gyoMode }),
      },
      linkPrompt: visit.touch ? null : visit.linkPrompt,
      // The provenance card of the light, beside the deck: the visitor can
      // see why the bay is black at chapter 374 and a drawn noon elsewhere.
      hour: hour.label,
      scarlet: readouts.scarletWash,
      // Hidden while the card is up: the same gesture puts it back, and the
      // card carries its own way out.
      examine:
        visit.asking || people.bodyView.talk || people.bodyView.conversation
          ? null
          : { label: $t.tour.examine.open, key: visit.touch ? null : 'P', onOpen: visit.ask },
    }}
    examine={{
      open: visit.asking,
      exhibit: visit.exhibit,
      sourcesHref: $link('/tour/sources'),
      onClose: visit.close,
      // The way on to the exchange, only in front of somebody the server
      // sent a dossier for. The evidence card steps aside for it: both are
      // the same card in the same place, about the same body.
      talk: people.bodyView.contextLine
        ? {
            label: $t.tour.dialogue.open,
            onOpen: () => {
              visit.close()
              people.bodyView.speak()
            },
          }
        : null,
      address: people.bodyView.dossier
        ? {
            label: $t.tour.address.open,
            onOpen: () => {
              visit.close()
              people.bodyView.address()
            },
          }
        : null,
    }}
    dialogue={{
      conversation: people.bodyView.conversation,
      onClose: people.bodyView.close,
      onOpenArchive: people.bodyView.address,
    }}
    address={{
      talk: people.bodyView.talk,
      extracted: people.bodyView.extracted,
      reading: people.bodyView.reading,
      held: people.bodyView.heldMark,
      onClose: people.bodyView.close,
    }}
  >
    {#snippet concertPanel()}
      <TourMelodyConcert
        {ship}
        navigation={visit.navigation}
        bind:world={tour.world}
        bind:performance={tour.concert}
        allowed={tour.hatsuSession.canUse('melody')}
        cap={cast.spoilerLimit}
      />
    {/snippet}
  </TourPageStage>
</TourWorkspace>

{#if tour.simulation && visit.currentSpace?.id === WAREHOUSE_SPACE}
  <TourSectorEntry
    situation={visit.sectorSituation}
    french={visit.french}
    href={$link('/arena?terrain=tier-5-warehouse&fighter=kurapika&enemy=hisoka&source=tour')}
  />
{/if}

{#if tour.simulation && !visit.diningRouteActive}
  <TourNenProfilePanel
    simulation={tour.simulation}
    spaceId={visit.currentSpace?.id ?? null}
    french={visit.french}
    onChange={(next) => (tour.simulation = next)}
  />
{/if}

<TourPageDialogs
  bind:dialog={chrome.planDialog}
  bind:finderOpen={chrome.findOpen}
  {ship}
  plan={ship.plans.get(visit.fallback?.tierId ?? visit.tierId) ?? visit.plan}
  position={visit.fallback?.position ?? visit.position}
  heading={visit.heading}
  currentSpaceId={visit.fallback?.spaceId ?? visit.currentSpace?.id ?? null}
  spoken={readouts.spoken}
  crossings={visit.crossings}
  crossingLabel={visit.crossingLabel}
  nameOf={(entity) =>
    entity ? ('tierId' in entity ? visit.nameOf(visit.named(entity)) : visit.nameOf(entity)) : ''}
  selectLabel={readouts.planVerb}
  naming={readouts.naming}
  onClosePlan={() => (chrome.planOpen = false)}
  onSelect={visit.goToSpace}
  onGo={visit.goToSpace}
/>

{#if people.castView.secret}
  <TourSecretCard
    secret={people.castView.secret}
    french={visit.french}
    onClose={() => (people.castView.secret = null)}
  />
{/if}
