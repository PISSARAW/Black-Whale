<script lang="ts">
  import type { CombatState } from '$lib/combat/types'
  import { contracts } from '$lib/arena/objectives'
  import { instruction } from '$lib/arena/objectiveCopy'
  let { game, fr }: { game: CombatState; fr: boolean } = $props()
  const goal = $derived(game.objective!)
  const item = $derived(contracts[goal.id])
  const left = $derived(Math.max(0, item.seconds - game.clock))
</script>

<section data-objective={goal.id}>
  <b>{item.title[fr ? 0 : 1]} · {Math.ceil(left)} s</b>
  <div>{instruction(game, fr)}</div>
  {#if goal.id === 'protection'}
    <label
      >{fr ? 'Intrusion' : 'Breach'}
      {goal.progress.toFixed(1)}/4 s <progress value={goal.progress} max="4"></progress></label
    >
  {:else if goal.id === 'capture'}
    <label
      >Capture {goal.progress.toFixed(1)}/2 s
      <progress value={goal.progress} max="2"></progress></label
    >
  {/if}
  <div class:danger={game.opponent.score >= 4}>
    {fr ? 'Points adverses' : 'Rival points'} · {game.opponent.score}/5
  </div>
</section>

<style>
  section {
    color: #fff;
    font: 600 0.78rem/1.35 system-ui;
    text-align: center;
    max-width: min(19rem, 60vw);
    white-space: normal;
  }
  b {
    color: #ffda61;
    font-size: 0.95rem;
  }
  .danger {
    color: #ff9288;
  }
  progress {
    width: 4rem;
    accent-color: #ffd365;
  }
  @media (max-width: 600px) {
    section {
      font-size: 0.68rem;
      max-width: 49vw;
    }
    b {
      font-size: 0.8rem;
    }
  }
</style>
