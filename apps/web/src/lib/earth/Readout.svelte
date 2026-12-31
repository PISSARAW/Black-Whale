<script lang="ts">
  import type { Atlas, Pose } from './types'
  import { coordinates, scaleBar } from './navigation'
  export let atlas: Atlas
  export let pose: Pose
  export let width: number
  export let height: number
  export let distance: number | null
  export let local: boolean
  export let measuring: boolean
  export let failed: boolean
  export let ready: boolean
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  $: bar = scaleBar(pose, { width, height })
</script>

{#if ready}
  <span class="meter">
    {local ? '3D' : pose.flat ? tr('Map', 'Carte') : tr('Globe', 'Globe')} ×{pose.zoom.toFixed(1)}
  </span>
  <div
    class="readout"
    class:muted={local}
    title={tr(
      'Simulated latitude, longitude and model scale',
      'Latitude, longitude et échelle kilométrique simulées',
    )}
  >
    <span style:width={bar.width + 'px'}>≈ {bar.value} km</span> ≈ {coordinates(pose, atlas.centre)}
  </div>
  {#if measuring}<div class="notice" role="status">
      {distance == null
        ? tr('Select two points · model km', 'Choisis deux points · km simulés')
        : '≈ ' + distance.toFixed(2) + ' km'}
    </div>{/if}
{:else if failed}<span class="meter">{tr('Static map', 'Carte statique')}</span>{/if}
