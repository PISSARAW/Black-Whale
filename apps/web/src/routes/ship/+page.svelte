<script lang="ts">
  import { immersiveMode } from '$lib/tour/fullscreen.svelte'
  import { trackView } from '$lib/search/currentView'
  import { page } from '$app/state'
  import { afterNavigate, pushState, replaceState } from '$app/navigation'
  import { onMount, tick } from 'svelte'
  import type { PageData } from './$types'
  import { createShipController } from './shipController.svelte'
  import { reconstructedPositions } from '$lib/components/map/projection/worldFilter'
  import PositionFilter from '$lib/components/ship/PositionFilter.svelte'
  import StatePanel from '$lib/components/ship/StatePanel.svelte'
  import { mergeRoute } from '$lib/components/ship/routeLink'
  import RoutePlanner from '$lib/components/ship/RoutePlanner.svelte'
  import MapContainer from '$lib/components/map/MapContainer.svelte'
  import LocationDetails from '$lib/components/map/LocationDetails.svelte'
  import UnknownPositions from '$lib/components/map/UnknownPositions.svelte'
  import ShipNavigation from '$lib/components/ship/ShipNavigation.svelte'
  import ShipFilters from '$lib/components/ship/ShipFilters.svelte'
  import ShipTracking from '$lib/components/ship/ShipTracking.svelte'
  import ShipGuide from '$lib/components/ship/ShipGuide.svelte'
  import ShipTimeline from '$lib/components/ship/ShipTimeline.svelte'
  import EntityDetails from '$lib/components/map/EntityDetails.svelte'
  import ConsciousnessTransferTransition from '$lib/components/perspective/ConsciousnessTransferTransition.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { mapState } from '$lib/state/mapState.svelte'
  import { link, locale, t } from '$lib/i18n'
  import { PUBLIC_FEATURES } from '$lib/config/features'
  import { resolveRegionLocationSlug } from '$lib/map/mapAssetRegistry'
  import SheetHandle from '$lib/components/ship/SheetHandle.svelte'
  import ShipActions from './ShipActions.svelte'
  import SceneTools from './SceneTools.svelte'
  import TrailLog from './TrailLog.svelte'
  import ShipSearch from './ShipSearch.svelte'
  import { locateCharacter, readKeys, storeKeys, shipEntries } from './shipSearch'
  import { returnToTimeline } from '$lib/reading/timelineLinks'
  import './ship.css'
  import './cartography.css'
  import './mobile.css'
  import { exploreMap } from './exploreMap'
  import { readShipUrlState, writeShipUrlState } from './shipUrlState'

  import { createSession } from '$lib/components/ship/shipSession.svelte'
  const session = createSession()
  let { data }: { data: PageData } = $props()
  function currentView() {
    return {
      tier: mapState.selectedTier,
      location: mapState.selectedLocationId,
      positionFilter: mapState.positionFilter,
      showEntities: mapState.showEntities,
      entityType: mapState.filters.entityType,
      factions: [...mapState.filters.factions],
      beyondLineage: mapState.filters.beyondLineage,
      showUnknownPositions: mapState.filters.showUnknownPositions,
    }
  }

  const ship = createShipController({
    data: () => data,
    copy: () => $t,
    locale: () => $locale,
    url: () => writeShipUrlState(page.url, currentView()),
  })
  $effect(() => {
    return trackView(page.url, {
      tier: mapState.selectedTier,
      space: mapState.selectedLocationId,
      chapter: ship.currentEvt?.chapter.number,
    })
  })
  type Panel = 'filters' | 'tracking' | 'guide' | 'route'
  let saved = $state<string[]>([])
  onMount(() => {
    saved = readKeys('saved')
  })
  let locationSlug = $derived(resolveRegionLocationSlug(mapState.selectedLocationId))
  let savedKey = $derived('place:' + locationSlug)
  function saveLocation() {
    if (!locationSlug) return
    saved = saved.includes(savedKey)
      ? saved.filter((key) => key !== savedKey)
      : [savedKey, ...saved]
    storeKeys('saved', saved)
  }
  let routeLabel = $derived($locale === 'fr' ? 'Itinéraire' : 'Directions')
  let canRoute = $derived(mapState.selectedPerspectiveKind === 'reader' && !!data.routeAtlas)
  let destination = $derived.by(() => {
    if (!locationSlug || !canRoute) return ''
    const space = data.walkTargets[locationSlug]
    const exact = data.routeAtlas.places.findIndex(
      (place) => place.space === space && place.location === locationSlug,
    )
    const index =
      exact >= 0
        ? exact
        : data.routeAtlas.places.findIndex((place) => place.location === locationSlug)
    return index >= 0 ? String(index) : ''
  })
  let shared = $state.raw<URLSearchParams | null>(null)
  let panel: Panel | null = $state(null)
  let inspecting = $derived(panel === 'route' && !!session.route && !!mapState.selectedLocationId)
  let expanded = $state(false)
  let raised = $state(false)
  let panelHeading: HTMLHeadingElement | undefined = $state()
  let panelTrigger: HTMLButtonElement | undefined
  let expandButton: HTMLButtonElement | undefined = $state()
  let urlStateReady = $state(false)
  let lastSpatialKey = $state('')
  let reader = $derived(
    mapState.selectedPerspectiveKind === 'reader' && mapState.filters.entityType !== 'objects',
  )
  let positions = $derived(
    reconstructedPositions(data.worldPositions, mapState.positionFilter, reader),
  )
  let source = $derived({ data, ship, positions, locale: $locale, copy: $t })
  let entries = $derived(shipEntries(source))
  function openEntry(key: string) {
    entries.find((entry) => entry.key === key)?.open()
  }
  // An open record describes a particular scene. Never keep its text across a
  // chapter limit change or a change of scene.
  let recordScene = $derived(
    [data.selectedEventId, data.selectedMoment, data.spoilerLimit].join('|'),
  )
  $effect(() => {
    void recordScene
    mapState.closeExplainPanel()
  })

  let filterCount = $derived(
    Number(session.layer !== 'off') +
      Number(!!data.comparison) +
      Number(positions !== null) +
      Number(mapState.filters.entityType !== 'all') +
      mapState.filters.factions.length +
      Number(mapState.filters.beyondLineage !== 'all'),
  )
  let eventSourceId = $derived(data.events.find(({ id }) => id === data.selectedEventId)?.sourceId)
  let panelTitle = $derived(panel === 'route' ? routeLabel : panel ? $t.ship.workspace[panel] : '')
  let profiles = $derived($t.ship.tiers as Record<string, { title: string }>)
  let locationName = $derived(
    (data.locations || data.worldState.locations || []).find(
      (location) => location.slug === resolveRegionLocationSlug(mapState.selectedLocationId),
    )?.name || ship.currentDeckLabel,
  )
  let mapTitle = $derived(
    mapState.currentZoomLevel === 'LOCAL'
      ? locationName
      : profiles[mapState.selectedTier || 'overview'].title,
  )
  let trackingLabel = $derived(
    ship.trackedObject?.canonicalName || ship.contextState.perspectiveName,
  )

  async function togglePanel(next: Panel, event: MouseEvent) {
    if (panel === next) {
      closePanel()
      return
    }
    mapState.closeExplainPanel()
    mapState.filters.showUnknownPositions = false
    panelTrigger = event.currentTarget as HTMLButtonElement
    raised = false
    shared = null
    panel = next
    await tick()
    panelHeading?.focus()
  }

  $effect(() => {
    if (session.pick) raised = false
    if (panel === 'route' && !canRoute) panel = null
  })

  function closePanel() {
    panel = null
    if (panelTrigger?.isConnected) panelTrigger.focus()
    else document.querySelector<HTMLButtonElement>('.ship-actions .route-action')?.focus()
  }

  function handleEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog[open]'))
      return
    closeTopLayer()
  }

  function closeTopLayer() {
    if (mapState.explainPanelOpen) mapState.closeExplainPanel()
    else if (inspecting) session.resume?.()
    else if (panel) closePanel()
    else if (mapState.filters.showUnknownPositions) mapState.filters.showUnknownPositions = false
    else if (mapState.selectedLocationId) mapState.selectLocation(null)
    else if (expanded) {
      expanded = false
      expandButton?.focus()
    }
  }

  $effect(() => {
    if (!expanded) return
    immersiveMode.set(true)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      immersiveMode.set(false)
      document.body.style.overflow = previous
    }
  })

  $effect(() => {
    // Shallow history entries retain the URL of the original SvelteKit load.
    // On back/forward the address bar holds the actual deck and room.
    void page.url
    void page.state
    const url = new URL(window.location.href)
    const locations = (data.locations || data.worldState.locations || []) as { slug: string }[]
    const parsed = readShipUrlState(url, locations)
    mapState.selectedTier = parsed.tier
    mapState.selectedLocationId = parsed.location
    mapState.currentZoomLevel = parsed.location ? 'LOCAL' : parsed.tier ? 'TIER' : 'OVERVIEW'
    mapState.positionFilter = parsed.positionFilter ?? null
    mapState.showEntities = parsed.showEntities
    mapState.filters.entityType = parsed.entityType
    mapState.filters.factions = parsed.factions
    mapState.filters.beyondLineage = parsed.beyondLineage
    mapState.filters.showUnknownPositions = parsed.showUnknownPositions
    lastSpatialKey = `${parsed.tier || ''}|${parsed.location || ''}`
  })

  // Reading the initial URL is safe during hydration. Even reordering its
  // parameters calls replaceState, which needs the mounted SvelteKit root.
  afterNavigate(() => {
    urlStateReady = true
    const params = page.url.searchParams
    shared = null
    if (data.selectedPerspectiveId !== 'reader' || !params.has('routeFrom')) return
    const sameScene = !params.has('eventId') || params.get('eventId') === data.selectedEventId
    const sameMoment = !params.has('moment') || params.get('moment') === data.selectedMoment
    shared = sameScene && sameMoment ? new URLSearchParams(params) : new URLSearchParams()
    panel = 'route'
    raised = false
  })

  $effect(() => {
    if (!urlStateReady) return
    const state = currentView()
    const current = new URL(window.location.href)
    const next = writeShipUrlState(current, state)
    mergeRoute(next.searchParams, panel === 'route' && canRoute ? session.routeQuery : '')
    const spatialKey = `${state.tier || ''}|${state.location || ''}`
    if (next.toString() !== current.toString()) {
      if (spatialKey !== lastSpatialKey && !session.route) pushState(next, {})
      else replaceState(next, {})
    }
    lastSpatialKey = spatialKey
  })
