<script lang="ts">
  import { tick } from 'svelte'
  import { contestCheckpoint } from './contestCheckpoint'

  let { onWin, onBook, onLeave }: { onWin: () => void; onBook: () => void; onLeave: () => void } =
    $props()

  const problems = [
    { prompt: '8 + 7', answer: 15 },
    { prompt: '46 − 18', answer: 28 },
    { prompt: '24 + 39', answer: 63 },
  ]
  const lowerBeads = [1, 2, 3, 4]
  const maxMistakes = 3

  function makeRods(tens = 0, units = 0) {
    return [
      { label: 'Dizaines', upper: tens >= 5, lower: tens % 5 },
      { label: 'Unités', upper: units >= 5, lower: units % 5 },
    ]
  }

  const checkpoint = contestCheckpoint('november')
  const saved = checkpoint.saved
  let rods = $state(makeRods(saved?.tens, saved?.units))
  let solved = $state(saved?.solved ?? 0)
  let mistakes = $state(saved?.mistakes ?? 0)
  let feedback = $state(saved?.feedback ?? '')
  let board = $state<HTMLDivElement>()
  let retryButton = $state<HTMLButtonElement>()
  let rewardButton = $state<HTMLButtonElement>()
  let value = $derived(
    rods.reduce((total, rod) => total * 10 + Number(rod.upper) * 5 + rod.lower, 0),
  )
  let won = $derived(solved === problems.length)
  let lost = $derived(mistakes === maxMistakes)

  async function submitAnswer() {
    if (won || lost) return

    if (value === problems[solved].answer) {
      solved += 1
      rods = makeRods()
      feedback = 'Résultat correct. Le boulier revient à zéro.'
    } else {
      mistakes += 1
      feedback = 'Résultat incorrect. Vérifie la valeur des deux tiges et ajuste les perles.'
    }

    if (won) onWin()
    await tick()
    focusAfterTurn()
  }

  function focusAfterTurn() {
    if (won) rewardButton?.focus()
    else if (lost) retryButton?.focus()
    else board?.querySelector('button')?.focus()
  }

  async function retry() {
    solved = 0
    mistakes = 0
    feedback = ''
    rods = makeRods()
    await tick()
    board?.querySelector('button')?.focus()
  }
  $effect(() =>
    checkpoint.write({
      tens: Math.floor(value / 10),
      units: value % 10,
      solved,
      mistakes,
      feedback,
    }),
  )
</script>

<span class="island-marker">15 novembre · Concours d’Antokiba</span>
<h2>Calcul au boulier (soroban)</h2>
<p class="provenance">
  Le soroban et son prix figurent sur le panneau de l’anime de 2011. Les calculs de cette manche
  sont propres à la démo.
</p>
<p>
  Résous trois calculs avant de faire trois erreurs. Sur chaque tige, la perle du haut vaut 5 et
  chacune des perles du bas vaut 1. Seules les perles rapprochées de la barre comptent.
</p>

<div class="soroban-readout" role="status">
  <strong>Calculs réussis {solved} / {problems.length} · Erreurs {mistakes} / {maxMistakes}</strong>
  {#if won}
    <p>Victoire · Questionnaire universel obtenu. La carte nº 034 a rejoint ton classeur.</p>
  {:else if lost}
    <p>Trois erreurs. La manche est terminée.</p>
  {:else}
    {#if feedback}<p>{feedback}</p>{/if}
    <p class="soroban-problem">{problems[solved].prompt} = ?</p>
    <p>Valeur du boulier <strong>{value}</strong></p>
  {/if}
</div>

{#if !won && !lost}
  <div class="soroban-frame" role="group" aria-label="Boulier à deux tiges" bind:this={board}>
    {#each rods as rod (rod.label)}
      <div class="soroban-rod">
        <strong>{rod.label}</strong>
        <button
          class="bead upper"
          aria-label={`${rod.label}, perle de cinq`}
          aria-pressed={rod.upper}
          onclick={() => (rod.upper = !rod.upper)}><span>5</span></button
        >
        <span class="soroban-bar" aria-hidden="true"></span>
        {#each lowerBeads as bead (bead)}
          <button
            class="bead lower"
            aria-label={`${rod.label}, perle du bas ${bead}`}
            aria-pressed={rod.lower >= bead}
            onclick={() => (rod.lower = rod.lower >= bead ? bead - 1 : bead)}><span>1</span></button
          >
        {/each}
      </div>
    {/each}
  </div>
{/if}

<div class="soroban-actions">
  {#if won}
    <button class="island-primary" bind:this={rewardButton} onclick={onBook}
      >Voir le Questionnaire dans le classeur</button
    >
  {:else if lost}
    <button class="island-primary" bind:this={retryButton} onclick={retry}
      >Retenter le calcul au boulier</button
    >
  {:else}
    <button class="island-primary" onclick={submitAnswer}>Valider le résultat</button>
    <button class="island-quiet" onclick={() => (rods = makeRods())}
      >Remettre le boulier à zéro</button
    >
  {/if}
  <button class="island-quiet" onclick={onLeave}>Retour au panneau des concours</button>
</div>

<style>
  .provenance {
    font-size: 0.82rem;
  }
  .soroban-readout {
    margin: 0.7rem 0;
  }
  .soroban-readout strong {
    color: var(--island-accent);
  }
  .soroban-readout .soroban-problem {
    color: var(--island-ink);
    font-size: 1.35rem;
    font-weight: 650;
  }
  .soroban-frame {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-width: 17rem;
    margin-bottom: 0.65rem;
    padding: 0.55rem 0.6rem;
    border: 1px solid #aa947c;
    border-radius: 0.45rem;
    background: #30272a;
  }
  .soroban-rod {
    display: grid;
    justify-items: center;
    background: linear-gradient(90deg, transparent 49%, #a47853 49% 51%, transparent 51%);
  }
  .soroban-rod > strong {
    width: 100%;
    padding-bottom: 0.25rem;
    text-align: center;
    background: #30272a;
  }
  .soroban-bar {
    width: 100%;
    height: 0.32rem;
    background: #b3875b;
  }
  .bead {
    display: grid;
    place-items: center;
    width: 88%;
    min-height: 2.35rem;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }
  .bead span {
    display: grid;
    place-items: center;
    width: min(100%, 3.5rem);
    height: 1.45rem;
    border: 1px solid #bc9781;
    border-radius: 45%;
    background: #664333;
    color: #fff3de;
  }
  .bead.upper span {
    transform: translateY(-0.25rem);
  }
  .bead.lower span {
    transform: translateY(0.25rem);
  }
  .bead[aria-pressed='true'] span {
    background: var(--island-accent);
    color: #242025;
  }
  .bead.upper[aria-pressed='true'] span {
    transform: translateY(0.25rem);
  }
  .bead.lower[aria-pressed='true'] span {
    transform: translateY(-0.25rem);
  }
  .soroban-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.7rem;
  }
</style>
