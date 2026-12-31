<script lang="ts">
  import Quiz from './practice/Quiz.svelte'
  import Panel from './export/Panel.svelte'
  import Hub from './community/Hub.svelte'
  import Studio from './cinema/Studio.svelte'
  import Transport from './geo/transport/Transport.svelte'
  import Planner from './geo/Planner.svelte'
  import Controls from './life/Controls.svelte'
  import { course } from './styles/expedition'
  import { menu, vector } from './styles/modes'
  import Index from './survey/Index.svelte'
  import Explorer from './journey/Explorer.svelte'
  import type { Bundle } from './journey/bundle.server'
  import type { Entry } from './urban/powers.server'
  import type { Viewer } from './viewer'
  import type { Atlas } from './types'
  import type { LayerMode } from './nature/client'
  export let viewer: Viewer | undefined
  export let atlas: Atlas
  export let closePanel: () => void = () => {}
  export let journey: Bundle
  export let layer: LayerMode
  export let unavailable: boolean
  export let locate: (id: string) => void
  export let enter: (e: Entry) => void
  function walk(id: string) {
    const city = atlas.directory?.find((e) => e.id === id && e.kind === 'city')
    if (city) enter(city)
  }
  $: route = course(atlas)
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
</script>

<div class="modes">
  {#if viewer && atlas.patches.length}
    <select
      aria-label={tr('Map layer', 'Couche cartographique')}
      bind:value={layer}
      disabled={unavailable}
    >
      {#each menu(atlas.fr) as mode (mode.id)}<option value={mode.id}>{mode.label}</option>{/each}
    </select>
  {/if}
  {#if atlas.outer}<button disabled={!viewer} on:click={() => viewer?.home(1)}
      >{tr('World', 'Monde')}</button
    >{/if}
  <button disabled={!viewer} on:click={() => viewer?.home()}
    >{tr('Human world', 'Monde humain')}</button
  >
</div>
{#if viewer}<Studio {atlas} {journey} {viewer} /><Transport
    {atlas}
    {viewer}
    {closePanel}
    {walk}
  /><Planner {atlas} {viewer} /><Controls {atlas} />{/if}
<Quiz {atlas} {locate} />
<Panel {atlas} trails={journey.trails} />
<Hub {atlas} {locate} {viewer} />
<Index {atlas} {locate} />
<Explorer {locate} {atlas} data={journey} {viewer} openCity={enter} />
{#if unavailable}<p role="status">
    {tr(
      'Terrain unavailable. Political map active.',
      'Relief indisponible. Carte politique active.',
    )}
  </p>{/if}
{#if viewer && layer === 'expedition'}
  {#if route}
    <p class="note">
      {tr(
        'Gold dashes show a hypothetical crossing. The turquoise ring marks the estimated ship position for this reading limit.',
        'Les pointillés dorés indiquent une traversée hypothétique. Le cercle turquoise situe le navire selon la limite de lecture.',
      )}
    </p>
    <button on:click={() => viewer?.flyTo([0.586, 0.424], 3.7)}
      >{tr('Frame the crossing', 'Cadrer la traversée')}</button
    >
  {:else}
    <p class="note">
      {tr('No route available in this edition.', 'Aucun itinéraire disponible dans cette édition.')}
    </p>
  {/if}
{/if}
{#if viewer && !vector(layer) && atlas.patches.length}
  <p class="note">
    {tr(
      'Simulated landscape. Mountains, rivers, vegetation and weather are illustrative.',
      'Paysage simulé. Montagnes, rivières, végétation et météo sont imaginées.',
    )}
  </p>
{/if}
<p class="note">
  {tr(
    'Hypothetical reconstruction. Coastlines, scale and planetary shape are uncertain. Drag to rotate, scroll or pinch to zoom.',
    'Reconstitution hypothétique. Côtes, échelle et forme de la planète restent incertaines. Glisse pour tourner, utilise la molette ou pince pour zoomer.',
  )}
</p>
