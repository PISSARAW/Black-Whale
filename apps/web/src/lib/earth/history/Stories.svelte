<script lang="ts">
  import type { stories } from './stories'
  import type { Viewer } from '../viewer'
  import type { Atlas } from '../types'
  import Evidence from '../Evidence.svelte'
  export let paths: ReturnType<typeof stories>
  export let viewer: Viewer | undefined
  export let atlas: Atlas
  const fr = atlas.fr
  let actor = 0,
    step = 0
  $: route = paths[actor]!
  $: stop = route.stops[step]!
  $: pin = atlas.pins.find((p) => p.id === stop.id)
  $: if (pin && viewer) viewer.choose(pin)
</script>

<label
  >{fr ? 'Personnage' : 'Character'}
  <select bind:value={actor} on:change={() => (step = 0)}>
    {#each paths as path, i (path.name)}<option value={i}>{path.name}</option>{/each}
  </select></label
>
<h2 aria-live="polite">{step + 1} / {route.stops.length} · {stop.label}</h2>
<select aria-label={fr ? 'Étape du récit' : 'Story stop'} bind:value={step}>
  {#each route.stops as node, i (node.id)}<option value={i}>{node.label} · Ch. {node.ch}</option
    >{/each}
</select>
<div class="modes">
  <button disabled={!step} on:click={() => step--}>← {fr ? 'Précédent' : 'Previous'}</button>
  <button disabled={step === route.stops.length - 1} on:click={() => step++}
    >{fr ? 'Suivant' : 'Next'} →</button
  >
</div>
<p>
  {fr
    ? 'Sélection de lieux dans l’ordre du récit. Les déplacements du globe sont simulés.'
    : 'Selected story locations. Camera movements are simulated.'}
</p>
<Evidence id={stop.id} label={stop.label} chapter={stop.ch} />

<style>
  select {
    display: block;
    width: 100%;
    margin: 8px 0;
  }
</style>
