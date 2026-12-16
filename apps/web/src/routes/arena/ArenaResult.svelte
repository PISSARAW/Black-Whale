<script lang="ts">
  import { onMount } from 'svelte'
  import ArenaIntel from './ArenaIntel.svelte'
  import type { Notebook } from '$lib/arena/notebook'
  import { gradeArena, type ArenaStats } from '$lib/arena/progression'
  import { locale, t } from '$lib/i18n'
  import type { CombatState } from '$lib/combat/types'

  let {
    game,
    restart,
    book,
    stats,
    bestGrade,
  }: {
    game: CombatState
    restart: () => void
    book: Notebook
    stats: ArenaStats
    bestGrade: string | null
  } = $props()
  let rematch: HTMLButtonElement

  onMount(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    rematch.focus({ preventScroll: true })
  })
</script>

<p>{$t.arena.eyebrow}</p>
<h2 id="arena-result">{game.outcome !== 'playing' ? $t.arena.outcome[game.outcome] : ''}</h2>
<strong id="arena-score">{game.player.score} — {game.opponent.score}</strong>
<button bind:this={rematch} aria-describedby="arena-result arena-score" onclick={restart}>
  {$t.arena.action.restart}
</button>

<div class="match-report">
  <b>{gradeArena(stats, game.outcome === 'won', game.player.aura)}</b>
  <span>{stats.hits}/{stats.attacks} {$t.arena.ui.hits}</span>
  <span>{stats.blocks} {$t.arena.ui.blocks}</span>
  <span>{stats.hatsu} Hatsu</span>
  {#if bestGrade}<small>BEST · {bestGrade}</small>{/if}
</div>

{#if book.total || book.pending}
  <details>
    <summary>{$locale === 'fr' ? 'Carnet de duel' : 'Duel notebook'} · {book.total}</summary>
    <ArenaIntel {book} french={$locale === 'fr'} />
  </details>
{/if}

<style>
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
