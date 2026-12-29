<script lang="ts">
  import { shipSession } from '$lib/components/ship/shipSession.svelte'
  import { mapState } from '$lib/state/mapState.svelte'
  import { anchorFor } from '$lib/components/map/markerProjection'
  import { extent } from '$lib/components/map/journey'
  import { onDestroy } from 'svelte'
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
  const session = shipSession()
  let running = $state(false)
  let cursor = $state(-1)
  let current = $derived(stops[cursor])
  let encounters = $state(false)
  function show(index: number) {
    const stop = stops[index]
    if (!stop) return
    cursor = index
    expanded = false
    session.replay = stop.index
    mapState.showEntities = true
    mapState.selectTier(stop.tier)
    const point = anchorFor(stop.tier, stop.place.slug)
    if (point) session.focus = { deck: stop.tier, box: extent([point]) }
  }
  function toggle() {
    if (running) {
      running = false
      return
    }
    if (cursor < 0 || cursor === stops.length - 1) show(0)
    running = true
  }
  function clearReplay() {
    running = false
    cursor = -1
    session.replay = null
    session.focus = null
  }
  onDestroy(clearReplay)
  $effect(() => {
    if (!running) return
    if (cursor >= stops.length - 1) {
      running = false
      return
    }
    const timer = setTimeout(() => show(cursor + 1), 2300)
    return () => clearTimeout(timer)
  })
  function goToScene(id: string) {
    const url = new URL(window.location.href)
    url.searchParams.set('eventId', id)
    url.searchParams.delete('sequence')
    url.searchParams.delete('moment')
    url.searchParams.delete('trail')
    void goto(url, { noScroll: true })
  }
  function close() {
    const url = new URL(window.location.href)
    url.searchParams.delete('trail')
    void goto(url, { noScroll: true, keepFocus: true })
  }
</script>

<div class="trail-log">
  <div class="summary">
    {#if stops.length > 1}
      <button
        class="replay"
        aria-label={running
          ? fr
            ? 'Mettre le tracé en pause'
            : 'Pause trail'
          : fr
            ? 'Rejouer les déplacements'
            : 'Replay movements'}
        onclick={toggle}>{running ? 'Ⅱ' : '▶'}</button
      >
    {/if}
    <button
      class="toggle"
      aria-expanded={expanded}
      onclick={() => {
        running = false
        expanded = !expanded
      }}
    >
      <ShipIcon name="route" /><span>{name}</span> · {stops.length}
      {expanded ? '−' : '+'}
    </button>
    <button aria-label={fr ? 'Fermer le tracé' : 'Close trail'} onclick={close}
      ><ShipIcon name="close" /></button
    >
  </div>
  {#if current && !expanded}
    <div class="playing">
      <button
        aria-label={fr ? 'Relevé précédent' : 'Previous sighting'}
        disabled={cursor === 0}
        onclick={() => {
          running = false
          show(cursor - 1)
        }}>←</button
      >
      <button onclick={() => goToScene(current.event)}
        >Ch. {current.chapter} · {current.place.name} ↗</button
      >
      <button
        aria-label={fr ? 'Relevé suivant' : 'Next sighting'}
        disabled={cursor === stops.length - 1}
        onclick={() => {
          running = false
          show(cursor + 1)
        }}>→</button
      >
      <button aria-label={fr ? 'Afficher tout le tracé' : 'Show whole trail'} onclick={clearReplay}
        >↺</button
      >
    </div>
  {/if}
  {#if expanded}
    <div class="stops">
      <button class="crossings" aria-pressed={encounters} onclick={() => (encounters = !encounters)}
        >{encounters
          ? fr
            ? 'Revenir aux positions'
            : 'Back to sightings'
          : (fr ? 'Croisements possibles' : 'Possible encounters') +
            ' · ' +
            trail.crossings.length}</button
      >
      {#if encounters}
        <p>
          {fr
            ? 'Deux présences dans le même lieu ne prouvent pas une rencontre. Les intervalles entre relevés restent incertains.'
            : 'Sharing a place does not prove a meeting. Intervals between sightings remain uncertain.'}
        </p>
        {#each trail.crossings as pair, i (i)}
          <button onclick={() => goToScene(pair.event)}
            >{displayName(pair.name, $locale)} ↗
            <small
              >{places.get(pair.location)?.name} · Ch. {pair.chapter} · {pair.joint
                ? fr
                  ? 'Même scène attestée'
                  : 'Same scene confirmed'
                : fr
                  ? 'Chevauchement possible'
                  : 'Possible overlap'}</small
            >
          </button>
        {:else}
          <p>{fr ? 'Aucun croisement identifiable.' : 'No known overlaps.'}</p>
        {/each}
      {:else}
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
              >Ch. {stop.chapter} · {($t.mapUi.certainty as Record<string, string>)[
                stop.certainty
              ] ?? stop.certainty}</small
            >
          </button>
        {:else}
          <p>{fr ? 'Aucune position cartographiée.' : 'No mapped positions.'}</p>
        {/each}
      {/if}
    </div>
  {/if}
</div>

<style>
  .trail-log {
    position: absolute;
    z-index: 32;
    bottom: 0.8rem;
    left: 5rem;
    display: flex;
    flex-direction: column-reverse;
    max-width: min(21rem, calc(100% - 14rem));
    border-radius: 0.75rem;
    overflow: hidden;
    background: var(--surface-panel);
    border: 1px solid var(--line-strong);
    box-shadow: 0 6px 24px #0005;
  }
  .playing {
    display: flex;
    align-items: center;
    padding: 0.3rem;
    gap: 0.25rem;
  }
  .playing button {
    text-align: center;
  }
  .playing button:nth-child(2) {
    flex: 1;
  }
  .replay {
    padding-left: 5rem;
    color: var(--accent-gold-bright);
  }
  .stops .crossings {
    color: var(--accent-gold-bright);
  }
  button:disabled {
    opacity: 0.3;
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
    padding-left: 0.5rem;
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
    max-height: 30dvh;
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
    .stops {
      max-height: min(20dvh, 10.75rem);
      padding-block: 0.35rem;
    }
    .trail-log {
      bottom: 3.75rem;
      left: 0.65rem;
      max-width: calc(100% - 1.3rem);
    }
  }
</style>
