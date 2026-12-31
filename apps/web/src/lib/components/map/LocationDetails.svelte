<script lang="ts">
  import { positionCopy } from './projection/worldFilter'
  import type { MapPresence, MapMarker } from './markerProjection'
  import { shipSession } from '../ship/shipSession.svelte'
  import { mergeRoute } from '../ship/routeLink'
  import { withTimeline } from '$lib/reading/timelineLinks'
  const session = shipSession()
  import WalkPoint from './WalkPoint.svelte'
  import RoomPreview from './RoomPreview.svelte'
  import type { RoutePlace } from '$lib/shipRoutes'
  import LocationActions from './LocationActions.svelte'
  import SheetHandle from '../ship/SheetHandle.svelte'
  import { page } from '$app/stores'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { mapState } from '$lib/state/mapState.svelte'
  import { characterDetails } from './markerDetails'
  import { markerInitials } from './markerGroups'
  import { link, locale, t } from '$lib/i18n'
  import { roomPhoto, passengerPhoto, isApproximatePortrait } from '$lib/photos'
  import { resolveRegionLocationSlug } from '$lib/map/mapAssetRegistry'

  let {
    positions = null,
    project,
    saved,
    onsave,
    onroute,
  }: {
    positions?: MapPresence[] | null
    project: (presence: MapPresence) => MapMarker | null
    saved: boolean
    onsave: () => void
    onroute?: (event: MouseEvent) => void
  } = $props()
  let raised = $state(false)

  interface MapLocation {
    id: string
    slug: string
    name: string
    type: string
    parentLocationId: string | null
  }
  let locations = $derived(
    ($page.data.locations || $page.data.worldState?.locations || []) as MapLocation[],
  )
  let presences = $derived((positions ?? $page.data.worldState?.presences ?? []) as MapPresence[])
  let visibleBodies = $derived(
    mapState.selectedPerspectiveKind !== 'reader' && $page.data.perspective?.visibleBodies
      ? new Set<string>($page.data.perspective.visibleBodies)
      : null,
  )

  function passenger(presence: MapPresence) {
    if (visibleBodies && !visibleBodies.has(presence.entityId)) return []
    const marker = project(presence)
    if (!marker) return []
    const slug = marker.profileSlug
    const portrait =
      slug && slug === marker.characterSlug && !isApproximatePortrait(slug)
        ? passengerPhoto(slug)
        : undefined
    return [{ marker, portrait }]
  }

  function matchesSlug(slug: string | undefined, target: string) {
    return slug === target || Boolean(slug?.endsWith(`-${target}`))
  }

  function belongsToLocation(
    location: MapLocation,
    targetSlug: string,
    byId: Map<string, MapLocation>,
  ) {
    let current: MapLocation | null | undefined = location
    let depth = 0

    while (current && depth < 8) {
      if (matchesSlug(current.slug, targetSlug)) return true
      current = current.parentLocationId ? byId.get(current.parentLocationId) : null
      depth += 1
    }

    return false
  }

  let locationDetails = $derived.by(() => {
    const targetSlug = resolveRegionLocationSlug(mapState.selectedLocationId)
    if (!targetSlug) return null

    const byId = new Map(locations.map((location) => [location.id, location]))
    const location = locations.find((candidate) => matchesSlug(candidate.slug, targetSlug))
    if (!location) return null

    let tier: MapLocation | null | undefined = location
    while (tier?.parentLocationId && tier.type !== 'TIER') tier = byId.get(tier.parentLocationId)

    const presentCharacters = presences.flatMap((presence) => {
      const presenceLocation = presence.locationId ? byId.get(presence.locationId) : undefined
      if (!presenceLocation || !belongsToLocation(presenceLocation, targetSlug, byId)) return []

      return passenger(presence)
    })

    return {
      name: location.name,
      tier: tier?.name || 'Black Whale',
      parent: location.parentLocationId ? byId.get(location.parentLocationId)?.name : null,
      presentCharacters,
    }
  })

  /**
   * The same room, on foot, at the same event. Use the loader's resolved event
   * id so default selections and legacy sequence links also keep their cast
   * and voyage hour when the visitor leaves the map.
   */
  let walkTarget = $derived.by(() => {
    const slug = resolveRegionLocationSlug(mapState.selectedLocationId)
    // The loader answers this: reading it here would have meant the whole
    // blueprint in the browser for one id. See `lib/tour/walkTargets.ts`.
    return slug ? ($page.data.walkTargets?.[slug] ?? null) : null
  })
  let photo = $derived(roomPhoto(walkTarget))
  let rooms = $derived(
    (($page.data.routeAtlas?.places ?? []) as RoutePlace[]).filter(
      (place) => place.location === resolveRegionLocationSlug(mapState.selectedLocationId),
    ),
  )
  let walkHref = $derived.by(() => {
    if (!walkTarget) return null
    const params = new SvelteURLSearchParams({ space: walkTarget })
    if ($page.data.selectedEventId) params.set('eventId', $page.data.selectedEventId)
    if (session.routeQuery && $page.data.selectedMoment)
      params.set('moment', $page.data.selectedMoment)
    mergeRoute(params, session.routeQuery)
    return withTimeline(`${$link('/tour')}?${params}`, $page.url)
  })

  function closePanel() {
    if (session.resume) session.resume()
    else mapState.selectLocation(null)
  }
</script>

