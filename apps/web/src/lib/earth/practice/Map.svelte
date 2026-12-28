<script lang="ts">
  import type { Atlas } from '../types'
  import type { Option } from './questions'
  export let atlas: Atlas
  export let choices: Option[]
</script>

<svg
  viewBox="-5 -5 110 110"
  role="img"
  aria-label={atlas.fr
    ? 'Carte schématique avec trois repères numérotés'
    : 'Schematic map with three numbered markers'}
>
  {#each atlas.patches as p (p.ring)}<polygon
      points={p.ring.map(([x, y]) => x * 100 + ',' + y * 100).join(' ')}
      fill={p.band === 'ocean' ? '#10344a' : '#39776b'}
      stroke="#aaddcd"
      stroke-width=".25"
    />{/each}
  {#each choices as c, i (c.id)}{#if c.at}<g
        transform={'translate(' + 100 * c.at[0] + ' ' + 100 * c.at[1] + ')'}
        ><circle r="3.6" fill="#ffda94" stroke="#071d2c" stroke-width=".5" /><text
          y="1.7"
          font-size="5"
          text-anchor="middle"
          fill="#071d2c">{i + 1}</text
        ></g
      >{/if}{/each}
</svg>
<small
  >{atlas.fr
    ? 'Carte hypothétique. X vers la droite, Y vers le bas depuis le coin supérieur gauche.'
    : 'Hypothetical map. X goes right and Y goes down from the top left.'}</small
>

<style>
  svg {
    display: block;
    background: #10344a;
    width: 100%;
    max-width: 23rem;
    border-radius: 0.6rem;
  }
</style>
