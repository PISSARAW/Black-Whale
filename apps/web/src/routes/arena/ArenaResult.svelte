<script lang="ts">
  import { conclusion } from '$lib/arena/objectiveCopy'
  import { onMount } from 'svelte'
  import ArenaIntel from './ArenaIntel.svelte'
  import type { Notebook } from '$lib/arena/notebook'
  import { gradeArena, type ArenaStats } from '$lib/arena/progression'
  import { profiles } from '$lib/arena/personality'
  import { locale, t, link } from '$lib/i18n'
  import type { CombatState } from '$lib/combat/types'

  let {
    solo,
    game,
    restart,
    book,
    stats,
    bestGrade,
  }: {
    solo: import('$lib/arena/solo').SoloVerdict | null
    game: CombatState
    restart: () => void
    book: Notebook
    stats: ArenaStats
    bestGrade: string | null
  } = $props()
  const fr = $derived($locale === 'fr')
  let advance: HTMLAnchorElement | undefined = $state()
  let rematch: HTMLButtonElement | undefined = $state()

  onMount(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    const primary = advance ?? rematch
    primary?.focus({ preventScroll: true })
  })
</script>

<p>{$t.arena.eyebrow}</p>
<h2 id="arena-result">{game.outcome !== 'playing' ? $t.arena.outcome[game.outcome] : ''}</h2>
{#if game.objective}<p id="arena-score">
    {conclusion(game.objective, fr)} · {game.clock.toFixed(1)} s
  </p>{:else}<strong id="arena-score">{game.player.score} — {game.opponent.score}</strong>{/if}
{#if solo}<p role="status">{solo.text}</p>{/if}
<nav>
  {#if solo?.next}<a
      bind:this={advance}
      class="advance"
      data-sveltekit-reload
      href={$link(solo.next)}>{solo.action}</a
    >{/if}
  {#if !solo?.arcade}
    <button bind:this={rematch} aria-describedby="arena-result arena-score" onclick={restart}>
      {$t.arena.action.restart}
    </button>{/if}<a href={$link('/arena')}>{fr ? 'Changer de mode' : 'Change mode'}</a>
</nav>
{#if solo?.reward}<p>{solo.reward}</p>{/if}
{#if game.lastEvent && game.lastEvent.points > 0}
  <p>
    {game.lastEvent.attacker === 'player' ? (fr ? 'Toi' : 'You') : fr ? 'Adversaire' : 'Opponent'} · {$t
      .arena.impact[game.lastEvent.impact]} +{game.lastEvent.points}
  </p>
{/if}

<div class="match-report">
  <b>{gradeArena(stats, game.outcome === 'won', game.player.aura)}</b>
  <span>{stats.hits}/{stats.attacks} {$t.arena.ui.hits}</span>
  <span>{stats.blocks} {$t.arena.ui.blocks}</span>
  <span>{stats.hatsu} Hatsu</span>
  {#if bestGrade}<small>{fr ? 'Record' : 'Best'} · {bestGrade}</small>{/if}
</div>

<details>
  <summary>{fr ? 'Note et comportement de l’IA' : 'Grade and AI behaviour'}</summary>
  <p>
    {fr
      ? 'Une touche peut rapporter plusieurs points. La précision compte les touches réussies sur les tentatives.'
      : 'One hit can score several points. Accuracy counts landed hits out of attempts.'}
  </p>
  <p>
    {fr
      ? 'Note · victoire 45, précision sur 30, 5 par blocage (max. 15), aura restante divisée par 10. S dès 85, A dès 70, B dès 50.'
      : 'Grade · win 45, accuracy up to 30, 5 per block (max 15), remaining aura divided by 10. S at 85, A at 70, B at 50.'}
  </p>
  {#if game.tactics}
    {@const ai = game.tactics}
    <p>
      {profiles[ai.style][fr ? 0 : 1]} · {fr ? 'Zones anticipées' : 'Correct zone predictions'}
      {ai.correct}/{ai.attempts} · {fr ? 'Feintes ignorées' : 'Feints ignored'}
      {ai.ignored}/{ai.feints}
    </p>
  {:else}<p>{fr ? 'Aucune anticipation enregistrée.' : 'No predictions recorded.'}</p>{/if}
</details>
{#if book.total || book.pending}
  <details>
    <summary>{$locale === 'fr' ? 'Carnet de duel' : 'Duel notebook'} · {book.total}</summary>
    <ArenaIntel {book} french={$locale === 'fr'} />
  </details>
{/if}

<style>
  nav .advance {
    background: #ffda61;
    color: #0c1419;
    font-weight: 800;
  }
  nav {
    flex-wrap: wrap;
    display: flex;
    align-items: center;
    gap: 0.7rem;
    flex: none;
  }
  nav a {
    border: 1px solid #d4b76b;
    color: #f7d780;
    padding: 0.8rem;
    text-decoration: none;
  }
  @media (max-width: 500px) {
    nav a,
    nav button[aria-describedby] {
      font-size: 0.77rem;
      padding: 0.7rem;
    }
  }
  :global(.verdict .match-replay) {
    flex: none;
    width: min(90vw, 48rem);
  }
  :global(.verdict .match-replay > summary) {
    text-align: center;
    cursor: pointer;
    padding: 0.7rem;
    color: #a6e8d2;
  }

  details {
    flex: none;
    width: min(90vw, 32rem);
    margin-bottom: 1rem;
  }
  summary {
    cursor: pointer;
    color: #a6e8d2;
    text-align: center;
    padding: 0.5rem;
  }

  p {
    margin: 0.25rem 0;
  }
  button[aria-describedby] {
    flex: none;
    margin: 0.9rem 0;
    min-height: 48px;
    background: #ffd700;
    color: #080d10;
    font-weight: 800;
  }
  button:focus-visible {
    outline: 2px solid white;
    outline-offset: 3px;
  }
</style>