{#if mapState.selectedLocationId && locationDetails}
  <aside class="location-panel" class:raised aria-label={$t.mapUi.locationDetails}>
    <button
      type="button"
      onclick={closePanel}
      class="close"
      aria-label={$t.mapUi.closeLocationDetails}
    >
      ✕
    </button>

    <SheetHandle bind:raised onclose={closePanel} />
    <div class="record">
      {#if session.route}<button class="resume" onclick={closePanel}
          ><span aria-hidden="true">←</span>
          {$locale === 'fr' ? 'Reprendre le trajet' : 'Resume directions'}</button
        >{/if}
      <h2>
        {locationDetails.name}
      </h2>
      <p class="context">
        {locationDetails.tier}{locationDetails.parent &&
        locationDetails.parent !== locationDetails.tier
          ? ` · ${locationDetails.parent}`
          : ''}
      </p>

      {#key $page.url.href}
        <LocationActions {saved} {onsave} {onroute} />
      {/key}
      {#key mapState.selectedLocationId}
        <RoomPreview {rooms} {photo} name={locationDetails.name} />
      {/key}
      {#if walkHref}
        <a href={walkHref} class="walk" data-hatsu-pass>
          {$t.mapUi.walkThere} →
        </a>
        {#key [rooms, $page.data.selectedEventId]}<WalkPoint {rooms} />{/key}
      {/if}

      <section>
        <h3>
          {$t.mapUi.charactersHere} · {locationDetails.presentCharacters.length}
        </h3>
        {#if locationDetails.presentCharacters.length > 0}
          <ul>
            {#each locationDetails.presentCharacters as { marker, portrait } (marker.id)}
              <li class:uncertain={marker.certainty !== 'CONFIRMED'}>
                <button
                  class="person"
                  onclick={() => mapState.openExplainPanel(characterDetails(marker, $t))}
                >
                  <span class="portrait" aria-hidden="true">
                    {#if portrait}<img
                        src={portrait}
                        width="38"
                        height="38"
                        loading="lazy"
                        alt=""
                      />
                    {:else}{markerInitials(marker.perceivedIdentity)}{/if}
                  </span>
                  {marker.perceivedIdentity}
                </button>
                <span class="certainty">
                  {marker.certainty === 'POSSIBLE'
                    ? positionCopy[$locale].labels.POSSIBLE
                    : ($t.mapUi.certainty as Record<string, string>)[
                        marker.certainty ?? 'UNKNOWN'
                      ] || $t.mapUi.certainty.UNKNOWN}
                </span>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="empty">{$t.mapUi.noCharacterHere}</p>
        {/if}
      </section>

      <p class="source">
        {$t.mapUi.derivedFrom}
      </p>
    </div>
  </aside>
{/if}

<style>
  .resume {
    color: #8ce5ce;
    background: none;
    border: 0;
    cursor: pointer;
    min-height: 44px;
    padding: 0;
    font-size: 0.88rem;
  }
  .location-panel {
    box-sizing: border-box;
    position: absolute;
    z-index: 40;
    top: 0.25rem;
    right: var(--edge);
    display: flex;
    width: 21.5rem;
    height: calc(100% - 1.25rem);
    max-width: 100%;
    flex-direction: column;
    overflow: hidden;
    padding: 1.15rem 0 0;
    border-radius: 0.85rem;
    background: var(--surface-panel);
    color: var(--text-primary);
    box-shadow: var(--float-shadow);
  }
  .record {
    flex: 1;
    min-height: 0;
    padding: 0 1.2rem 1.25rem;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }
  .close {
    position: absolute;
    z-index: 1;
    top: 0.45rem;
    right: 0.45rem;
    display: grid;
    width: 44px;
    height: 44px;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: var(--surface-panel);
    color: var(--text-secondary);
    cursor: pointer;
  }
  .close:hover {
    color: var(--accent-gold-bright);
  }
  h2 {
    margin: 0 0 0.4rem;
    padding-right: 2.1rem;
    font:
      500 1.65rem/1.12 Georgia,
      serif;
    text-wrap: balance;
    color: var(--paper);
  }
  .context,
  .empty,
  .source {
    margin: 0 0 0.55rem;
    color: var(--text-muted);
    font-size: 0.84rem;
    line-height: 1.5;
  }
  h3 {
    margin: 0 0 0.35rem;
    font:
      500 1.18rem/1.25 Georgia,
      serif;
    color: var(--paper);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    color: var(--text-primary);
    font-size: 0.87rem;
  }
  .person {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-height: 52px;
    padding: 0;
    color: inherit;
    font: inherit;
    cursor: pointer;
    background: none;
    border: 0;
    text-align: start;
  }
  .person:hover {
    color: var(--accent-gold-bright);
  }
  .portrait {
    flex: none;
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    overflow: hidden;
    border-radius: 50%;
    background: #203943;
    color: #d5e0dc;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .certainty {
    color: var(--text-muted);
    font-size: 0.74rem;
  }
  .uncertain .certainty {
    color: #ebc77e;
  }
  .walk {
    display: flex;
    align-items: center;
    min-height: 44px;
    color: var(--accent-gold-bright);
    text-decoration: none;
    font-size: 0.91rem;
  }
  .walk:hover {
    text-decoration: underline;
  }
  .source {
    margin: 1rem 0 0;
    font-size: 0.74rem;
  }
  @container (max-width:760px) {
    .location-panel {
      right: 0;
    }
    .record {
      padding-inline: 0;
    }
    h2 {
      font-size: 1.45rem;
    }
    .close {
      top: 0.85rem;
    }
  }
</style>
