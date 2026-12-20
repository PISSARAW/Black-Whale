<script lang="ts">
  import type { Heading } from './viewer'
  import { names } from './placeNames'
  import { LOCATIONS as places } from '../../../../demos/sarasa/meteor-city/locations'
  let { fr, signs, travel }: { fr: boolean; signs: Heading[]; travel: (id: string) => void } =
    $props()
  const grave = $derived(fr ? 'Tombe de Salassa' : 'Sarasa’s grave')
  const pin = $derived(signs.find((s) => s.pin)?.pin)
  const short: Record<string, string> = {
    quartier: 'Quartier',
    abords: 'Parvis',
    eglise: 'Église',
    foret: 'Forêt',
    decharge: 'Décharge',
    audiovisuel: 'Audiovisuel',
    repetition: 'Répétition',
    'vallee-brumeuse': 'Vallée',
    decombres: 'Décombres',
  }
</script>

{#if pin}
  <button
    class="memorial"
    style:left={pin.left + '%'}
    style:top={pin.top + '%'}
    onclick={() => travel('cimetiere')}>{grave}</button
  >
{/if}
<div class="signs">
  {#each signs.filter((item) => !item.landmark || item.distance > 0) as sign (sign.to)}
    <button
      onclick={() => travel(sign.to)}
      title={fr ? 'Suivre ce chemin avec ↑' : 'Hold ↑ to follow this path'}
    >
      <span style:transform={'rotate(' + sign.angle + 'rad)'}>↑</span>
      {sign.landmark
        ? grave
        : fr
          ? (short[sign.to] ?? places.find((p) => p.id === sign.to)?.label)
          : names[sign.to]}
      <small>{sign.distance} m</small>
    </button>
  {/each}
</div>

<style>
  .memorial {
    position: absolute;
    transform: translate(-50%, -100%);
    border-radius: 0.4rem;
    padding: 0.4rem 0.65rem;
    font: 600 0.84rem var(--font-body, sans-serif);
    color: #ffe8a4;
    border-color: #efcf7899;
    background: #13140fee;
    white-space: nowrap;
  }
  .memorial::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 100%;
    border: 0.36rem solid transparent;
    border-top-color: #efcf78;
  }
  .signs {
    position: absolute;
    bottom: 4.7rem;
    left: 0.5rem;
    right: 0.5rem;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.32rem;
    pointer-events: none;
  }
  .signs button {
    pointer-events: auto;
    background: #0a1015e8;
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0 0.65rem;
    font-size: 0.84rem;
    min-height: 34px;
    height: auto;
  }
  .signs span {
    color: var(--gold, #ffd700);
    font-size: 1.2rem;
    line-height: 1;
  }
  .signs small {
    color: #d8d5c6;
  }
  button {
    color: inherit;
    cursor: pointer;
    border: 1px solid #ffffff38;
    border-radius: 6px;
  }
  button:hover,
  button:focus-visible {
    border-color: var(--accent-gold);
  }
  @media (max-width: 520px) {
    .signs button {
      font-size: 0.77rem;
      padding: 0 0.4rem;
      gap: 0.22rem;
    }
  }
</style>
