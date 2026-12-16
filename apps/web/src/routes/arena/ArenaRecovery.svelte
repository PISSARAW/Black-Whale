<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { ViewGuard } from '$lib/arena/viewGuard.svelte'
  let { view, recenter }: { view: ViewGuard; recenter: () => void } = $props()
  const fr = $derived($locale === 'fr')
</script>

{#if view.problem}
  <div class="rescue" role="alertdialog" aria-modal="true" aria-labelledby="paused">
    <b id="paused">{fr ? 'Duel en pause' : 'Duel paused'}</b>
    {#if view.problem !== 'pause'}<span
        >{fr
          ? 'Vue interrompue. Le score est conservé.'
          : 'View interrupted. Your score is safe.'}</span
      >{/if}
    <button onclick={recenter}>{fr ? 'Recentrer et reprendre' : 'Recenter and resume'}</button>
  </div>
{:else if view.ready}
  <button
    class="reset"
    onclick={recenter}
    aria-label={fr ? 'Recentrer la caméra' : 'Recenter camera'}>◎</button
  >
{/if}

<style>
  .rescue {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    align-content: center;
    gap: 1rem;
    background: #061118ed;
    color: white;
    z-index: 90;
  }
  button {
    background: #ffdf89;
    color: #09171d;
    border: none;
    border-radius: 6px;
    padding: 0.7rem;
    cursor: pointer;
    font-weight: bold;
    pointer-events: auto;
  }
  .reset {
    position: absolute;
    z-index: 12;
    top: 4.7rem;
    left: calc(50% + 5.2rem);
    transform: translateX(-50%);
    background: #09171ddd;
    color: #ffdf89;
    border: 1px solid #ffdf8944;
    font: 1.2rem/1 system-ui;
    padding: 0.3rem 0.5rem;
  }
  @media (max-width: 800px) {
    .reset {
      top: 3.3rem;
    }
  }
</style>
