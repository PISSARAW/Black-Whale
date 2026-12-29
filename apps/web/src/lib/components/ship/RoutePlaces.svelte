<script lang="ts">
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { page } from '$app/state'
  import { link, locale } from '$lib/i18n'
  import { regionForLocation } from '$lib/map/mapAssetRegistry'
  import { mapState } from '$lib/state/mapState.svelte'
  import { nearbyPlaces } from '$lib/shipRouting'
  import type { RouteAtlas, RoutePlace } from '$lib/shipRoutes'
  import { deckName, shortPlace } from '../map/guidance'
  import { shipSession, type Journey } from './shipSession.svelte'
  import ShipIcon from './ShipIcon.svelte'
  let { atlas, journey }: { atlas: RouteAtlas; journey: Journey } = $props()
  const session = shipSession()
  let fr = $derived($locale === 'fr')
  let current = $derived(journey.path[journey.step])
  let nearby = $derived(nearbyPlaces(atlas, String(atlas.places.indexOf(current))))
  let show = $state(false)
  let walk = $derived.by(() => {
    const params = new SvelteURLSearchParams(session.routeQuery)
    params.set('space', current.space!)
    if (page.data.selectedEventId) params.set('eventId', page.data.selectedEventId)
    if (page.data.selectedMoment) params.set('moment', page.data.selectedMoment)
    return $link('/tour') + '?' + params
  })
  function inspect(place: RoutePlace) {
    mapState.selectTier(place.deck)
    mapState.selectLocation(regionForLocation(place.location))
  }
</script>

<div class="links">
  <a data-hatsu-pass href={walk}
    ><ShipIcon name="object" />{fr ? 'Continuer en 3D' : 'Continue in 3D'}</a
  >
  {#if nearby.length || !current.transit}
    <button aria-expanded={show} onclick={() => (show = !show)}
      ><ShipIcon name="place" />{fr ? 'À proximité' : 'Nearby'}</button
    >
  {/if}
</div>
{#if show}
  <div class="nearby">
    {#if !current.transit}
      <button onclick={() => inspect(current)}
        >{shortPlace(current, fr)}<small>{fr ? 'Étape actuelle' : 'Current step'}</small></button
      >
    {/if}
    {#each nearby as item (item.place.location)}
      <button onclick={() => inspect(item.place)}>
        {shortPlace(item.place, fr)}
        <small
          >{deckName(item.place.deck, fr)} · {item.passages} passage{item.passages > 1
            ? 's'
            : ''}{#if item.inferred}
            · {fr ? 'Tracé reconstitué' : 'Reconstructed'}{/if}</small
        >
      </button>
    {/each}
  </div>
{/if}

<style>
  .links {
    display: flex;
    justify-content: space-between;
    gap: 0.45rem;
    flex-wrap: wrap;
  }
  button,
  a {
    min-height: 44px;
    background: none;
    border: 0;
    color: var(--accent-gold-bright);
    display: flex;
    align-items: center;
    gap: 0.35rem;
    text-decoration: none;
    padding: 0;
    cursor: pointer;
    font-size: 0.81rem;
  }
  button:hover,
  a:hover {
    text-decoration: underline;
  }
  .nearby button {
    display: grid;
    text-align: left;
    width: 100%;
    padding: 0.4rem 0;
    color: var(--text-primary);
    border-top: 1px solid var(--line);
    gap: 0.15rem;
  }
  small {
    font-size: 0.76rem;
    color: var(--text-secondary);
  }
</style>
