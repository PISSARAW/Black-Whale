<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { CombatState, CombatAction } from '$lib/combat/types'
  import type { Ship } from '$lib/tour/blueprint'
  import type { Space } from '@black-whale/scene-kit/tour/types'
  import { recommendedExit } from '$lib/arena/objectives'
  import { roomAt } from '$lib/arena/pursuitMap'
  let {
    game,
    send,
    nameOf,
    ship,
  }: {
    game: CombatState
    send: (action: CombatAction) => boolean
    nameOf: (space: Space | undefined) => string
    ship: Ship
  } = $props()
  const map = $derived(game.terrain.pursuit!)
  const current = $derived(roomAt(map, game.player.position))
  const suggested = $derived(game.objective?.id === 'escape' ? recommendedExit(map, current) : null)
  const exits = $derived(map.passages.filter((d) => d.from === current))
  const destination = $derived(game.pursuit?.destination)
  const fr = $derived($locale === 'fr')
  let blocked = $state(false)
  function go(id: string | null) {
    blocked = !send({ type: 'PURSUE', side: 'player', destination: id })
  }
</script>

<aside class="pursuit" aria-label={fr ? 'Poursuite' : 'Chase'} data-room={current}>
  <small>{fr ? 'Poursuite' : 'Chase'} · 1-C</small>
  <strong aria-live="polite">{nameOf(ship.spaces.get(current ?? ''))}</strong>
  {#if destination}
    <span>→ {nameOf(ship.spaces.get(destination))}</span>
    <button onclick={() => go(null)}>{fr ? 'Arrêter la course' : 'Stop running'}</button>
  {:else}
    {#each exits as exit (exit.to)}
      <button class:recommended={exit.to === suggested} onclick={() => go(exit.to)}
        >{exit.to === suggested ? '★' : '→'} {nameOf(ship.spaces.get(exit.to))}</button
      >
    {/each}
  {/if}
  {#if blocked}<span
      >{fr
        ? 'Passage bloqué. Rapproche-toi de la porte.'
        : 'Route blocked. Move closer to the door.'}</span
    >{/if}
</aside>

<style>
  .pursuit {
    display: grid;
    position: absolute;
    z-index: 38;
    right: 0.8rem;
    top: max(10rem, 34%);
    background: #07131df2;
    color: white;
    gap: 0.32rem;
    border: 1px solid #e6ca8544;
    border-radius: 0.5rem;
    padding: 0.5rem;
    max-width: min(14rem, 40vw);
    max-height: 42%;
    overflow: auto;
    font: 600 0.76rem system-ui;
    pointer-events: auto;
  }
  small {
    color: #f7d880;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
  button.recommended {
    background: #ffda61;
    color: #0a1922;
    font-weight: 800;
  }
  button {
    background: #20303f;
    border: 1px solid #ffffff30;
    color: #f4f8ff;
    text-align: left;
    border-radius: 0.3rem;
    cursor: pointer;
    padding: 0.4rem;
    min-height: 2.45rem;
  }
  button:hover,
  button:focus-visible {
    background: #f7d880;
    color: #111927;
  }
  @media (max-width: 700px) {
    .pursuit {
      right: 0.35rem;
      top: max(11rem, 28%);
      max-height: 35%;
    }
    button {
      min-height: 44px;
    }
  }
</style>
