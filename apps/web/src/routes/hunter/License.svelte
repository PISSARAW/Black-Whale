<script lang="ts">
  import { onMount } from 'svelte'
  import { drawLicense, editions, editionFor, serial, type Edition } from './license'
  export let id: string
  export let alias: string
  export let fr: boolean
  let front: HTMLCanvasElement, reverse: HTMLCanvasElement
  let edition: Edition = '2011'
  let back = false
  let temporary = false
  $: storageKey = 'ebw.license.' + id
  onMount(() => {
    try {
      edition = editionFor(localStorage.getItem(storageKey))
    } catch {
      temporary = true
    }
  })
  $: if (front && reverse) {
    const card = { edition, id, alias }
    drawLicense(front, card, false)
    drawLicense(reverse, card, true)
  }
  function choose(next: Edition) {
    edition = next
    back = false
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      temporary = true
    }
  }
  function download() {
    const link = document.createElement('a')
    link.download = 'hunter-' + edition + (back ? '-verso' : '-recto') + '.png'
    link.href = (back ? reverse : front).toDataURL('image/png')
    link.click()
  }
</script>

<div class="license">
  <div role="group" aria-label={fr ? 'Édition' : 'Edition'}>
    {#each editions as item (item)}
      <button type="button" aria-pressed={edition === item} on:click={() => choose(item)}
        >{item}</button
      >
    {/each}
  </div>
  <button
    class="stage"
    type="button"
    aria-label={fr ? 'Retourner la licence' : 'Flip license'}
    aria-pressed={back}
    on:click={() => (back = !back)}
  >
    <span class:back class:foil={edition !== 'Manga'}>
      <canvas width="1350" height="2190" bind:this={front}></canvas>
      <canvas width="1350" height="2190" bind:this={reverse}></canvas>
    </span>
  </button>
  <output
    >{back ? (fr ? 'Verso' : 'Back') : fr ? 'Recto' : 'Front'} · {serial(id)
      .match(/.{4}/g)
      ?.join(' ')}</output
  >
  <div class="tools">
    <button type="button" on:click={() => (back = !back)}>↻ {fr ? 'Retourner' : 'Flip'}</button>
    <button type="button" on:click={download}>↓ {fr ? 'Exporter' : 'Export'} PNG</button>
  </div>
  {#if back && edition !== '1999'}<small
      >{fr
        ? 'Le verso exporté contient ton pseudo.'
        : 'The exported back includes your alias.'}</small
    >{/if}
  {#if temporary}<small>{fr ? 'Choix temporaire' : 'Temporary selection'}</small>{/if}
</div>

<style>
  .license {
    text-align: center;
    margin: 1rem 0;
  }
  [role='group'],
  .tools {
    display: flex;
    gap: 0.3rem;
    justify-content: center;
    flex-wrap: wrap;
  }
  button {
    cursor: pointer;
    color: var(--text-primary);
    padding: 0.6rem 0.8rem;
    border: 1px solid var(--line-default);
    border-radius: 0.5rem;
  }
  button[aria-pressed='true']:not(.stage) {
    background: var(--accent-gold-bright);
    color: #101518;
  }
  .stage {
    margin: 1.4rem auto;
    scroll-margin-block: 5rem;
    display: block;
    width: min(100%, 244px);
    aspect-ratio: 450/730;
    perspective: 1200px;
    border: none;
    padding: 0;
  }
  span,
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 7.1% / 4.4%;
  }
  span {
    position: relative;
    transform-style: preserve-3d;
    transition: transform 0.55s;
    box-shadow: 0 12px 26px #0007;
  }
  canvas,
  .foil:after {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
  }
  canvas + canvas,
  .back {
    transform: rotateY(180deg);
  }
  .foil:after {
    content: '';
    border-radius: inherit;
    background: linear-gradient(
      115deg,
      transparent 35%,
      #9af6ff30,
      #fff7,
      #ffcdda33,
      transparent 64%
    );
    background-size: 300% 100%;
    background-position: 100%;
    transition: background-position 0.9s;
  }
  .stage:is(:hover, :focus-visible) .foil:after {
    background-position: 0;
  }
  output {
    display: block;
    font: 14px monospace;
    letter-spacing: 0.08em;
    margin-bottom: 0.8rem;
  }
  small {
    display: block;
    color: var(--text-secondary);
    margin-top: 0.7rem;
  }
  @media (prefers-reduced-motion: reduce) {
    span,
    .foil:after {
      transition: none;
    }
  }
</style>
