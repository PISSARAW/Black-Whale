<script lang="ts">
  import Parallel from '../sync/Parallel.svelte'
  import Playback from '../sync/Playback.svelte'
  import { sequence } from '../sync/order'
  let timed = false

  import Evidence from '../Evidence.svelte'
  import Trail from './Trail.svelte'
  import type { History } from './snapshot.server'
  import type { Viewer } from '../viewer'
  import type { Atlas } from '../types'
  import type { Entry } from '../urban/powers.server'
  import type { Guide } from '../journey/guide.server'
  import { localizePath } from '../../i18n/config'
  import { returnToTimeline } from '../../reading/timelineLinks'
  import { instant } from '../journey/story'
  export let rows: History
  export let atlas: Atlas
  export let viewer: Viewer | undefined
  export let places: Guide
  export let city: (entry: Entry) => void
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  const path = (s: string) => localizePath('/' + s, atlas.fr ? 'fr' : 'en')
  const modes = {
    walk: tr('Land', 'Terre'),
    air: tr('Air', 'Air'),
    sea: tr('Sea', 'Mer'),
    nen: 'Nen',
  }
  import { onMount } from 'svelte'
  let suffix = ''
  let context = ''
  const timing = {
    stated: tr('Stated time', 'Horaire indiqué'),
    derived: tr('Derived time', 'Horaire déduit'),
    bracketed: tr('Bounded by other scenes', 'Encadré par d’autres scènes'),
  }
  let index = 0
  onMount(() => {
    const q = new URLSearchParams(location.search)
    context = q.get('timeline') ?? ''
    const requested = q.get('chapter')
    if (requested && /^[1-9]\d{0,5}$/.test(requested)) suffix = '&chapter=' + requested
    const scene = q.get('scene') ?? q.get('eventId')
    index = Math.max(
      0,
      rows.findIndex((r) => r.id === scene),
    )
  })
  $: order = sequence(rows, timed)
  $: cursor = order.indexOf(index)
  function switchOrder() {
    timed = !timed
    const next = sequence(rows, timed)
    if (!next.includes(index)) index = next[0] ?? index
  }
  $: row = rows[index]!
  $: entry = atlas.directory?.find((e) => e.id === row.site && e.kind === 'city')
  $: focus = places.find((p) => p.nodes.some((n) => n.id === row.site))?.focus
  $: pin = atlas.pins.find((p) => p.id === row.site || p.id === focus)
  $: eventQuery = '?eventId=' + encodeURIComponent(row.id)
</script>

<article>
  <button aria-pressed={timed} disabled={!sequence(rows, true).length} on:click={switchOrder}
    >{timed
      ? tr('Voyage order · earliest bound', 'Ordre du voyage · borne initiale')
      : tr('Chapter order', 'Ordre des chapitres')}</button
  >
  <Playback {atlas} {viewer} {rows} bind:index {timed} />
  <label
    >{tr('Chapter', 'Chapitre')}
    {row.chapter}
    <input
      type="range"
      min="0"
      max={order.length - 1}
      value={cursor}
      on:input={(e) => (index = order[e.currentTarget.valueAsNumber] ?? index)}
    />
  </label>
  <button
    disabled={cursor <= 0}
    on:click={() => (index = order[cursor - 1] ?? index)}
    aria-label={tr('Previous', 'Précédent')}>←</button
  >
  <select aria-label={tr('World event', 'Événement mondial')} bind:value={index}>
    {#each order as i (rows[i]!.id)}{@const r = rows[i]!}<option value={i}
        >Ch. {r.chapter} · {r.title}</option
      >{/each}
  </select>
  <button
    disabled={cursor === order.length - 1}
    on:click={() => (index = order[cursor + 1] ?? index)}
    aria-label={tr('Next', 'Suivant')}>→</button
  >
  <p>
    <strong>{row.label}</strong> · {row.archive
      ? tr('Archive', 'Archives')
      : tr('Editorial landmark, not an arrival date', 'Repère éditorial, date d’arrivée inconnue')}
    {#if row.hours != null}
      · {instant(row.hours, atlas.fr)}{#if row.until == null}
        +{/if}{#if row.until != null && row.until !== row.hours}
        – {instant(row.until, atlas.fr)}{/if}{/if}
  </p>
  {#if row.basis}
    <p>
      {timing[row.basis]}{#if row.community}
        · {tr('Community source', 'Source communautaire')}{/if}
    </p>
  {/if}
  {#if timed}<p>
      {tr(
        'Ranges are sorted by their earliest possible time. Overlap alone does not establish simultaneity.',
        'Les intervalles sont classés par leur début possible. Un chevauchement ne prouve pas la simultanéité.',
      )}
    </p>{/if}
  <Parallel {rows} bind:index fr={atlas.fr} />
  {#if row.state}<p>{row.state.label} · Ch. {row.state.chapter}</p>{/if}
  {#each row.stays as stay, i (i)}<p>
      {stay.actor} · {stay.continuous ? tr('Stay', 'Séjour') : tr('Sighting', 'Observation')} · {stay.start}–{stay.end}
    </p>{/each}
  <Evidence id={row.site} label={row.label} chapter={row.chapter} route={!!row.legs.length} />
  {#key row.id}<Trail {row} {places} fr={atlas.fr} />{/key}
  {#each row.legs as leg, i (i)}<p>
      {leg.origin} → {leg.destination} · {modes[leg.mode]}
      {leg.via ?? ''} · Ch. {leg.chapter}
    </p>{/each}
  <a href={path('earth') + '?chapter=' + row.chapter}
    >{tr('View atlas at this chapter', 'Voir l’atlas à ce chapitre')} ↗</a
  >
  {#if pin && viewer}<button on:click={() => viewer?.choose(pin!)}
      >{tr('Locate region', 'Cadrer la région')}</button
    >{/if}
  {#if entry}<button on:click={() => city(entry!)}>{tr('Street map', 'Plan urbain')}</button>{/if}
  {#if row.event}<a href={path('earth') + '?scene=' + encodeURIComponent(row.id) + suffix}
      >{tr('Scene link', 'Lien de scène')} ↗</a
    >
    <a
      href={localizePath(
        returnToTimeline(new URLSearchParams({ timeline: context }), row.event),
        atlas.fr ? 'fr' : 'en',
      )}>Timeline ↗</a
    >{/if}
  {#if row.hours != null}<a href={path('earth') + eventQuery + suffix}>Black Whale ↗</a><a
      href={path('ship') + eventQuery}>Ship ↗</a
    ><a href={path('tour') + eventQuery}>Tour ↗</a>{/if}
  {#if row.actor}<a href={path('characters/' + row.actor)}>{row.actor} ↗</a>{/if}
</article>

<style>
  label,
  input {
    display: block;
    width: 100%;
    accent-color: #edcd87;
  }
  article {
    border-left: 2px solid #dcb967;
    padding: 6px 12px;
    color: #c5d2cd;
  }
  p {
    margin: 6px 0;
  }
  a {
    color: #8ed8cc;
    margin-right: 12px;
  }
  select,
  button {
    background: #102129;
    color: #f2e7ca;
    border: 1px solid #38505c;
    padding: 8px;
    max-width: 100%;
    border-radius: 8px;
    cursor: pointer;
    margin: 3px;
    color-scheme: dark;
  }
</style>
