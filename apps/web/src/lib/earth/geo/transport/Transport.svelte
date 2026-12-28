<script lang="ts">
  import { onDestroy } from 'svelte'
  import type { Atlas } from '../../types'
  import type { Viewer } from '../../viewer'
  import { transport } from './network'
  import { findRoute } from './route'
  import { allowed, modes, type Options } from './cost'
  import type { Mode } from './graph'

  export let atlas: Atlas
  export let viewer: Viewer
  const tr = (en: string, fr: string) => atlas.fr ? fr : en
  const graph = transport(atlas)
  const stops = [...graph.nodes.values()].sort((a,b) =>
    Number(b.city) - Number(a.city) || a.label.localeCompare(b.label, atlas.fr ? 'fr' : 'en'))
  const format = new Intl.NumberFormat(atlas.fr ? 'fr' : 'en', { maximumFractionDigits: 1 })
  const name = (id: number) => graph.nodes.get(id)!.label
  const labels = {road:tr('Road','Route'),rail:tr('Rail','Train'),ferry:tr('Ferry','Ferry'),air:tr('Airship','Dirigeable')}
  let open = false
  let start = graph.nodes.has(47) ? 47 : stops[0]?.id
  let end = stops.find(s => s.id !== start)?.id
  let enabled: Mode[] = modes.slice()
  let priority: Options['priority'] = 'time'
  let island = false
  let showAll = false
  $: options = { modes: enabled, priority, island }
  $: result = open && start != null && end != null && start !== end
    ? findRoute(graph, start, end, options) : undefined
  $: overlay = { active: result?.stages ?? [], background: showAll ? graph.edges.filter(e=>allowed(e,options)) : [] }
  $: viewer.transport(open ? overlay : undefined)
  onDestroy(() => viewer.transport())
</script>

{#if stops.length > 1}
  <details bind:open>
    <summary>{tr('Transport network','Réseau de transport')}</summary>
    {#if open}
      <p>{tr('Simulated services and timetables. Some locations are speculative.', 'Liaisons et durées simulées. Certains lieux ont une position hypothétique.')}</p>
      <label>{tr('From','Départ')}
        <select bind:value={start}>{#each stops as stop}<option value={stop.id}>{stop.label}</option>{/each}</select>
      </label>
      <button on:click={() => { const swap = start; start = end; end = swap }}>{tr('Reverse','Inverser')}</button>
      <label>{tr('To','Arrivée')}
        <select bind:value={end}>{#each stops as stop}<option value={stop.id}>{stop.label}</option>{/each}</select>
      </label>
      <div aria-live="polite">
        {#if result}
          <strong>{format.format(result.km)} km · {format.format(result.hours)} h</strong>
          <ol>{#each result.stages as stage}
            <li>{labels[stage.mode]} · {name(stage.from)} → {name(stage.to)}</li>
          {/each}</ol>
        {:else if start === end}<p>{tr('Choose two different stops.', 'Choisis deux arrêts différents.')}</p>
        {:else}<p>{tr('No connection in this edition with these modes.', 'Aucune liaison dans cette édition avec ces modes.')}</p>{/if}
      </div>
      <button disabled={!result && !showAll} on:click={() => viewer.transport(overlay, true)}>{tr('Frame on map','Cadrer sur la carte')}</button>
    {/if}
  </details>
{/if}

<style>
  details { margin: .65rem 0; font-size: .85rem; line-height: 1.5; overflow-wrap: anywhere; }
  summary, select, button { cursor: pointer; }
  label, select { display: block; margin: .4rem 0; }
  select { width: 100%; color: inherit; background: #102837; padding: .45rem; border-radius: .4rem; }
  ol { padding-inline-start: 1.3rem; max-height: 28vh; overflow: auto; }
</style>
