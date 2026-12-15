<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let {
    onWin,
    onBook,
    onLeave,
  }: {
    onWin: () => void
    onBook: () => void
    onLeave: () => void
  } = $props()

  const pulls = ['pull', 'slack', 'pull', 'slack', 'slack', 'pull'] as const
  const edge = 3
  const checkpoint = contestCheckpoint('january')
  const saved = checkpoint.saved
  let turn = $state(saved?.turn ?? 0)
  let position = $state(saved?.position ?? 0)
  let feedback = $state(saved?.feedback ?? '')
  let resetButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let pullButton = $state<HTMLButtonElement>()
  let opponentPulls = $derived(pulls[turn % pulls.length] === 'pull')

  async function play(action: 'pull' | 'brace') {
    if (Math.abs(position) === edge) return

    if (action === 'pull' && !opponentPulls) {
      position += 1
      feedback = 'Tu profites du relâchement. Le repère se rapproche de ton camp.'
    } else if (action === 'brace' && opponentPulls) {
      feedback = 'Tu gardes tes appuis. Le repère reste en place.'
    } else {
      position -= 1
      feedback = 'Ton adversaire prend l’avantage. Le repère glisse de son côté.'
    }

    turn += 1
    if (position === edge) onWin()
    await tick()
    focusAfterTurn()
  }

  function focusAfterTurn() {
    if (position === edge) rewardButton?.focus()
    if (position === -edge) resetButton?.focus()
  }

  async function retry() {
    turn = 0
    position = 0
    feedback = ''
    await tick()
    pullButton?.focus()
  }
  $effect(() => checkpoint.write({ turn, position, feedback }))
</script>

<span class="island-marker">15 janvier · Concours d’Antokiba</span>
<h2>Tir à la corde à deux</h2>
<p>
  Amène le repère jusqu’à ton camp. Tire quand ton adversaire relâche la corde et tiens tes appuis
  quand il tire.
</p>

<div class="rope">
  <div class="camps"><span>Ton camp</span><span>Son camp</span></div>
  <div class="track" aria-hidden="true">
    <span class="midline"></span>
    <span class="marker" style:left={((edge - position) / (edge * 2)) * 100 + '%'}></span>
  </div>
</div>

<div class="readout" role="status">
  {#if position === edge}
    <strong>Victoire · Collier du Paladin obtenu</strong>
    <p>Consulte ton classeur pour retrouver ton prix.</p>
  {:else if position === -edge}
    <strong>Défaite au tir à la corde</strong>
    <p>Ton adversaire a amené le repère jusqu’à son camp.</p>
  {:else}
    <strong>{opponentPulls ? 'Ton adversaire tire.' : 'Ton adversaire relâche la corde.'}</strong>
    <p>
      {feedback || 'Le repère est au centre.'} Encore {edge - position} pas jusqu’à ton camp.
    </p>
  {/if}
</div>

<div class="actions">
  {#if position === edge}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir le Collier dans le classeur</button
    >
  {:else if position === -edge}
    <button class="island-primary" bind:this={resetButton} onclick={retry}
      >Retenter le tir à la corde</button
    >
  {:else}
    <button class="island-primary" bind:this={pullButton} onclick={() => play('pull')}
      >Tirer sur la corde</button
    >
    <button class="island-primary" onclick={() => play('brace')}>Tenir ses appuis</button>
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .rope {
    margin: 0.8rem 0 1rem;
    padding: 0 0.5rem;
  }
  .camps {
    display: flex;
    justify-content: space-between;
    font-size: 0.82rem;
  }
  .track {
    position: relative;
    height: 0.45rem;
    margin: 0.9rem 0;
    border-radius: 0.25rem;
    background: repeating-linear-gradient(45deg, #a77748, #a77748 3px, #d09d65 3px, #d09d65 6px);
  }
  .midline,
  .marker {
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
  }
  .midline {
    left: 50%;
    width: 0.12rem;
    height: 1.15rem;
    background: #d3c8b7;
  }
  .marker {
    width: 0.9rem;
    height: 0.9rem;
    border: 2px solid #181b23;
    border-radius: 50%;
    background: var(--island-accent);
  }
  .readout strong {
    color: var(--island-accent);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
</style>
