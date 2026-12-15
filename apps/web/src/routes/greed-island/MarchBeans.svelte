<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  const rivalPortions = [1, 2, 1, 1, 2, 1]
  const maxBreath = 4
  const choices = {
    steady: { portions: 1, breath: 0 },
    fast: { portions: 3, breath: -2 },
    rest: { portions: 0, breath: 2 },
  }
  const checkpoint = contestCheckpoint('march')
  const saved = checkpoint.saved
  let turn = $state(saved?.turn ?? 0)
  let score = $state(saved?.score ?? 0)
  let rivalScore = $state(saved?.rivalScore ?? 0)
  let breath = $state(saved?.breath ?? maxBreath)
  let steadyButton = $state<HTMLButtonElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let finished = $derived(turn === rivalPortions.length)
  let won = $derived(finished && score > rivalScore)

  async function play(action: keyof typeof choices) {
    const choice = choices[action]
    if (finished || breath + choice.breath < 0) return

    score += choice.portions
    breath = Math.min(maxBreath, breath + choice.breath)
    rivalScore += rivalPortions[turn]
    turn += 1

    if (won) onWin()
    await tick()
    focusAfterTurn(action)
  }

  function focusAfterTurn(action: keyof typeof choices) {
    if (won) rewardButton?.focus()
    else if (finished) retryButton?.focus()
    else if (action === 'fast' && breath < 2) steadyButton?.focus()
  }

  async function retry() {
    turn = 0
    score = 0
    rivalScore = 0
    breath = maxBreath
    await tick()
    steadyButton?.focus()
  }
  $effect(() => checkpoint.write({ turn, score, rivalScore, breath }))
</script>

<span class="island-marker">15 mars · Concours d’Antokiba</span>
<h2>Concours de mangeurs de haricots</h2>
<p class="provenance">
  La lecture de « mamehayagui » sur le panneau de l’anime de 2011 reste incertaine. Le type de
  haricots est inconnu et les règles jouables sont une adaptation.
</p>
<p>
  Termine plus de portions que ton adversaire en six tours. Accélère quand tu as assez de souffle,
  ou fais une pause pour le récupérer.
</p>

<div class="bean-board" role="status">
  <div class="bean-score">
    <span>Tes portions <strong>{score}</strong></span>
    <span>Adversaire <strong>{rivalScore}</strong></span>
  </div>
  {#if won}
    <p>Victoire · Fortifiant capillaire du doyen obtenu. La carte nº 069 a rejoint ton classeur.</p>
  {:else if finished}
    <p>
      {score === rivalScore
        ? 'Égalité. Rejoue pour départager les concurrents.'
        : 'Défaite. Ton adversaire a terminé plus de portions.'}
    </p>
  {:else}
    <div class="bean-turn">
      <span>Tour {turn + 1} sur {rivalPortions.length}</span>
      <span>Souffle {breath} / {maxBreath}</span>
      <meter min={0} max={maxBreath} value={breath} aria-label="Souffle de Kirua"></meter>
    </div>
  {/if}
</div>

<div class="bean-actions">
  {#if won}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir le Fortifiant dans le classeur</button
    >
  {:else if finished}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter le concours de mars</button
    >
  {:else}
    <button class="island-primary" bind:this={steadyButton} onclick={() => play('steady')}>
      Manger à ton rythme <span>+1 portion</span>
    </button>
    <button class="island-primary" onclick={() => play('fast')} disabled={breath < 2}>
      Accélérer <span>+3 portions · −2 de souffle</span>
    </button>
    <button class="island-primary" onclick={() => play('rest')}>
      Faire une pause <span>+2 de souffle, jusqu’à {maxBreath}</span>
    </button>
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .bean-board {
    margin: 0.75rem 0;
    padding: 0.65rem 0.8rem;
    border: 1px solid #aa947c;
    border-radius: 0.45rem;
    background: #30272a;
  }
  .bean-score,
  .bean-turn,
  .bean-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 0.7rem;
  }
  .bean-score strong {
    color: var(--island-accent);
    margin-inline-start: 0.2rem;
  }
  .bean-turn {
    margin-top: 0.45rem;
    color: var(--island-muted);
    font-size: 0.83rem;
  }
  meter {
    width: 4.5rem;
  }
  button span {
    display: block;
    font-size: 0.77rem;
    font-weight: normal;
  }
</style>
