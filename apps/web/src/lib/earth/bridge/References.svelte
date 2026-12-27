<script lang="ts">
  import Evidence from '../Evidence.svelte'
  import { onMount } from 'svelte'
  import Bookmark from './Bookmark.svelte'
  import type { Bundle } from '../journey/bundle.server'
  export let locate: (id: string) => void
  export let records: NonNullable<Bundle['records']>
  export let fr: boolean
  let selected = ''
  onMount(() => {
    const id = new URLSearchParams(location.search).get('place')
    selected = records.find((r) => r.id === id)?.id ?? ''
  })
  $: place = records.find((r) => r.id === selected)
</script>

<div>
  <label
    >{fr ? 'Autres lieux du registre' : 'More locations'}
    <select bind:value={selected}>
      <option value="">{fr ? 'Sélectionner' : 'Select'} ({records.length})</option>
      {#each records as r (r.id)}<option value={r.id}>{r.label}</option>{/each}
    </select></label
  >
  {#if place}
    <h2>{place.label}</h2>
    <Evidence id={place.id} label={place.label} chapter={place.chapter} />
    <p>
      {fr ? 'Position exacte inconnue' : 'Exact position unknown'}{#if place.chapter}
        · {fr ? 'Repère de lecture' : 'Reading checkpoint'} · Ch. {place.chapter}{/if}
    </p>
    <button on:click={() => locate(place.id)}>{fr ? 'Voir sur le globe' : 'View on globe'} ↗</button
    >
    {#if place.related}<a href={'?place=' + encodeURIComponent(place.related)}
        >{fr ? 'Lieu ou plan associé' : 'Related location or map'} ↗</a
      >{/if}
    {#if place.id === 'he-115'}<a href={(fr ? '/fr' : '') + '/ship'}
        >{fr ? 'Plan du navire' : 'Ship map'} ↗</a
      >{/if}
    {#key place.id}<Bookmark id={place.id} {fr} />{/key}
  {/if}
</div>

<style>
  div {
    margin: 1rem 0;
  }
  label {
    color: var(--text-secondary, #b4c6ce);
  }
  select {
    display: inline-block;
    background: #10232d;
    color: inherit;
    padding: 0.6rem;
    max-width: 100%;
    border: 1px solid #41565f;
    border-radius: 0.5rem;
  }
  h2 {
    font-family: var(--font-display, Georgia);
  }
  a {
    color: var(--accent-gold, #edcf83);
  }
</style>
