<script lang="ts">
  import { VICTORY_TITLES } from '$lib/fighting/victory/catalogue'
  import { BASHO_TIMING } from '$lib/fighting/victory/bashoTrack'
  import { LYNCH_TIMING } from '$lib/fighting/victory/lynchTiming'
  import { PHINKS_VERDICT } from '$lib/fighting/victory/phinksTiming'
  import type { VictoryFilmFighter } from '$lib/fighting/victory/victoryFilmFighters'

  export let elapsed: number
  export let language: 'fr' | 'en'
  export let fighter: VictoryFilmFighter

  const verdictAt: Record<VictoryFilmFighter, number> = {
    phinks: PHINKS_VERDICT / 60,
    franklin: 7,
    lynch: LYNCH_TIMING.verdict / 60,
    basho: BASHO_TIMING.verdict / 60,
  }
</script>

{#if elapsed >= verdictAt[fighter]}
  <div
    class:signature={fighter === 'basho' || fighter === 'lynch'}
    class="film-verdict"
    data-phinks-verdict={fighter === 'phinks' ? '' : undefined}
  >
    <strong>FATALITY</strong>
    {#if fighter === 'basho'}<b>BASHO WINS</b>{:else if fighter === 'lynch'}<b>LYNCH WINS</b>{/if}
    <span>{VICTORY_TITLES[fighter][language === 'fr' ? 0 : 1]}</span>
  </div>
{/if}

<style>
  .film-verdict {
    position: absolute;
    top: 42%;
    left: 6%;
    z-index: 3;
    display: grid;
    gap: 0.58em;
    pointer-events: none;
    text-shadow:
      0 4px 26px #07090e,
      0 3px 7px #07090e;
    font-size: clamp(1rem, 2.6vw, 3rem);
  }
  strong {
    color: #ffc989;
    font:
      900 1.95em/0.96 Georgia,
      serif;
    letter-spacing: 0.075em;
  }
  span {
    color: #f4e2d2;
    font:
      700 0.39em/1.3 Arial,
      sans-serif;
    letter-spacing: 0.24em;
    text-transform: uppercase;
  }
  .signature strong {
    color: #ef593e;
  }
  .signature b {
    color: #faf4e5;
    font:
      800 0.63em/1.1 Arial,
      sans-serif;
    letter-spacing: 0.2em;
  }
  @media (max-width: 600px) {
    .film-verdict {
      top: auto;
      bottom: 14%;
    }
  }
</style>
