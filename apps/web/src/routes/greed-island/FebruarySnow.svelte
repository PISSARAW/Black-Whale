<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  const lanes = [
    { name: 'Gauche', action: 'Lancer à gauche' },
    { name: 'Centre', action: 'Lancer au centre' },
    { name: 'Droite', action: 'Lancer à droite' },
  ]
  const exchanges = [
    { exposed: 2, aimed: 0 },
    { exposed: 1, aimed: 1 },
    { exposed: 0, aimed: 2 },
    { exposed: 0, aimed: 0 },
    { exposed: 1, aimed: 2 },
    { exposed: 2, aimed: 1 },
  ]
  const target = 3
  const checkpoint = contestCheckpoint('february')
  const saved = checkpoint.saved
  let round = $state(saved?.round ?? 0)
  let hits = $state(saved?.hits ?? 0)
  let rivalHits = $state(saved?.rivalHits ?? 0)
  let feedback = $state(saved?.feedback ?? '')
  let field = $state<HTMLDivElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let exchange = $derived(exchanges[round % exchanges.length])
  let finished = $derived(hits === target || rivalHits === target)
  let won = $derived(hits === target && rivalHits < target)

  async function throwSnowball(lane: number) {
    if (finished) return

    const hit = lane === exchange.exposed
    const received = lane === exchange.aimed
    hits += Number(hit)
    rivalHits += Number(received)
    feedback = [
      hit ? 'Ta boule de neige touche.' : 'Ton lancer manque sa cible.',
      received ? 'La boule adverse te touche.' : 'Tu évites son lancer.',
    ].join(' ')
    round += 1

    if (won) onWin()
    if (finished) {
      await tick()
      if (won) rewardButton?.focus()
      else retryButton?.focus()
    }
  }

  async function retry() {
    round = 0
    hits = 0
    rivalHits = 0
    feedback = ''
    await tick()
    field?.querySelector('button')?.focus()
  }
  $effect(() => checkpoint.write({ round, hits, rivalHits, feedback }))
</script>

<span class="island-marker">15 février · Concours d’Antokiba</span>
<h2>Bataille de boules de neige</h2>
<p class="provenance">
  Interprétation de l’anime de 2011. La lecture de « yukigatsusen » sur le panneau reste incertaine.
</p>
<p>
  Choisis une voie pour te décaler et lancer au même endroit. Vise la voie où ton adversaire se
  découvre, et évite celle qu’il vise. Trois touches pour gagner.
</p>

<div class="snow-score" role="status">
  <strong>Tes touches {hits} / {target} · Adversaire {rivalHits} / {target}</strong>
  {#if feedback}<p>{feedback}</p>{/if}
  {#if won}
    <p>Victoire · Balance d’or obtenue. La carte nº 011 a rejoint ton classeur.</p>
  {:else if finished}
    <p>
      {hits === rivalHits
        ? 'Égalité. Rejoue pour départager les deux camps.'
        : 'Défaite. Ton adversaire a marqué trois touches.'}
    </p>
  {/if}
</div>

{#if finished}
  {#if won}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir la Balance dans le classeur</button
    >
  {:else}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter la bataille de février</button
    >
  {/if}
{:else}
  <div class="snow-field" role="group" aria-label="Voies de lancer" bind:this={field}>
    {#each lanes as lane, index (lane.name)}
      <div class="snow-lane">
        <strong>{lane.name}</strong>
        <span class="snow-cue">
          {#if exchange.exposed === index}Adversaire à découvert{/if}
          {#if exchange.aimed === index}<span>Lancer adverse</span>{/if}
          {#if exchange.exposed !== index && exchange.aimed !== index}Voie libre{/if}
        </span>
        <button class="island-primary" onclick={() => throwSnowball(index)}>{lane.action}</button>
      </div>
    {/each}
  </div>
{/if}
<button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .snow-score {
    margin: 0.65rem 0;
  }
  .snow-score strong {
    color: var(--island-accent);
  }
  .snow-field {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.35rem;
    margin: 0.75rem 0;
  }
  .snow-lane {
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: 0.25rem;
    padding: 0.4rem;
    border: 1px solid #aeb9ca80;
    border-radius: 0.45rem;
    background: #dce8f1;
    color: #233143;
  }
  .snow-cue {
    display: grid;
    align-content: start;
    font-size: 0.8rem;
    line-height: 1.2;
  }
  .snow-cue > span {
    color: #7d332c;
    font-weight: 650;
  }
  .snow-lane button {
    padding-inline: 0.15rem;
    line-height: 1.2;
  }
</style>
