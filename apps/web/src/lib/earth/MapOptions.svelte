<script lang="ts">
  import Index from './survey/Index.svelte'
  import Explorer from './journey/Explorer.svelte'
  import type { Bundle } from './journey/bundle.server'
  import type { Entry } from './urban/powers.server'
  import type { Viewer } from './viewer'
  import type { Atlas } from './types'
  import type { LayerMode } from './nature/client'
  export let viewer: Viewer | undefined
  export let atlas: Atlas
  export let journey: Bundle
  export let layer: LayerMode
  export let unavailable: boolean
  export let locate: (id: string) => void
  export let enter: (e: Entry) => void
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
</script>

<div class="modes">
  {#if viewer && atlas.patches.length}
    <select
      aria-label={tr('Map layer', 'Couche cartographique')}
      bind:value={layer}
      disabled={unavailable}
    >
      <option value="clouds">{tr('Relief and clouds', 'Relief et nuages')}</option>
      <option value="terrain">{tr('Relief', 'Relief')}</option>
      <option value="political">{tr('Political map', 'Carte politique')}</option>
    </select>
  {/if}
  {#if atlas.outer}<button disabled={!viewer} on:click={() => viewer?.home(1)}
      >{tr('World', 'Monde')}</button
    >{/if}
  <button disabled={!viewer} on:click={() => viewer?.home()}
    >{tr('Human world', 'Monde humain')}</button
  >
</div>
<Index {atlas} {locate} />
<Explorer {locate} {atlas} data={journey} {viewer} openCity={enter} />
{#if unavailable}<p role="status">
    {tr(
      'Terrain unavailable. Political map active.',
      'Relief indisponible. Carte politique active.',
    )}
  </p>{/if}
{#if viewer && layer !== 'political' && atlas.patches.length}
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