</script>

<svelte:window onkeydown={handleEscape} />

<Seo
  title={$t.ship.seoTitle}
  description={$t.ship.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.ship.breadcrumb, path: $link('/ship') },
  ])}
/>

{#snippet sources()}
  <div class="ship-sources">
    <a class="my-maps" href={$link('/my-maps?tier=' + (mapState.selectedTier ?? 'tier-1'))}>
      {$locale === 'fr' ? 'Mes cartes' : 'My Maps'}
    </a>

    {#if data.citationId}
      <a data-hatsu-pass href={$link('/events/' + encodeURIComponent(data.citationId))}>
        {$locale === 'fr' ? 'Citer cet événement' : 'Cite this event'} →
      </a>
    {/if}
    {#if eventSourceId}<a
        data-hatsu-pass
        href={$link('/earth?eventId=' + encodeURIComponent(eventSourceId))}>Hunter Earth ↗</a
      >
      <a data-hatsu-pass href={$link(returnToTimeline(page.url.searchParams, eventSourceId))}>
        {$t.discovery.event.openTimeline} →
      </a>
    {/if}
  </div>
{/snippet}

<div class="ship-page">
  {#if PUBLIC_FEATURES.perspectives && ship.contextState.hasAnomaly}
    <ConsciousnessTransferTransition
      visible={true}
      fromBody={ship.contextState.perspectiveName}
      toBody={ship.contextState.occupiedBody}
      consciousness={ship.contextState.followedConsciousness}
    />
  {/if}

  <section
    use:exploreMap
    class="ship-workspace"
    class:expanded
    class:panel-open={panel !== null && !inspecting}
    class:routing={panel === 'route' && !inspecting}
    class:picking={!!session.pick}
    aria-label={$t.ship.mapRegion}
  >
    <div class="ship-toolbar">
      <ShipSearch
        {entries}
        {saved}
        onselect={() => {
          if (!session.route) panel = null
        }}
      />
      <ShipActions
        {panel}
        {togglePanel}
        {filterCount}
        {trackingLabel}
        bind:expanded
        bind:expandButton
        {routeLabel}
        {canRoute}
      />
    </div>
    <header class="ship-heading">
      <nav class="ship-breadcrumb" aria-label={$t.ship.activeZone}>
        {#if eventSourceId && (page.url.searchParams.get('from') === 'timeline' || page.url.searchParams.has('timeline'))}
          <span class="ship-sources resume-timeline">
            <a
              data-hatsu-pass
              href={$link(returnToTimeline(page.url.searchParams, eventSourceId))}
              aria-label={$locale === 'fr' ? 'Retour à la chronologie' : 'Back to timeline'}
            >
              <span aria-hidden="true">←</span> <span class="resume-label">{$t.ship.timeline}</span>
            </a>
          </span>
        {/if}
        <h1 aria-label="Black Whale 01">
          {#if mapState.selectedTier}
            <button onclick={() => mapState.selectTier(null)} aria-label={$t.ship.overview}>
              Black Whale
            </button>
          {:else}
            Black Whale <em>01</em>
          {/if}
        </h1>
        <span aria-hidden="true">/</span>
        {#if mapState.currentZoomLevel === 'LOCAL'}
          <button onclick={() => mapState.selectLocation(null)}>
            {profiles[mapState.selectedTier || 'overview'].title}
          </button><span aria-hidden="true">/</span>
        {/if}
        <strong title={mapTitle}>{mapTitle}</strong>
      </nav>
    </header>
    <div class="ship-map-body">
      <div class="ship-canvas">
        <MapContainer {positions} {locationName} />
        <ShipNavigation />
        {#if mapState.selectedPerspectiveKind === 'reader'}
          <SceneTools {data} show={false} close={closePanel} />
        {/if}
        {#if mapState.explainPanelOpen && mapState.explainTarget}
          <EntityDetails
            target={mapState.explainTarget}
            onplace={(slug) => openEntry('place:' + slug)}
            onClose={() => mapState.closeExplainPanel()}
          />
        {/if}
        {#if (!panel || inspecting) && !mapState.explainPanelOpen && !mapState.filters.showUnknownPositions}
          <LocationDetails
            {positions}
            project={(presence) => locateCharacter(source, presence)}
            saved={saved.includes(savedKey)}
            onsave={saveLocation}
            onroute={!inspecting && destination
              ? (event) => togglePanel('route', event)
              : undefined}
          />
        {/if}
        {#if !panel && data.trail && !mapState.selectedLocationId && !mapState.explainPanelOpen}
          {#key data.trail}<TrailLog trail={data.trail} locations={data.locations} />{/key}
        {/if}
        <UnknownPositions {positions} />
      </div>
      {#if panel}
        <aside
          hidden={inspecting}
          class="ship-panel"
          class:raised
          id="ship-panel"
          aria-labelledby="ship-panel-title"
        >
          <SheetHandle bind:raised onclose={closePanel} />
          <header>
            <h2 bind:this={panelHeading} id="ship-panel-title" tabindex="-1">{panelTitle}</h2>
            <button aria-label={$t.ship.workspace.close} onclick={closePanel}>×</button>
          </header>
          <div class="ship-panel-content">
            {#if panel === 'filters'}
              {#if mapState.selectedPerspectiveKind === 'reader'}
                <SceneTools {data} show={true} close={closePanel} />
              {/if}
              {#if reader && data.characterStates?.length}<StatePanel
                  rows={data.characterStates}
                />{/if}
              {#if reader && data.worldPositions?.length}
                <PositionFilter
                  {positions}
                  bodies={data.worldState.bodies}
                  locations={data.locations || data.worldState.locations || []}
                />
              {/if}
              <ShipFilters characters={data.worldState.characters} />
            {:else if panel === 'route' && canRoute}
              {#key [data.routeAtlas, recordScene]}
                <RoutePlanner
                  {destination}
                  {shared}
                  atlas={data.routeAtlas}
                  events={data.events}
                  windows={data.routeWindows}
                  notes={data.nenNotes}
                />
              {/key}
            {:else if panel === 'tracking'}
              <ShipTracking {ship} />
            {:else}
              <div class="ship-guide-links">{@render sources()}</div>
              <ShipGuide {data} />
            {/if}
          </div>
        </aside>
      {/if}
    </div>
    <ShipTimeline {data} {ship} reconstructing={reader && !!mapState.positionFilter} />
  </section>
</div>
