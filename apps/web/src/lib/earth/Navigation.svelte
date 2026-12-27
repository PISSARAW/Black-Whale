<script lang="ts">
  import './cockpit.css'
  import './atlas-ui.css'
  import type { Viewer } from './viewer'
  import type { LayerMode } from './nature/client'
  export let viewer: Viewer | undefined
  export let fr: boolean
  export let local: boolean
  export let flat: boolean
  export let immersive: boolean
  export let measuring: boolean
  export let measure: () => void
  export let layers: boolean
  export let layer: LayerMode
  const tr = (en: string, french: string) => (fr ? french : en)
  $: screen = immersive
    ? tr('Exit full screen', 'Quitter le plein écran')
    : tr('Full screen', 'Plein écran')
</script>

<div class="dock">
  {#if viewer && !local}
    <button
      title={tr('Measure', 'Mesurer')}
      aria-label={tr('Measure', 'Mesurer')}
      aria-pressed={measuring}
      on:click={measure}><span class="ruler-icon"></span></button
    >
  {/if}
  <button aria-label={screen} title={screen} on:click={() => (immersive = !immersive)}>
    <span class="screen-icon" class:restore={immersive}></span>
  </button>
</div>
{#if viewer}
  {#if layers && !local}
    <label class="layers" title={tr('Map layers', 'Calques')}>
      <span>{tr('Layers', 'Calques')}</span>
      <select aria-label={tr('Map layers', 'Calques')} bind:value={layer}>
        <option value="clouds">{tr('Relief and clouds', 'Relief et nuages')}</option>
        <option value="terrain">{tr('Relief', 'Relief')}</option>
        <option value="political">{tr('Political map', 'Carte politique')}</option>
      </select>
    </label>
  {/if}
  <div class="tools">
    <button
      aria-label={flat ? 'Globe' : tr('Flat map', 'Carte plane')}
      title={flat ? 'Globe' : tr('Flat map', 'Carte plane')}
      on:click={() => viewer?.toggle()}>{flat ? '3D' : '2D'}</button
    >
    <button
      title={tr('North up · Recenter', 'Nord en haut · Recentrer')}
      aria-label={tr('Recenter', 'Recentrer')}
      on:click={() => viewer?.home()}
    >
      <span class="compass"></span>
    </button>
    <button aria-label={tr('Zoom out', 'Réduire')} on:click={() => viewer?.zoom(1 / 1.6)}>−</button>
    <button aria-label={tr('Zoom in', 'Agrandir')} on:click={() => viewer?.zoom(1.6)}>+</button>
  </div>
{/if}
