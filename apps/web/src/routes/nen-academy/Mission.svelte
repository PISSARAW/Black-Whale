<script lang="ts">
  import { mission } from './missions'
  import type { PageData } from './$types'
  export let index: number
  export let fr: boolean
  export let options: PageData['lessons'][number]['groups'][number]
  export let award: (i: number, clean: boolean) => void
  export let back: () => void
  let step = 0,
    missed = false,
    clean = true
  $: script = mission(index, options, fr)
  $: scene = script[step]
  export function attempt(i: number) {
    if (!scene) return
    missed = i !== scene[0]
    if (missed) {
      clean = false
      return
    }
    step++
    if (step === script.length) award(index, clean)
  }
  function reset() {
    step = 0
    missed = false
    clean = true
  }
</script>

<div class="task" aria-live="polite">
  {#if scene}
    <small>Mission · {step + 1}/{script.length}</small>
    <h3>{scene[1]}</h3>
    {#if missed}<p>{scene[2]}</p>{:else}
      <p>{fr ? 'Sélectionne ta réponse sur la scène.' : 'Choose your answer on the scene.'}</p>
    {/if}
  {:else}
    <small
      >✓ {fr ? 'Mission réussie' : 'Mission complete'}{clean
        ? fr
          ? ' · sans indice'
          : ' · unaided'
        : ''}</small
    >
    <h3>{options[script[step - 1][0]].note}</h3>
    <button on:click={reset}>{fr ? 'Rejouer' : 'Replay'}</button>
    <button on:click={back}>{fr ? 'Retour au cours' : 'Back to lesson'}</button>
  {/if}
</div>

<style>
  .task {
    padding-top: 16px;
    border-top: 1px solid var(--line-default);
  }
  h3 {
    margin: 12px 0;
    font-size: clamp(1.05rem, 1.8vw, 1.46rem);
    line-height: 1.45;
  }
  p {
    color: var(--text-secondary);
  }
  button {
    font-weight: 600;
    min-height: 44px;
    color: var(--gold);
    margin-right: 18px;
  }
</style>
