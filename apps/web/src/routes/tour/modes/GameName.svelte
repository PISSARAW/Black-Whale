<script lang="ts">
  import type { Game } from '$lib/games/catalog'
  let { game, compact = false }: { game: Game; compact?: boolean } = $props()
</script>

<span class="wordmark" data-game={game.id} class:compact>
  {#if game.id === 'clash'}
    <span class="over">Black Whale</span>Clash
  {:else if game.id === 'island'}
    Greed <span>Island</span>
  {:else if game.id === 'reconstruction'}
    {#each game.title.split(' ') as word (word)}<span>{word}</span>{/each}
  {:else}
    {game.title}
  {/if}
</span>

<style>
  .wordmark {
    display: block;
    width: fit-content;
    max-width: 100%;
    color: #fff9e9;
    font: 700 clamp(3.8rem, 6.8vw, 7.15rem)/0.98 var(--font-condensed);
    letter-spacing: -0.032em;
    text-transform: uppercase;
    text-wrap: balance;
  }
  .wordmark[data-game='free'],
  .wordmark[data-game='island'],
  .wordmark[data-game='morena'],
  .wordmark[data-game='strategy'] {
    font-family: Georgia, 'Times New Roman', serif;
    font-size: clamp(3.2rem, 5.9vw, 6.5rem);
    letter-spacing: -0.059em;
    text-transform: none;
  }
  .wordmark[data-game='free'] {
    font-weight: normal;
    font-size: clamp(4.5rem, min(7.4vw, 11.4svh), 8.5rem);
    letter-spacing: -0.05em;
    word-spacing: 0.04em;
  }
  .wordmark[data-game='arena'],
  .wordmark[data-game='clash'] {
    font-weight: 700;
    letter-spacing: -0.045em;
    transform: skewX(-11deg);
    transform-origin: bottom left;
    font-size: clamp(5rem, min(8vw, 11.8svh), 9rem);
    line-height: 0.83;
    text-shadow: 0.027em 0.032em #b43720;
  }
  .wordmark[data-game='clash'] {
    color: #ffdc6b;
    text-shadow: 0.035em 0.035em #a73d7e;
  }
  .over {
    display: block;
    color: white;
    letter-spacing: 0.13em;
    font-size: 0.23em;
    line-height: 1.35;
    text-align: center;
    text-shadow: none;
  }
  .wordmark[data-game='infiltration'] {
    letter-spacing: 0.04em;
    font-weight: 600;
  }
  .wordmark[data-game='reconstruction'] {
    font-size: clamp(3.1rem, min(5.3vw, 7.5svh), 6rem);
  }
  .wordmark[data-game='reconstruction'] span {
    display: block;
  }
  .wordmark[data-game='morena'] {
    text-transform: uppercase;
    letter-spacing: -0.03em;
  }
  .wordmark[data-game='meteor'] {
    letter-spacing: -0.01em;
    transform: scaleY(1.13);
  }
  .wordmark[data-game='hunt'] {
    font-style: italic;
    letter-spacing: 0.03em;
  }
  .wordmark.compact {
    width: 100%;
    text-align: center;
    letter-spacing: -0.025em;
    font-size: 20cqw;
    line-height: 0.94;
  }
  .wordmark.compact[data-game='free'] {
    font-size: 17.2cqw;
    letter-spacing: -0.062em;
    font-weight: bold;
  }
  .wordmark.compact[data-game='clash'],
  .wordmark.compact[data-game='arena'] {
    font-size: 33cqw;
    transform-origin: center;
    line-height: 0.85;
    -webkit-text-stroke: 0.013em currentColor;
  }
  .compact[data-game='clash'] .over {
    font-size: 0.25em;
    letter-spacing: 0.18em;
    -webkit-text-stroke: 0;
  }
  .wordmark.compact[data-game='island'] {
    font-size: 20.8cqw;
    line-height: 0.82;
    letter-spacing: -0.058em;
    color: #ffe5a0;
  }
  .compact[data-game='island'] span {
    display: block;
  }
  .wordmark.compact[data-game='infiltration'] {
    font-size: 16.5cqw;
    letter-spacing: 0.02em;
  }
  .wordmark.compact[data-game='investigation'] {
    font-size: 15.5cqw;
  }
  .wordmark.compact[data-game='morena'] {
    font-size: 16cqw;
    color: #ffddbc;
  }
  .wordmark.compact[data-game='meteor'] {
    font-size: 18.8cqw;
    letter-spacing: 0;
    color: #ffcb90;
  }
  .wordmark.compact[data-game='reconstruction'] {
    font-size: 12.3cqw;
    line-height: 1.05;
    letter-spacing: 0.015em;
  }
  .wordmark.compact[data-game='hunt'] {
    font-size: 26cqw;
    color: #dcff99;
  }
  .wordmark.compact[data-game='strategy'] {
    font-size: 20cqw;
    color: #ffdf9a;
  }
  @media (max-width: 760px) {
    .wordmark:not(.compact) {
      font-size: min(12vw, 4rem);
    }
    .wordmark[data-game='free']:not(.compact) {
      font-size: min(15.7vw, 5.3rem);
    }
    .wordmark[data-game='clash']:not(.compact),
    .wordmark[data-game='arena']:not(.compact) {
      font-size: min(17vw, 5rem);
    }
    .wordmark[data-game='reconstruction']:not(.compact) {
      font-size: min(10.5vw, 3rem);
    }
  }
</style>
