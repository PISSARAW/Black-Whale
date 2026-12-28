<script lang="ts">
  import type { Atlas } from '../types'
  import { term } from './legend'
  export let atlas: Atlas
  export let locate: (id: string) => void
  let filter = '',
    query = '',
    open = false
  $: fr = atlas.fr
  $: pins = atlas.pins.filter((p) => p.survey)
  $: tags = Array.from(new Set(pins.flatMap((p) => [p.survey!.origin, p.survey!.precision])))
  $: results = pins.filter(
    (p) =>
      p.label.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!filter ||
        [p.survey?.precision, p.survey?.origin].includes(filter) ||
        (p.survey?.country && (p.survey.country.mapped ? 'shape' : 'missing') === filter)),
  )
</script>

<details bind:open>
  <summary>{fr ? 'Registre géographique' : 'Geographic register'} · {pins.length}</summary>
  {#if open}
    <p>
      {fr
        ? '? Position inconnue · Pointillés sur les pays = tracés hypothétiques'
        : '? Unknown position · Dashed country borders are hypothetical'}
    </p>
    <input
      type="search"
      aria-label={fr ? 'Lieu' : 'Place'}
      placeholder={fr ? 'Lieu' : 'Place'}
      bind:value={query}
    />
    <select aria-label={fr ? 'Filtrer les lieux' : 'Filter places'} bind:value={filter}>
      <option value="">{fr ? 'Tous' : 'All'}</option>
      {#each tags as key (key)}<option value={key}>{term(key, fr)}</option>{/each}
      <option value="shape">{fr ? 'Pays avec contour' : 'Countries with outlines'}</option>
      <option value="missing">{fr ? 'Pays sans contour' : 'Countries without outlines'}</option>
    </select>
    <p aria-live="polite">{results.length} / {pins.length}</p>
    <div>
      {#each results as pin (pin.id)}<button
          on:click={() => {
            locate(pin.id)
            open = false
          }}>{pin.label} · {term(pin.survey?.precision ?? '', fr)}</button
        >{/each}
    </div>
  {/if}
</details>

<style>
  summary {
    cursor: pointer;
  }
  details {
    margin: 0.5rem 0;
    font-size: 0.85rem;
  }
  div {
    max-height: 28vh;
    overflow: auto;
  }
  button,
  select,
  input {
    display: block;
    width: 100%;
    text-align: left;
    padding: 0.4rem;
    box-sizing: border-box;
  }
  button {
    background: transparent;
    color: inherit;
    border: 0;
    cursor: pointer;
  }
  button:hover,
  button:focus-visible {
    background: #7894a544;
  }
</style>
