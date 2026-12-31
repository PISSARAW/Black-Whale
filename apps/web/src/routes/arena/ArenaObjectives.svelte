<script lang="ts">
  import { page } from '$app/stores'
  import { readableRoster } from '$lib/fighting/readableRoster'
  import { contracts, objectiveIds } from '$lib/arena/objectives'
  import { link, locale } from '$lib/i18n'
  import type { FighterId } from '@black-whale/clash/types'
  let { fighterId = $bindable() }: { fighterId: FighterId } = $props()
  const fr = $derived($locale === 'fr')
</script>

<label
  >{fr ? 'Ton combattant' : 'Your fighter'}
  <select bind:value={fighterId}
    >{#each readableRoster($page.data.playable?.fighters) as fighter (fighter.id)}<option
        value={fighter.id}>{fighter.name}</option
      >{/each}</select
  >
</label>
<p>
  {fr
    ? 'Dans chaque épreuve, tu perds si ton adversaire marque 5 points.'
    : 'In every trial, you lose if your rival scores 5 points.'}
</p>
<div>
  {#each objectiveIds as id (id)}
    {@const item = contracts[id]}
    <a href={$link('/arena?objective=' + id + '&fighter=' + fighterId)} data-sveltekit-reload>
      <strong>{item.title[fr ? 0 : 1]} <small>{item.seconds} s →</small></strong>
      <span>{item.instruction[fr ? 0 : 1]}</span>
    </a>
  {/each}
</div>

<style>
  div {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
    gap: 0.75rem;
  }
  select {
    color: white;
    background: #091621;
    border: 1px solid #547786;
    padding: 0.5rem;
    margin-left: 0.5rem;
  }
  a {
    display: grid;
    align-content: start;
    gap: 0.45rem;
    background: #0b1b23;
    color: white;
    border: 1px solid #365563;
    padding: 1rem;
    text-decoration: none;
  }
  a:hover,
  a:focus-visible {
    border-color: var(--arena-gold);
  }
  small {
    float: right;
    color: var(--arena-gold);
  }
  p,
  span {
    font-size: 0.87rem;
    line-height: 1.45;
    color: var(--arena-cyan);
  }
</style>
