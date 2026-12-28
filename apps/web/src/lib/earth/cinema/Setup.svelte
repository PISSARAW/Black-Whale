<script lang="ts">
  import type { Atlas } from '../types'
  import type { Bundle } from '../journey/bundle.server'
  import type { Options } from './shot'
  import type { Light } from './session'
  import { crossing } from './voyage'
  export let atlas: Atlas
  export let journey: Bundle
  export let settings: Options
  export let ids: string[]
  export let light: Light
  export let speed: number
  const tr = (a: string, b: string) => (atlas.fr ? b : a)
  const pins = atlas.pins
  let start = pins[0]?.id,
    end = pins.at(-1)?.id,
    route = 0
  $: paths = journey.trails ?? []
  $: ids =
    settings.style === 'voyage'
      ? []
      : settings.style === 'tour'
        ? (paths[route]?.stops.map((s) => s.id) ?? [])
        : settings.style === 'flight'
          ? [start!, end!]
          : [start!]
</script>

<label
  >{tr('Camera', 'Caméra')}
  <select bind:value={settings.style}>
    <option value="orbit">{tr('Orbit', 'Orbite')}</option>
    <option value="approach">{tr('Approach', 'Approche')}</option>
    <option value="flight">{tr('Aerial crossing', 'Survol')}</option>
    {#if paths.length}<option value="tour">{tr('Narrative tour', 'Parcours narratif')}</option>{/if}
    {#if crossing(atlas)}<option value="voyage">Black Whale</option>{/if}
  </select></label
>
{#if settings.style === 'tour'}
  <select aria-label={tr('Story', 'Récit')} bind:value={route}
    >{#each paths as path, i (path.key)}<option value={i}>{path.name}</option>{/each}</select
  >
  <label
    >{tr('Hold per stop', 'Pause par étape')}
    <input type="range" min="0" max="2" step=".1" bind:value={settings.hold} />{settings.hold} × {tr(
      'leg duration',
      'durée du trajet',
    )}</label
  >
{:else if settings.style === 'voyage'}
  <p>
    {tr(
      'Illustrative full crossing, including the planned leg.',
      'Traversée simulée, y compris le trajet prévu.',
    )}
  </p>
  <label
    ><input type="checkbox" bind:checked={settings.rough} />{tr('Rough sea', 'Mer agitée')}</label
  >
{:else}
  <select aria-label={tr('Start', 'Départ')} bind:value={start}
    >{#each pins as pin (pin.id)}<option value={pin.id}>{pin.label}</option>{/each}</select
  >
  {#if settings.style === 'flight'}<select aria-label={tr('End', 'Arrivée')} bind:value={end}
      >{#each pins as pin (pin.id)}<option value={pin.id}>{pin.label}</option>{/each}</select
    >{/if}
{/if}
<label
  >Zoom ×{settings.zoom}<input
    type="range"
    min="1"
    max="32"
    step=".5"
    bind:value={settings.zoom}
  /></label
>
<label
  >{tr('Duration', 'Durée')} (s)
  <input type="number" min="2" max="120" bind:value={settings.duration} /></label
>
<label
  >{tr('Speed', 'Vitesse')}
  <select bind:value={speed}
    >{#each [0.5, 1, 2, 4] as n (n)}<option value={n}>×{n}</option>{/each}</select
  ></label
>
<label
  >{tr('Atmosphere', 'Ambiance')}
  <select bind:value={light}
    ><option value="day">{tr('Day', 'Jour')}</option><option value="night"
      >{tr('Night', 'Nuit')}</option
    ><option value="mist">{tr('Mist', 'Brume')}</option><option value="cycle"
      >{tr('Cycle', 'Cycle')}</option
    ></select
  ></label
>
<label
  ><input type="checkbox" bind:checked={settings.labels} />{tr(
    'Place names',
    'Noms des lieux',
  )}</label
>
<label
  ><input type="checkbox" bind:checked={settings.coordinates} />{tr(
    'North and coordinates',
    'Nord et coordonnées',
  )}</label
>
<label
  ><input type="checkbox" bind:checked={settings.journeys} />{tr(
    'Voyage and ship wake',
    'Traversée et sillage',
  )}</label
>

<style>
  label,
  select {
    display: block;
    margin: 0.4rem 0;
  }
  select {
    max-width: 100%;
  }
  input[type='number'] {
    width: 6em;
  }
</style>
