<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  type Swing = 'early' | 'late' | 'take'

  const pitches = {
    outside: { cue: 'Balle hors de la zone de prise.', swing: 'take' },
    fast: { cue: 'Balle rapide dans la zone de prise.', swing: 'early' },
    curve: { cue: 'Balle courbe et lente dans la zone de prise.', swing: 'late' },
  } as const
  const pitchOrder = ['outside', 'fast', 'curve', 'fast', 'outside', 'curve'] as const
  const limit = 3
  const checkpoint = contestCheckpoint('may')
  const saved = checkpoint.saved
  let pitchIndex = $state(saved?.pitchIndex ?? 0)
  let hits = $state(saved?.hits ?? 0)
  let strikes = $state(saved?.strikes ?? 0)
  let outs = $state(saved?.outs ?? 0)
  let message = $state(saved?.message ?? '')
  let earlyButton = $state<HTMLButtonElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let kind = $derived(pitchOrder[pitchIndex % pitchOrder.length])
  let pitch = $derived(pitches[kind])
  let won = $derived(hits === limit)
  let finished = $derived(won || outs === limit)

  function recordStrike() {
    strikes += 1
    if (strikes < limit) {
      message = 'Prise. Aucun coup sûr sur ce lancer.'
      return
    }

    outs += 1
    strikes = 0
    message = 'Troisième prise. Un retrait.'
  }

  async function bat(swing: Swing) {
    if (finished) return

    if (swing !== pitch.swing) recordStrike()
    else if (swing === 'take')
      message = 'Balle laissée hors de la zone. Le compte des prises reste le même.'
    else {
      hits += 1
      strikes = 0
      message = 'Coup sûr ! Une nouvelle présence au bâton commence.'
    }
    pitchIndex += 1

    if (won) onWin()
    if (!finished) return
    await tick()
    if (won) rewardButton?.focus()
    else retryButton?.focus()
  }

  async function retry() {
    pitchIndex = 0
    hits = 0
    strikes = 0
    outs = 0
    message = ''
    await tick()
    earlyButton?.focus()
  }
  $effect(() => checkpoint.write({ pitchIndex, hits, strikes, outs, message }))
</script>

<span class="island-marker">15 mai · Concours d’Antokiba</span>
<h2>Baseball</h2>
<p class="provenance">
  Le baseball et son prix figurent sur le panneau de l’anime de 2011. Les règles de frappe sont
  adaptées pour la démo.
</p>
<p>
  Réussis trois coups sûrs avant trois retraits. Frappe tôt sur une balle rapide, attends une balle
  courbe et laisse passer les balles hors zone. Trois prises font un retrait.
</p>

<div class="baseball-board" role="status">
  <div class="baseball-score">
    <span>Coups sûrs <strong>{hits} / {limit}</strong></span>
    <span>Prises <strong>{strikes} / {limit}</strong></span>
    <span>Retraits <strong>{outs} / {limit}</strong></span>
  </div>
  {#if won}
    <p>Victoire · Coussin à faveurs obtenu. La carte nº 030 a rejoint ton classeur.</p>
  {:else if finished}
    <p>Troisième retrait. La manche est terminée.</p>
  {:else}
    {#if message}<p>{message}</p>{/if}
    <div class="pitch">
      <div
        class="strike-zone"
        class:outside={kind === 'outside'}
        class:curve={kind === 'curve'}
        aria-hidden="true"
      >
        <span></span>
      </div>
      <strong id="may-pitch">{pitch.cue}</strong>
    </div>
  {/if}
</div>

<div class="baseball-actions">
  {#if won}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir le Coussin dans le classeur</button
    >
  {:else if finished}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter le concours de mai</button
    >
  {:else}
    <button
      class="island-primary"
      aria-describedby="may-pitch"
      bind:this={earlyButton}
      onclick={() => bat('early')}>Frapper tôt</button
    >
    <button class="island-primary" aria-describedby="may-pitch" onclick={() => bat('late')}
      >Frapper plus tard</button
    >
    <button class="island-primary" aria-describedby="may-pitch" onclick={() => bat('take')}
      >Laisser passer la balle</button
    >
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .baseball-board {
    margin: 0.75rem 0;
    padding: 0.65rem 0.8rem;
    border: 1px solid #aa947c;
    border-radius: 0.45rem;
    background: #30272a;
  }
  .baseball-score,
  .baseball-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.7rem;
  }
  .baseball-score strong,
  .pitch strong {
    color: var(--island-accent);
  }
  .pitch {
    display: flex;
    align-items: center;
    gap: 0.95rem;
    margin-top: 0.7rem;
  }
  .strike-zone {
    position: relative;
    flex: none;
    width: 2rem;
    height: 2.45rem;
    border: 1px solid #d3c8b7;
    border-radius: 0.12rem;
  }
  .strike-zone span {
    position: absolute;
    top: 28%;
    left: 47%;
    width: 0.56rem;
    height: 0.56rem;
    border: 1px solid #db926e;
    border-radius: 50%;
    background: #fcf0dc;
  }
  .strike-zone.curve span {
    top: 62%;
    left: 19%;
  }
  .strike-zone.outside span {
    top: 48%;
    left: -0.5rem;
  }
</style>
