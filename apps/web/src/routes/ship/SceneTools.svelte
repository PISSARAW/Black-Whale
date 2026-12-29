<script lang="ts">
  import { goto } from '$app/navigation'
  import { page } from '$app/state'
  import { locale, t } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import { shipSession } from '$lib/components/ship/shipSession.svelte'
  import { displayName, eventTitle } from '$lib/utils/displayNames'
  import type { FactionFilterId } from '$lib/roster'
  import type { PageData } from './$types'
  import { colors, factionZones, nenZones, type Zone } from './sceneLayers'
  import { anchorFor } from '$lib/components/map/markerProjection'
  import { extent } from '$lib/components/map/journey'

  let { data, show, close }: { data: PageData; show: boolean; close: () => void } = $props()
  const session = shipSession()
  let fr = $derived($locale === 'fr')
  let faction = $derived(session.faction)
  let choices = Object.keys(colors) as FactionFilterId[]
  let zones = $derived(
    session.layer === 'factions'
      ? factionZones(data, faction)
      : session.layer === 'nen'
        ? nenZones(data)
        : [],
  )
  let locations = $derived(new Map(data.locations.map((p) => [p.id, p.name])))
  let comparison = $derived(data.comparison)
  let current = $derived(data.events[data.selectedEventIndex])
  let label = $derived(session.layer === 'factions' ? $t.ship.factions[faction] : 'Nen')
  $effect(() => {
    if (!show) session.areas = zones
  })
  let effectIds = $derived(new Set<string>(data.nenEvents))
  let examples = $derived(
    data.events.filter((e) => e.sourceId && effectIds.has(e.sourceId) && e.id !== current?.id),
  )
  function openEffect(id: string) {
    const url = new URL(page.url)
    url.searchParams.set('eventId', id)
    for (const key of [
      'moment',
      'sequence',
      'location',
      'space',
      'at',
      'heading',
      'trail',
      'compare',
    ])
      url.searchParams.delete(key)
    session.focus = null
    void goto(url, { noScroll: true }).then(() => {
      if (zones[0]) focus(zones[0])
    })
  }
  function compare(id: string) {
    const url = new URL(page.url)
    if (id) {
      url.searchParams.set('compare', id)
      url.searchParams.delete('moment')
      url.searchParams.delete('markers')
      if (url.searchParams.get('positions') === '0') url.searchParams.delete('positions')
    } else url.searchParams.delete('compare')
    void goto(url, { noScroll: true, keepFocus: true })
  }
  function focus(zone: Zone) {
    mapState.selectTier(zone.deck)
    const point = anchorFor(zone.deck, zone.slug)
    if (point) session.focus = { deck: zone.deck, box: extent([point]) }
    close()
  }
  function setLayer(layer: typeof session.layer) {
    session.layer = session.layer === layer ? 'off' : layer
    session.focus = null
    if (session.layer !== 'off' && mapState.selectedLocationId) mapState.selectLocation(null)
    if (session.layer === 'off') return
    const first = zones[0]
    if (first && !zones.some((zone) => zone.deck === mapState.selectedTier))
      mapState.selectTier(first.deck)
  }
</script>

