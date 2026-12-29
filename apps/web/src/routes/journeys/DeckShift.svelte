<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { Stage } from './journeyReader'
  import { move, mix } from './motion'
  import Departure from './Departure.svelte'
  let { stage }: { stage: Stage } = $props()
  // Vertical coordinates in the 1000 × 600 Ship section.
  const floor = [0, 199.55, 276.66, 356.18, 432.09, 508]
  let prior = 0
  let change = $state<{ from: number; to: number; t: number }>()
  $effect(() => {
    const to = Number(stage.map.match(/tier=tier-([1-5])/)?.[1] ?? 0)
    const from = prior
    prior = to
    change = undefined
    if (!from || !to || from === to) return
    return move(1100, (t) => {
      change = t === 1 ? undefined : { from, to, t }
    })
  })
</script>

{#if change}
  <div class="transfer" aria-hidden="true" style:opacity={Math.min(1, (1 - change.t) * 4)}>
    <div class="section">
      <Departure mini />
      <div
        class="deck"
        style:top={mix(floor[change.from], floor[change.to], change.t) / 6 + '%'}
      ></div>
    </div>
    <span>{$locale === 'fr' ? 'Pont' : 'Tier'} {change.from} → {change.to}</span>
  </div>
{/if}

<style>
  .transfer,
  .section {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
  }
  .transfer {
    background: #0b1c25;
    z-index: 3;
  }
  .section {
    margin: auto;
    width: min(100%, 100cqh * 1.6667);
    height: auto;
    max-height: 100%;
    aspect-ratio: 5 / 3;
    display: block;
  }
  .deck {
    position: absolute;
    left: 25%;
    width: 50%;
    height: 2px;
    background: #ffe69c;
    box-shadow: 0 0 12px #f1c97f;
  }
  span {
    position: absolute;
    bottom: 6%;
    color: #ffe49e;
    font: 500 0.9rem var(--font-mono);
    padding: 0.35rem 0.7rem;
    border-radius: 0.32rem;
    background: #07141af0;
  }
</style>
