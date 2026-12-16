<script lang="ts">
  import type { OnlineView } from '$lib/fighting/online/types'
  export let board: NonNullable<OnlineView['standings']>
  export let language: 'fr' | 'en'
  $: fr = language === 'fr'
</script>

<details>
  <summary
    >{fr ? 'Saison' : 'Season'}
    {board.season} · {board.rank
      ? '#' + board.rank + ' / ' + board.total
      : fr
        ? 'Non classé'
        : 'Unranked'} · {board.rating} Elo</summary
  >
  {#if board.leaders.length}
    <h3>{fr ? 'Tête du classement' : 'Season leaders'}</h3>
    <ol>
      {#each board.leaders as entry, i (i)}
        <li>
          <span>{entry.name}</span> <strong>{entry.rating} Elo</strong> · {entry.wins}
          {fr ? 'V' : 'W'} / {entry.losses}
          {fr ? 'D' : 'L'}
        </li>
      {/each}
    </ol>
  {:else}<p>{fr ? 'Aucun résultat classé cette saison.' : 'No ranked results this season.'}</p>{/if}
</details>

<style>
  details {
    padding: 0.8rem;
    border: 1px solid #526c7b;
    border-radius: 0.5rem;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }
  summary {
    cursor: pointer;
    color: #a6e5dc;
    font-weight: 650;
  }
  li {
    padding: 0.3rem 0;
  }
  span {
    margin-right: 0.5rem;
  }
</style>
