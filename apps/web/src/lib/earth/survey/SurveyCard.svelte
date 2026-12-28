<script lang="ts">
  import type { Atlas } from '../types'
  import { term } from './legend'
  export let atlas: Atlas
  export let id: string
  $: data = atlas.pins.find((p) => p.id === id)?.survey
  $: fr = atlas.fr
  const label = (key: string) => atlas.pins.find((p) => p.id === key)?.label
</script>

{#if data}
  <details>
    <summary>{fr ? 'Localisation' : 'Location'} · {term(data.precision, fr)}</summary>
    <p>{term(data.origin, fr)} · {term(data.best, fr)}</p>
    <p>
      {fr
        ? 'Position schématique. Les références ne certifient pas les coordonnées.'
        : 'Schematic position. References do not verify coordinates.'}
    </p>
    {#if data.human}<p>
        {fr ? 'Grille du monde humain depuis le coin supérieur gauche' : 'Human grid from top left'} ·
        X {(100 * data.human[0]).toFixed(1)} % · Y {(100 * data.human[1]).toFixed(1)} %
      </p>{/if}
    {#each data.links as link (link.id)}<p>{term(link.relation, fr)} · {label(link.id)}</p>{/each}
    {#if data.country}
      <p>
        {data.country.mapped
          ? fr
            ? 'Contour hypothétique'
            : 'Hypothetical outline'
          : fr
            ? 'Contour inconnu'
            : 'Unknown outline'}
      </p>
      {#if data.country.neighbors.length}<p>
          {fr ? 'Frontières tracées avec' : 'Drawn borders with'}
          {data.country.neighbors.map(label).filter(Boolean).join(', ')}
        </p>{/if}
    {/if}
    {#if data.source}<a href={data.source.url} target="_blank" rel="noopener noreferrer"
        >{fr ? 'Source secondaire' : 'Secondary source'} · {data.source.host} ↗</a
      >{/if}
  </details>
{/if}

<style>
  details {
    margin: 0.6rem 0;
    font-size: 0.83rem;
    line-height: 1.45;
  }
  summary {
    cursor: pointer;
  }
  p {
    margin: 0.4rem 0;
  }
  a {
    color: inherit;
    overflow-wrap: anywhere;
  }
</style>
