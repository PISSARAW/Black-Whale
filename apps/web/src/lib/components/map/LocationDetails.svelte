<script lang="ts">
  import { positionCopy } from './projection/worldFilter'
  import type { MapPresence as ProjectedPosition } from './markerProjection'
  import WalkPoint from './WalkPoint.svelte'
  import RoomPreview from './RoomPreview.svelte'
  import type { RoutePlace } from '$lib/shipRoutes'
  import LocationActions from './LocationActions.svelte'
  import SheetHandle from '../ship/SheetHandle.svelte'
  import { page } from '$app/stores'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { mapState } from '$lib/state/mapState.svelte'
  import { displayName } from '$lib/utils/displayNames'
  import { link, locale, t } from '$lib/i18n'
  import { roomPhoto } from '$lib/photos'
  import { resolveRegionLocationSlug } from '$lib/map/mapAssetRegistry'

  let {
    positions = null,
    saved,
    onsave,
    onperson,
    onroute,
  }: {
    positions?: ProjectedPosition[] | null
    saved: boolean
    onsave: () => void
    onperson: (id: string) => void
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
  interface MapPresence {
    entityId: string
    locationId: string | null
    certainty: string
  }
  interface MapBody {
    id: string
    originalCharacterId: string | null
  }
  interface MapCharacter {
    id: string
    canonicalName: string
  }

  let locations = $derived(
    ($page.data.locations || $page.data.worldState?.locations || []) as MapLocation[],
  )
  let presences = $derived((positions ?? $page.data.worldState?.presences ?? []) as MapPresence[])
  let bodies = $derived(($page.data.worldState?.bodies || []) as MapBody[])
  let characters = $derived(($page.data.worldState?.characters || []) as MapCharacter[])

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

      const body = bodies.find((candidate) => candidate.id === presence.entityId)
      const character = body
        ? characters.find((candidate) => candidate.id === body.originalCharacterId)
        : null

      return character
        ? [
            {
              id: character.id,
              name: displayName(character.canonicalName, $locale),
              certainty: presence.certainty,
            },
          ]
        : []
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
    return `${$link('/tour')}?${params}`
  })

  function closePanel() {
    mapState.selectLocation(null)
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

    <SheetHandle bind:raised />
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
          {#each locationDetails.presentCharacters as character (character.id)}
            <li class:uncertain={character.certainty !== 'CONFIRMED'}>
              <button class="person" onclick={() => onperson(character.id)}>
                <span class="dot"></span>
                {character.name}
              </button>
              <span class="certainty">
                {character.certainty === 'POSSIBLE'
                  ? positionCopy[$locale].labels.POSSIBLE
                  : ($t.mapUi.certainty as Record<string, string>)[character.certainty] ||
                    $t.mapUi.certainty.UNKNOWN}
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
  </aside>
{/if}

<style>
  .location-panel {
    box-sizing: border-box;
    position: absolute;
    z-index: 40;
    top: 0;
    right: 0;
    display: flex;
    width: 22rem;
    max-width: 100%;
    height: 100%;
    flex-direction: column;
    overflow-y: auto;
    border-left: 1px solid var(--accent-gold);
    padding: 1.25rem 1.25rem 5rem;
    background: var(--surface-panel);
    color: var(--text-primary);
    box-shadow: -1rem 0 2.5rem rgba(0, 0, 0, 0.45);
    overscroll-behavior: contain;
  }
  .close {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    display: grid;
    width: 44px;
    height: 44px;
    place-items: center;
    border: 0;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
  }
  .close:hover {
    color: var(--text-primary);
  }
  h2 {
    margin: 0 0 0.25rem;
    padding-right: 2rem;
    color: var(--accent-gold-bright);
    font-size: 1.15rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .context,
  .empty {
    margin: 0 0 1rem;
    color: var(--text-muted);
    font-size: 0.78rem;
  }
  h3 {
    margin: 0 0 0.5rem;
    border-bottom: 1px solid var(--line);
    padding-bottom: 0.35rem;
    color: var(--text-secondary);
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  ul {
    display: grid;
    gap: 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    padding: 0.5rem 0;
    border-bottom: 1px solid var(--line);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    color: var(--text-secondary);
    font-size: 0.75rem;
  }
  .person {
    padding: 0;
    color: inherit;
    font: inherit;
    cursor: pointer;
    background: none;
    border: 0;
    min-height: 32px;
    text-align: start;
    display: flex;
    align-items: center;
  }
  .person:hover {
    color: var(--accent-gold-bright);
    text-decoration: underline;
  }
  .dot {
    width: 0.45rem;
    height: 0.45rem;
    margin-right: 0.5rem;
    border-radius: 50%;
    background: var(--state-known);
  }
  .uncertain .dot {
    background: transparent;
    border: 1px dashed currentColor;
  }
  .certainty {
    color: var(--text-muted);
    font: 0.63rem var(--font-mono);
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
  .walk {
    display: block;
    margin: 0 0 1rem;
    border: 1px solid var(--line-strong);
    border-radius: 0.35rem;
    padding: 0.55rem;
    color: var(--accent-gold-bright);
    text-align: center;
    text-decoration: none;
    font: 0.62rem var(--font-mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .walk:hover {
    background: rgba(200, 169, 86, 0.1);
  }
  .source {
    margin: auto 0 0;
    padding-top: 2rem;
    color: var(--text-muted);
    font-size: 0.62rem;
  }
  @media (max-width: 600px) {
    .location-panel {
      top: auto;
      bottom: 0;
      width: 100%;
      height: 46%;
      padding: 1rem;
      border-top: 1px solid var(--accent-gold);
      border-left: 0;
    }
    .location-panel h2 {
      font-size: 1rem;
    }
  }
</style>
