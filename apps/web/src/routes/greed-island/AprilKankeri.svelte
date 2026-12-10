<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  const places = [
    { name: 'Porche', label: 'le porche', action: 'Rejoindre le muret' },
    { name: 'Muret', label: 'le muret', action: 'Rejoindre la caisse' },
    { name: 'Caisse', label: 'la caisse', action: 'Donner un coup de pied à la boîte' },
    { name: 'Boîte de conserve', label: 'la boîte de conserve' },
  ]
  const patrol = [1, 2, 1, 3, 2]
  const checkpoint = contestCheckpoint('april')
  const saved = checkpoint.saved
  let position = $state(saved?.position ?? 0)
  let turn = $state(saved?.turn ?? 0)
  let caught = $state(saved?.caught ?? false)
  let advanceButton = $state<HTMLButtonElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let watched = $derived(patrol[turn % patrol.length])
  let won = $derived(position === places.length - 1)

  async function advance() {
    if (won || caught) return

    if (watched === position + 1) caught = true
    else position += 1
    turn += 1

    if (won) onWin()
    await tick()
    if (won) rewardButton?.focus()
    else if (caught) retryButton?.focus()
  }

  async function retry() {
    position = 0
    turn = 0
    caught = false
    await tick()
    advanceButton?.focus()
  }
  $effect(() => checkpoint.write({ position, turn, caught }))
</script>

<span class="island-marker">15 avril · Concours d’Antokiba</span>
<h2>Jeu de la boîte de conserve (kankeri)</h2>
<p class="provenance">
  Le kankeri et son prix figurent sur le panneau de l’anime de 2011. Le parcours et les règles de
  cette manche sont propres à la démo.
</p>
<p>
  Va d’abri en abri et donne un coup de pied à la boîte. Le guetteur change de direction après
  chaque action. Attends si ton prochain passage est surveillé.
</p>

<ol class="kankeri-map" aria-label="Parcours jusqu’à la boîte">
  {#each places as place, index (place.name)}
    <li
      class:watched={index === watched && !won && !caught}
      aria-current={index === position ? 'location' : undefined}
    >
      <strong>{place.name}</strong>
      {#if index === position}<span>Tu es ici</span>{/if}
      {#if index === watched && !won && !caught}<span>Sous surveillance</span>{/if}
    </li>
  {/each}
</ol>

<div role="status">
  {#if won}
    <p>Victoire · Livre de vie obtenu. La carte nº 093 a rejoint ton classeur.</p>
  {:else if caught}
    <p>Repéré ! Le guetteur t’a vu te diriger vers {places[position + 1].label}.</p>
  {:else}
    <p>Le guetteur surveille {places[watched].label}.</p>
  {/if}
</div>

<div class="kankeri-actions">
  {#if won}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir le Livre de vie dans le classeur</button
    >
  {:else if caught}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter le kankeri</button
    >
  {:else}
    <button class="island-primary" bind:this={advanceButton} onclick={advance}
      >{places[position].action}</button
    >
    <button class="island-primary" onclick={() => (turn += 1)}>Attendre à couvert</button>
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .kankeri-map {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.35rem;
    padding: 0;
    margin: 0.75rem 0;
    list-style: none;
  }
  .kankeri-map li {
    display: grid;
    align-content: start;
    gap: 0.2rem;
    min-height: 3.8rem;
    padding: 0.35rem;
    border: 1px solid #aa947c;
    border-radius: 0.35rem;
    background: #30272a;
    font-size: 0.78rem;
    line-height: 1.15;
    overflow-wrap: anywhere;
  }
  .kankeri-map [aria-current] {
    border-color: var(--island-accent);
    color: var(--island-accent);
  }
  .kankeri-map .watched {
    border-color: #efad99;
    color: #ffd1c2;
  }
  .kankeri-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  @media (max-width: 24rem) {
    .kankeri-map {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
