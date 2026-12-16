<script lang="ts">
  import { onMount } from 'svelte'
  import { t } from '$lib/i18n'
  import type { CombatState } from '$lib/combat/types'

  let { game, restart }: { game: CombatState; restart: () => void } = $props()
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

<style>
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