{#if show}
  <section class="scene-tools">
    <h3>{fr ? 'Calques du récit' : 'Story layers'}</h3>
    <div class="switches">
      <button aria-pressed={session.layer === 'factions'} onclick={() => setLayer('factions')}
        >{fr ? 'Présence des factions' : 'Faction presence'}</button
      >
      <button aria-pressed={session.layer === 'nen'} onclick={() => setLayer('nen')}
        >{fr ? 'Zones de Nen' : 'Nen effects'}</button
      >
    </div>
    {#if session.layer === 'factions'}
      <select
        aria-label={fr ? 'Faction sur la carte' : 'Faction on map'}
        bind:value={session.faction}
      >
        {#each choices as id (id)}<option value={id}>{$t.ship.factions[id]}</option>{/each}
      </select>
      <p>
        {fr
          ? 'Les chiffres comptent les membres confirmés sur place. Ils ne prouvent aucun contrôle territorial.'
          : 'Counts show confirmed members at each location. Territorial control remains unproven.'}
      </p>
    {:else if session.layer === 'nen'}
      <p>
        {fr
          ? 'Lieux touchés par un effet spatial documenté dans cette scène. La portée reste inconnue.'
          : 'Locations with a documented spatial effect in this scene. Range is unknown.'}
      </p>
    {/if}
    {#if session.layer !== 'off'}
      <div class="rows">
        {#each zones as zone (zone.slug)}
          <button onclick={() => focus(zone)}
            ><b style:color={zone.color}>{zone.subjects.length}</b>
            {zone.name}
            <small>{zone.subjects.map((s) => displayName(s, $locale)).join(' · ')}</small></button
          >
        {:else}
          <p>
            {fr ? 'Aucun lieu attesté pour cette scène.' : 'No documented location in this scene.'}
          </p>
        {/each}
      </div>
      {#if session.layer === 'nen' && examples.length}
        <label
          >{fr ? 'Effet documenté dans une autre scène' : 'Documented effect in another scene'}
          <select
            onchange={(e) => {
              if (e.currentTarget.value) openEffect(e.currentTarget.value)
            }}
          >
            <option value=""
              >{fr ? 'Voir une scène sur la carte' : 'Show a scene on the map'}</option
            >
            {#each examples as ev (ev.id)}<option value={ev.id}
                >Ch. {ev.chapter.number} · {eventTitle(ev.title, $locale)}</option
              >{/each}
          </select>
        </label>
      {/if}
    {/if}
    <label
      >{fr ? 'Comparer deux scènes' : 'Compare two scenes'}
      <select value={comparison?.id ?? ''} onchange={(e) => compare(e.currentTarget.value)}>
        <option value="">{fr ? 'Choisir la scène de référence' : 'Choose reference scene'}</option>
        {#each data.events as ev (ev.id)}
          <option value={ev.id} disabled={ev.id === current?.id}
            >Ch. {ev.chapter.number} · {ev.sequence} — {eventTitle(ev.title, $locale)}</option
          >
        {/each}
      </select>
    </label>
    {#if comparison}
      <p>
        Ch. {comparison.chapter} → {current?.chapter.number} · {comparison.changes.length}
        {fr
          ? comparison.changes.length === 1
            ? 'changement'
            : 'changements'
          : comparison.changes.length === 1
            ? 'change'
            : 'changes'}
      </p>
      <div class="rows changes-list">
        {#each comparison.changes as item (item.entityId)}
          <div>
            <b>{displayName(item.name, $locale)}</b> · {$t.mapUi.delta[item.kind]}
            <small
              >{locations.get(item.fromLocationId ?? '') ?? '—'} → {locations.get(
                item.toLocationId ?? '',
              ) ?? '—'}</small
            >
          </div>
        {/each}
      </div>
    {/if}
  </section>
{:else if !data.trail && !mapState.selectedLocationId && !mapState.explainPanelOpen && !session.route && !session.pick}
  <div class="layer-keys">
    {#if session.layer !== 'off'}
      <button onclick={() => setLayer('off')}
        >{label} · {zones.length}
        {fr ? (zones.length === 1 ? 'lieu' : 'lieux') : zones.length === 1 ? 'place' : 'places'} ×</button
      >
    {/if}
    {#if comparison}
      <button onclick={() => compare('')}
        >Ch. {comparison.chapter} → {current?.chapter.number} · {comparison.changes.length} Δ ×</button
      >
    {/if}
  </div>
{/if}

<style>
  .scene-tools {
    margin-bottom: 1rem;
    border-bottom: 1px solid var(--line);
    padding-bottom: 1rem;
    font-size: 0.86rem;
  }
  h3,
  label {
    display: block;
    margin: 0 0 0.4rem;
    color: var(--text-primary);
    font: 500 0.9rem var(--font-sans);
  }
  label {
    margin-top: 1rem;
  }
  .switches,
  .layer-keys {
    display: flex;
    gap: 0.45rem;
  }
  button,
  select {
    background: var(--surface-raised);
    color: var(--text-secondary);
    border: 1px solid var(--line);
    min-height: 42px;
    border-radius: 0.45rem;
    cursor: pointer;
    font-size: 0.82rem;
    padding: 0.45rem;
  }
  .switches button {
    flex: 1;
  }
  button:hover,
  button[aria-pressed='true'],
  b {
    color: var(--accent-gold-bright);
  }
  button[aria-pressed='true'] {
    border-color: var(--accent-gold);
  }
  select {
    width: 100%;
    margin-top: 0.55rem;
  }
  p,
  small {
    display: block;
    line-height: 1.55;
    font-size: 0.78rem;
    color: var(--text-muted);
  }
  p {
    margin: 0.5rem 0;
  }
  .rows {
    max-height: 23dvh;
    overflow: auto;
  }
  .rows button,
  .rows div {
    display: block;
    width: 100%;
    text-align: left;
    border: none;
    border-top: 1px solid var(--line);
    padding: 0.6rem;
    background: none;
  }
  .rows button:hover {
    background: var(--surface-raised);
  }
  .layer-keys {
    position: absolute;
    z-index: 31;
    left: 5rem;
    bottom: 3.3rem;
    flex-wrap: wrap;
  }
  .layer-keys button {
    background: var(--surface-panel);
  }
  @media (max-width: 760px) {
    .layer-keys {
      bottom: 3.65rem;
      left: 0.55rem;
    }
  }
</style>
