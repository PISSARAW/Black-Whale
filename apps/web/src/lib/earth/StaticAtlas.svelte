<script lang="ts">
  import type { Atlas, Pin } from './types'
  export let atlas: Atlas
  export let chosen: Pin | null
  function points(ring: Atlas['patches'][number]['ring']) {
    return ring.map(([x, y]) => [x * 1000, y * 600].join(',')).join(' ')
  }
</script>

<svg viewBox="0 0 1000 600" role="img" aria-label={atlas.fr ? 'Carte' : 'Map'}>
  {#each atlas.patches as a (a.ring)}<polygon
      points={points(a.ring)}
      fill={a.band === 'ocean' ? '#123748' : '#46796c'}
      stroke="#add4c5"
    />{/each}
  {#each atlas.pins as pin (pin.id)}<circle
      cx={pin.at[0] * 1000}
      cy={pin.at[1] * 600}
      r={chosen?.id === pin.id ? 9 : 4}
      fill={chosen?.id === pin.id ? 'white' : '#edc56e'}
    />{/each}
</svg>
