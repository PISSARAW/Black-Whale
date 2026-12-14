<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  const figures = [
    { name: 'Grande coupelle', open: 0.62, close: 0.8 },
    { name: 'Petite coupelle', open: 0.68, close: 0.84 },
    { name: 'Pointe', open: 0.74, close: 0.88 },
  ]
  const flightTime = 2000
  const maxMisses = 3
  const checkpoint = contestCheckpoint('october')
  const saved = checkpoint.saved
  let hits = $state(saved?.hits ?? 0)
  let misses = $state(saved?.misses ?? 0)
  let flying = $state(false)
  let stepped = $state(saved?.stepped ?? false)
  let progress = $state(0)
  let message = $state(saved?.message ?? '')
  let launchButton = $state<HTMLButtonElement>()
  let catchButton = $state<HTMLButtonElement>()
  let stepButton = $state<HTMLButtonElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let frame: number | undefined
  let startedAt = 0
  let stepIndex = 0
  let figure = $derived(figures[Math.min(hits, figures.length - 1)])
  let inWindow = $derived(flying && progress >= figure.open && progress <= figure.close)
  let won = $derived(hits === figures.length)
  let lost = $derived(misses === maxMisses)

  onMount(() => {
    if (saved) return
    stepped = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  function stopFrame() {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
  }

  onDestroy(stopFrame)

  async function finishShot(caught: boolean, feedback: string) {
    if (!flying) return

    stopFrame()
    flying = false
    message = feedback
    if (caught) hits += 1
    else misses += 1
    if (won) onWin()

    await tick()
    if (won) rewardButton?.focus()
    else if (lost) retryButton?.focus()
    else launchButton?.focus()
  }

  function animate() {
    progress = Math.min(1, (performance.now() - startedAt) / flightTime)
    if (progress === 1) void finishShot(false, 'La boule a terminé sa chute.')
    else frame = requestAnimationFrame(animate)
  }

  async function launch() {
    if (flying || won || lost) return

    flying = true
    progress = 0
    stepIndex = 0
    message = ''
    startedAt = performance.now()
    if (!stepped) frame = requestAnimationFrame(animate)

    await tick()
    if (stepped) stepButton?.focus()
    else catchButton?.focus()
  }

  function advanceFlight() {
    if (!flying || !stepped) return

    const steps = [0.35, 0.52, (figure.open + figure.close) / 2, 0.95, 1]
    progress = steps[stepIndex]
    stepIndex += 1
    if (progress === 1) void finishShot(false, 'La boule a terminé sa chute.')
  }

  function catchBall() {
    if (!flying) return

    const at = stepped ? progress : (performance.now() - startedAt) / flightTime
    if (at < figure.open)
      void finishShot(false, 'Trop tôt. La boule n’a pas atteint la zone de prise.')
    else if (at > figure.close)
      void finishShot(false, 'Trop tard. La boule a dépassé la zone de prise.')
    else void finishShot(true, `Prise réussie · ${figure.name}.`)
  }

  async function retry() {
    hits = 0
    misses = 0
    progress = 0
    message = ''
    await tick()
    launchButton?.focus()
  }
  $effect(() => checkpoint.write({ hits, misses, stepped, message }))
</script>

<span class="island-marker">15 octobre · Concours d’Antokiba</span>
<h2>Bilboquet japonais (kendama)</h2>
<p class="provenance">
  Le kendama et son prix figurent sur le panneau de l’anime de 2011. Les trois prises et leurs
  fenêtres de rattrapage sont propres à la démo.
</p>
<p>
  Lance la boule et rattrape-la quand elle traverse la zone de prise au retour. Trois prises
  réussies avant trois ratés te donnent la victoire.
</p>

<div class="kendama-board">
  <div class="kendama-track" aria-hidden="true">
    <span
      class="catch-zone"
      style:left={figure.open * 100 + '%'}
      style:width={(figure.close - figure.open) * 100 + '%'}
    ></span>
    <span class="kendama-ball" style:left={progress * 100 + '%'}></span>
  </div>
  <div role="status">
    <strong>Prises {hits} / {figures.length} · Ratés {misses} / {maxMisses}</strong>
    {#if message}<p>{message}</p>{/if}
    {#if won}
      <p>Victoire · Sauterelles de perle obtenues. La carte nº 052 a rejoint ton classeur.</p>
    {:else if lost}
      <p>Défaite. Tes trois essais manqués mettent fin à la manche.</p>
    {:else}
      <p>Figure · {figure.name}</p>
      {#if flying}
        <p id="kendama-cue">
          {#if inWindow}Rattrape maintenant !
          {:else if progress > figure.close}La boule a dépassé la zone.
          {:else if progress >= 0.5}La boule redescend.
          {:else}La boule monte.{/if}
        </p>
      {/if}
    {/if}
  </div>
</div>

{#if !won && !lost}
  <label class="kendama-tempo"
    ><input type="checkbox" bind:checked={stepped} disabled={flying} /> Tempo par étapes</label
  >
{/if}

<div class="kendama-actions">
  {#if won}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir les Sauterelles dans le classeur</button
    >
  {:else if lost}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter le kendama</button
    >
  {:else if flying}
    {#if stepped}
      <button class="island-quiet" bind:this={stepButton} onclick={advanceFlight}
        >Avancer la trajectoire</button
      >
    {/if}
    <button
      class="island-primary"
      bind:this={catchButton}
      aria-describedby="kendama-cue"
      onclick={catchBall}>Rattraper la boule</button
    >
  {:else}
    <button class="island-primary" bind:this={launchButton} onclick={launch}>Lancer la boule</button
    >
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .kendama-board {
    margin: 0.75rem 0;
    padding: 0.75rem 0.9rem;
    border: 1px solid #aa947c;
    border-radius: 0.45rem;
    background: #30272a;
  }
  .kendama-track {
    position: relative;
    height: 0.7rem;
    margin: 0.25rem 0 0.8rem;
    border: 1px solid #aa947c;
    border-radius: 0.25rem;
    background: #181b23;
  }
  .catch-zone {
    position: absolute;
    top: 0;
    bottom: 0;
    background: #88b37b;
  }
  .kendama-ball {
    position: absolute;
    top: 50%;
    width: 0.9rem;
    height: 0.9rem;
    transform: translate(-50%, -50%);
    border: 2px solid #30272a;
    border-radius: 50%;
    background: var(--island-accent);
  }
  .kendama-board strong {
    color: var(--island-accent);
  }
  .kendama-actions,
  .kendama-tempo {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.7rem;
  }
  .kendama-tempo {
    align-items: center;
    width: fit-content;
    margin-bottom: 0.3rem;
  }
</style>
