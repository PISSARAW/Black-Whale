<script lang="ts">
  import { goto } from '$app/navigation'
  import { openPlace } from './shipSearch'
  import { locale, t } from '$lib/i18n'
  import { displayName } from '$lib/utils/displayNames'
  import { resolveTierSlug } from '$lib/components/map/markerProjection'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import type { PageData } from './$types'
  let {
    trail,
    locations,
  }: { trail: NonNullable<PageData['trail']>; locations: PageData['locations'] } = $props()
  let fr = $derived($locale === 'fr')
  let expanded = $state(false)
  let places = $derived(new Map(locations.map((location) => [location.id, location])))
  let name = $derived(displayName(trail.name, $locale))
  let stops = $derived(
    trail.stops.flatMap((stop, index) => {
      const place = places.get(stop.location ?? '')
      const tier = resolveTierSlug(place, places)
      return place && tier ? [{ ...stop, index, place, tier }] : []
    }),
  )
  function close() {
    const url = new URL(window.location.href)
    url.searchParams.delete('trail')
    void goto(url, { noScroll: true, keepFocus: true })
  }
</script>

<div class="trail-log">
  <div class="summary">
    <button class="toggle" aria-expanded={expanded} onclick={() => (expanded = !expanded)}>
      <ShipIcon name="route" /><span>{name}</span> · {stops.length}
      {expanded ? '−' : '+'}
    </button>
    <button aria-label={fr ? 'Fermer le tracé' : 'Close trail'} onclick={close}
      ><ShipIcon name="close" /></button
    >
  </div>
  {#if expanded}
    <div class="stops">
      <p>
        {fr
          ? 'Positions du corps relevées jusqu’à cette scène. Les pointillés relient les observations. Le chemin exact est inconnu.'
          : 'Body positions recorded up to this scene. Dotted lines connect sightings. The exact path is unknown.'}
      </p>
      {#each stops as stop (stop.event)}
        <button
          onclick={() => {
            openPlace(stop.tier, stop.place.slug)
            expanded = false
          }}
        >
          {stop.index + 1} · {stop.place.name}
          <small
            >Ch. {stop.chapter} · {($t.mapUi.certainty as Record<string, string>)[stop.certainty] ??
              stop.certainty}</small
          >
        </button>
      {:else}
        <p>{fr ? 'Aucune position cartographiée.' : 'No mapped positions.'}</p>
      {/each}
    </div>
  {/if}
</div>

<style>
  .trail-log {
    position: absolute;
    z-index: 32;
    bottom: 0.8rem;
    left: 1rem;
    display: flex;
    flex-direction: column-reverse;
    max-width: min(21rem, calc(100% - 14rem));
    border-radius: 1.35rem;
    overflow: hidden;
    background: var(--surface-panel);
    border: 1px solid var(--line-strong);
    box-shadow: 0 6px 24px #0005;
  }
  .summary,
  .toggle {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--accent-gold-bright);
  }
  .toggle {
    min-width: 0;
    flex: 1;
    padding-left: 1rem;
    white-space: nowrap;
  }
  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  button {
    min-width: 42px;
    min-height: 44px;
    background: none;
    border: none;
    color: var(--text-primary);
    cursor: pointer;
    font-size: 0.8rem;
    text-align: start;
  }
  button:hover {
    background: var(--surface-raised);
  }
  .stops {
    width: 100%;
    box-sizing: border-box;
    overflow: auto;
    max-height: 34dvh;
    padding: 0.8rem 1rem;
  }
  .stops button {
    width: 100%;
    border-bottom: 1px solid var(--line);
    padding: 0.5rem 0.3rem;
  }
  p,
  small {
    display: block;
    color: var(--text-muted);
    line-height: 1.45;
    font-size: 0.75rem;
  }
  .summary button:last-child {
    display: grid;
    place-items: center;
  }
  @container (max-width:760px) {
    .trail-log {
      bottom: 3.75rem;
      left: 0.65rem;
      max-width: calc(100% - 1.3rem);
    }
  }
</style>
