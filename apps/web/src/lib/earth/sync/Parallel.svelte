<script lang="ts">
  import type { Moment } from '../history/chronicle.server'
  import { peers } from './windows'
  import { instant } from '../journey/story'
  export let rows: Moment[]
  export let index: number
  export let fr: boolean
  const groups = [
    { id: 'same', title: fr ? 'Même heure indiquée' : 'Same recorded time' },
    { id: 'possible', title: fr ? 'Chevauchement possible' : 'Possible overlap' },
    { id: 'open', title: fr ? 'Intervalle sans fin connue' : 'Open time range' },
  ]
  $: others = peers(rows, index)
</script>

{#each groups as group (group.id)}
  {@const matches = others.filter((o) => o.kind === group.id)}
  {#if matches.length}
    <details>
      <summary>{group.title} · {matches.length}</summary>
      <div>
        {#each matches as item (item.row.id)}
          <button on:click={() => (index = item.i)}
            >Ch. {item.row.chapter} · {instant(item.row.hours ?? 0, fr)} · {item.row.title}</button
          >
        {/each}
      </div>
    </details>
  {/if}
{/each}

<style>
  details {
    margin: 0.5rem 0;
  }
  summary {
    cursor: pointer;
  }
  div {
    max-height: 28vh;
    overflow: auto;
  }
  button {
    display: block;
    width: 100%;
    text-align: left;
    color: inherit;
    background: transparent;
    border: 0;
    border-bottom: 1px solid #38505c;
    padding: 0.55rem;
    cursor: pointer;
  }
  button:hover,
  button:focus-visible {
    background: #234151;
  }
</style>
