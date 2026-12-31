<script lang="ts">
  import { page } from '$app/stores'
  import { onMount } from 'svelte'
  import { readableRoster, readableFighter } from '$lib/fighting/readableRoster'
  import { link, locale } from '$lib/i18n'
  import { arcadeHref, ladder, runOf } from '$lib/arena/arcade'
  import { loadArenaProfile } from '$lib/arena/profile'
  import { arenaFighter } from '$lib/arena/fighting'
  import type { FighterId } from '@black-whale/clash/types'
  let { fighterId = $bindable() }: { fighterId: FighterId } = $props()
  let run = $state(runOf())
  const fr = $derived($locale === 'fr')
  const ids = $derived($page.data.playable?.fighters)
  const filtered = $derived(run.fighter && ids && !ids.includes(run.fighter))
  onMount(() => {
    run = runOf(loadArenaProfile(localStorage).arcade)
  })
</script>

<p>
  {fr
    ? 'Gagne cinq duels de suite. Une défaite te ramène au premier duel.'
    : 'Win five duels in a row. A loss sends you back to the first duel.'}
</p>
<ol>
  {#each ladder as stage, i (stage.enemy)}
    <li class:past={run.wins > i} aria-current={run.wins === i ? 'step' : undefined}>
      <small>{run.wins > i ? '✓' : i + 1} {i === ladder.length - 1 ? '· BOSS' : ''}</small>
      <strong>{arenaFighter(readableFighter(ids, stage.enemy)).name}</strong>
    </li>
  {/each}
</ol>
<div>
  {#if run.fighter}
    <strong>{arenaFighter(readableFighter(ids, run.fighter)).name}</strong>
  {:else}
    <label
      >{fr ? 'Ton combattant' : 'Your fighter'}
      <select bind:value={fighterId}
        >{#each readableRoster(ids) as fighter (fighter.id)}<option value={fighter.id}
            >{fighter.name}</option
          >{/each}</select
      >
    </label>
  {/if}
  <span>{fr ? 'Record' : 'Best'} {run.best}/5 · {fr ? 'Titres' : 'Titles'} {run.crowns}</span>
  {#if filtered}<span
      >{fr
        ? 'Reviens à ton chapitre précédent pour poursuivre cette série.'
        : 'Restore your previous chapter to continue this run.'}</span
    >{:else}<a data-sveltekit-reload href={$link(arcadeHref(run, fighterId))}
      >{run.wins ? (fr ? 'Reprendre' : 'Resume') : fr ? 'Lancer la série' : 'Start run'} · {run.wins +
        1}/5 →</a
    >
  {/if}
</div>

<style>
  ol {
    list-style: none;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
    gap: 0.5rem;
  }
  li {
    display: grid;
    gap: 0.45rem;
    background: #0d222b;
    padding: 0.8rem;
    border-bottom: 2px solid #37505b;
  }
  li[aria-current] {
    color: var(--arena-gold);
    border-color: currentColor;
  }
  .past {
    color: #7de8c8;
  }
  p,
  span,
  small {
    color: var(--arena-cyan);
    font-size: 0.85rem;
  }
  div,
  label {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
  }
  select {
    padding: 0.6rem;
    background: #0b1821;
    color: white;
    border: 1px solid #557789;
  }
  a {
    background: var(--arena-gold);
    color: #101823;
    font-weight: 800;
    text-decoration: none;
    padding: 0.9rem 1rem;
  }
</style>
