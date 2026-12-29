<script lang="ts">
  import { returnToTimeline } from '../../reading/timelineLinks'
  import Evidence from '../Evidence.svelte'
  import { onMount } from 'svelte'
  import { localizePath } from '../../i18n/config'
  import type { Atlas } from '../types'
  import type { Viewer } from '../viewer'
  import type { Log } from './log.server'
  import { duration, limit } from './waters'
  import { advance, instant, windowLabel, selected } from './story'
  import { corridors } from './corridors'
  import { sail } from './sail'
  export let atlas: Atlas
  export let log: Log
  export let viewer: Viewer
  const routes = corridors(atlas)
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  const link = (to: string, id: string) =>
    localizePath('/' + to, atlas.fr ? 'fr' : 'en') + '?eventId=' + encodeURIComponent(id)
  let index = log.length - 1,
    channel = 0
  let hours = log[index]!.from,
    manual = false,
    follow = false,
    playing = false,
    rough = false,
    time = 0
  let ready = false
  let context = ''
  $: event = log[index]!
  $: route = routes[channel]!
  $: if (ready) viewer.show({ route, hours, time, rough, end: manual ? undefined : event.to })
  $: if (ready && follow) viewer.track(sail(route, hours).at, 18)
  function pick(n: number) {
    playing = false
    manual = false
    index = n
    hours = log[n]!.from
  }
  function seek(h: number) {
    playing = false
    manual = true
    hours = h
  }
  function play() {
    if (hours === duration) seek(0)
    playing = !playing
  }
  function reset() {
    follow = false
    viewer.flyTo([0.586, 0.424], 3.7)
  }
  function tick(seconds: number, calm: boolean) {
    if (document.hidden) return
    if (!calm) time += seconds
    if (!playing) return
    manual = true
    hours = advance(hours, seconds)
    if (hours === duration) playing = false
  }
  onMount(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    const params = new URLSearchParams(location.search)
    context = params.get('timeline') ?? ''
    index = selected(log, params.get('eventId'))
    pick(index)
    reset()
    ready = true
    let last = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      tick(Math.min(0.5, (now - last) / 1000), calm.matches)
      last = now
    }, 100)
    return () => {
      clearInterval(timer)
    }
  })
</script>

<Evidence id="he-115" label="Black Whale 1" chapter={event.chapter} route />
<div class="line">
  <select
    aria-label={tr('Scene', 'Scène')}
    value={index}
    on:change={(e) => pick(+e.currentTarget.value)}
  >
    {#each log as row, i (row.id)}<option value={i}
        >Ch. {row.chapter} · {tr('scene', 'scène')}
        {row.sequence} · {instant(row.from, atlas.fr)}</option
      >{/each}
  </select>
  <button on:click={() => (channel = 1 - channel)}
    >{tr('Corridor', 'Trajet')} {channel ? 'B' : 'A'}</button
  >
  <button aria-pressed={follow} on:click={() => (follow ? reset() : (follow = true))}
    >{follow ? tr('Full route', 'Trajet entier') : tr('Follow ship', 'Suivre le bateau')}</button
  >
  <button aria-pressed={rough} on:click={() => (rough = !rough)}
    >{rough ? tr('Rough sea', 'Mer agitée') : tr('Calm sea', 'Mer calme')}</button
  >
</div>
<div class="line">
  <button on:click={() => seek(0)}>{tr('Port', 'Port')}</button>
  <button on:click={play}>{playing ? 'Ⅱ Pause' : tr('▶ Simulate', '▶ Simuler')}</button>
  <input
    aria-label={tr('Simulated hours', 'Heures simulées')}
    type="range"
    min="0"
    max={duration}
    step="any"
    value={hours}
    on:input={(e) => seek(+e.currentTarget.value)}
  />
  <button on:click={() => seek(limit)}>21 {tr('days', 'jours')}</button>
  <button on:click={() => seek(duration)}>56 {tr('days', 'jours')}</button>
</div>
<div class="line">
  {#if manual}
    <strong>{tr('Simulation', 'Simulation')} · {instant(hours, atlas.fr)}</strong>
    <button on:click={() => pick(index)}>{tr('Return to scene', 'Revenir à la scène')}</button>
  {:else}
    <strong>{windowLabel(event, atlas.fr)}</strong>
    <span
      >{event.community ? tr('Community', 'Communauté') : tr('Archive', 'Archives')} · {event.basis ===
      'bracketed'
        ? tr('interval', 'intervalle')
        : event.basis === 'stated'
          ? tr('stated', 'indiqué')
          : tr('derived', 'déduit')}</span
    >
    {#if context}
      <a
        href={localizePath(
          returnToTimeline(new URLSearchParams({ timeline: context }), event.id),
          atlas.fr ? 'fr' : 'en',
        )}>{tr('Timeline', 'Chronologie')} ↗</a
      >
    {/if}
    <a href={link('ship', event.id) + (context ? '&timeline=' + encodeURIComponent(context) : '')}
      >{tr('Ship', 'Plan du bateau')} ↗</a
    >
    <a href={link('tour', event.id)}>Tour ↗</a>
  {/if}
</div>
<p>
  {tr(
    'Estimated position from Kakin to the civilian New Continent. The ship marks the earliest possible time. Dashes start after the planned refuelling.',
    'Position estimée de Kakin au Nouveau Continent civil. Le bateau marque le début de la plage horaire. Les pointillés commencent après le ravitaillement prévu.',
  )}
</p>

<style>
  .line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: 6px 0;
  }
  input {
    flex: 1;
    min-width: 100px;
    accent-color: #e2c979;
  }
  select,
  button,
  a {
    max-width: 100%;
    font: inherit;
    color: #f5e6ba;
    background: #11252d;
    border: 1px solid #39515c;
    border-radius: 8px;
    padding: 8px;
    cursor: pointer;
    color-scheme: dark;
  }
  a {
    color: #8ed8cc;
  }
  button[aria-pressed='true'] {
    border-color: #e2c979;
  }
  p,
  span {
    margin: 0;
    color: #b1bfbe;
    font-size: 13px;
  }
</style>
