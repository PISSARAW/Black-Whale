<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  type Point = { x: number; y: number }

  const size = 5
  const maxSteps = 8
  const start = { x: 1, y: 3 }
  const melon = { x: 3, y: 1 }
  const directions = [
    { label: 'Faire un pas en avant', dx: 0, dy: -1 },
    { label: 'Faire un pas à gauche', dx: -1, dy: 0 },
    { label: 'Faire un pas à droite', dx: 1, dy: 0 },
    { label: 'Faire un pas en arrière', dx: 0, dy: 1 },
  ]

  const checkpoint = contestCheckpoint('july')
  const saved = checkpoint.saved
  let position = $state<Point>(saved ? { x: saved.x, y: saved.y } : { ...start })
  let steps = $state(saved?.steps ?? maxSteps)
  let outcome = $state<'playing' | 'miss' | 'win'>(saved?.outcome ?? 'playing')
  let strikeButton = $state<HTMLButtonElement>()
  let stepActions = $state<HTMLDivElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let aligned = $derived(position.x === melon.x && position.y === melon.y)
  let hint = $derived(guideHint(position))

  function guideHint(point: Point) {
    if (point.x === melon.x && point.y === melon.y) return 'Tu es à portée. Tu peux frapper !'

    const horizontal = point.x < melon.x ? 'à droite' : 'à gauche'
    const vertical = point.y > melon.y ? 'en avant' : 'en arrière'
    const directions = [
      point.x === melon.x ? '' : horizontal,
      point.y === melon.y ? '' : vertical,
    ].filter(Boolean)

    return `Encore ${directions.join(' et ')}.`
  }

  function canStep(dx: number, dy: number) {
    const x = position.x + dx
    const y = position.y + dy
    return steps > 0 && x >= 0 && x < size && y >= 0 && y < size
  }

  async function step(dx: number, dy: number) {
    if (outcome !== 'playing' || !canStep(dx, dy)) return

    position = { x: position.x + dx, y: position.y + dy }
    steps -= 1
    if (steps === 0) {
      await tick()
      strikeButton?.focus()
    }
  }

  async function strike() {
    if (outcome !== 'playing') return

    outcome = aligned ? 'win' : 'miss'
    if (outcome === 'win') onWin()
    await tick()
    if (outcome === 'win') rewardButton?.focus()
    else retryButton?.focus()
  }

  async function retry() {
    position = { ...start }
    steps = maxSteps
    outcome = 'playing'
    await tick()
    stepActions?.querySelector('button')?.focus()
  }
  $effect(() => checkpoint.write({ x: position.x, y: position.y, steps, outcome }))
</script>

<span class="island-marker">15 juillet · Concours d’Antokiba</span>
<h2>Casse-pastèque (suikawari)</h2>
<p class="provenance">
  Le suikawari et son prix figurent sur le panneau de l’anime de 2011. Le parcours et les règles de
  cette manche sont propres à la démo.
</p>
<p>
  Tu as les yeux bandés. Écoute ton guide pour trouver la pastèque en huit pas maximum. Tu n’as
  droit qu’à un coup.
</p>

<div class="suikawari-board">
  <div class="footprint-grid" aria-hidden="true">
    <span class="player-dot" style:grid-column={position.x + 1} style:grid-row={position.y + 1}
    ></span>
    {#if outcome !== 'playing'}
      <span class="melon-dot" style:grid-column={melon.x + 1} style:grid-row={melon.y + 1}></span>
    {/if}
  </div>
  <div role="status">
    {#if outcome === 'win'}
      <strong>Victoire · Horloge d’humeur obtenue</strong>
      <p>La pastèque se fend. La carte nº 020 a rejoint ton classeur.</p>
    {:else if outcome === 'miss'}
      <strong>Pastèque manquée</strong>
      <p>Ton coup touche le sable. Tu peux reprendre l’épreuve.</p>
    {:else}
      <strong>Ton guide</strong>
      <p>{hint}</p>
      <p>Pas restants {steps} / {maxSteps}</p>
    {/if}
  </div>
</div>

<div class="suikawari-actions">
  {#if outcome === 'win'}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir l’Horloge dans le classeur</button
    >
  {:else if outcome === 'miss'}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter le casse-pastèque</button
    >
  {:else}
    <div
      class="step-actions"
      role="group"
      aria-label="Déplacements du casse-pastèque"
      bind:this={stepActions}
    >
      {#each directions as direction (direction.label)}
        <button
          class="island-quiet"
          onclick={() => step(direction.dx, direction.dy)}
          disabled={!canStep(direction.dx, direction.dy)}
        >
          {direction.label}
        </button>
      {/each}
    </div>
    <button class="island-primary" bind:this={strikeButton} onclick={strike}
      >Frapper la pastèque</button
    >
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .suikawari-board {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 0.65rem;
    margin: 0.75rem 0;
    border: 1px solid #aa947c;
    border-radius: 0.45rem;
    background: #30272a;
  }
  .suikawari-board strong {
    color: var(--island-accent);
  }
  .footprint-grid {
    flex: none;
    display: grid;
    grid-template: repeat(5, 1fr) / repeat(5, 1fr);
    width: clamp(4.5rem, 19vw, 6rem);
    aspect-ratio: 1;
    border: 1px solid #aa947c;
    background-image:
      linear-gradient(to right, #aa947c70 1px, transparent 1px),
      linear-gradient(to bottom, #aa947c70 1px, transparent 1px);
    background-size: 20% 20%;
  }
  .player-dot,
  .melon-dot {
    place-self: center;
    width: 65%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--island-accent);
  }
  .melon-dot {
    background: #88b37b;
  }
  .suikawari-actions,
  .step-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.55rem;
  }
  .step-actions {
    flex-basis: 100%;
  }
</style>
