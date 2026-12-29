<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { visibleShorts } from './shorts'
  import { chapterTime, youtubeEmbed } from './youtube'
  import Icon from './Icon.svelte'
  type Short = ReturnType<typeof visibleShorts>[number]
  let { shorts }: { shorts: Short[] } = $props()
  let track: HTMLDivElement
  let dialog: HTMLDialogElement
  let active = $state<Short | null>(null)
  const fr = $derived($locale === 'fr')
  function open(short: Short) {
    active = short
    dialog.showModal()
  }
  function scroll(direction: number) {
    track.scrollBy({
      left: direction * track.clientWidth * 0.85,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
</script>

<section class="short-rail" aria-label="YouTube Shorts">
  <header>
    <h2>Shorts</h2>
    <a class="cinema-text-link" href={$link('/shorts')}>{fr ? 'Tous les Shorts' : 'All Shorts'} ↗</a
    >
    <button aria-label={fr ? 'Shorts précédents' : 'Previous Shorts'} onclick={() => scroll(-1)}
      ><Icon name="prev" /></button
    >
    <button aria-label={fr ? 'Shorts suivants' : 'Next Shorts'} onclick={() => scroll(1)}
      ><Icon name="next" /></button
    >
  </header>
  <div class="track" bind:this={track}>
    {#each shorts as short (short.id)}
      <button class="short" onclick={() => open(short)}>
        <img src={short.poster} loading="lazy" alt="" />
        <span class="time">{chapterTime(short.seconds)}</span>
        <span class="short-name"><Icon name="play" fill size={14} />{short[$locale]}</span>
      </button>
    {/each}
  </div>
</section>
<dialog bind:this={dialog} onclose={() => (active = null)} aria-label="YouTube Shorts">
  {#if active}
    <header>
      <a class="cinema-text-link" href={active.url}>YouTube ↗</a>
      <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
        ><Icon name="close" /></button
      >
    </header>
    <iframe
      src={youtubeEmbed(active.id) + '?playsinline=1&autoplay=1'}
      title={active[$locale]}
      allow="autoplay; encrypted-media; picture-in-picture"
      allowfullscreen
    ></iframe>
  {/if}
</dialog>

<style>
  .short-rail {
    margin-block: 2rem;
  }
  header {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-bottom: 1rem;
  }
  header h2 {
    margin: 0 auto 0 0;
    font: 400 1.65rem var(--font-display);
  }
  header button {
    display: grid;
    place-items: center;
    color: var(--cinema-paper);
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #ffffff0b;
  }
  header button:hover {
    color: var(--cinema-gold);
  }
  header a {
    margin-right: 0.4rem;
  }
  .track {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(9rem, 15.5%);
    gap: 1rem;
    overflow-x: auto;
    scroll-snap-type: x proximity;
    padding-bottom: 0.6rem;
    scrollbar-color: #805f38 transparent;
    scrollbar-width: thin;
  }
  .short {
    isolation: isolate;
    display: flex;
    align-items: end;
    position: relative;
    text-align: left;
    scroll-snap-align: start;
    border-radius: 3px;
    overflow: hidden;
    background: #201b18;
    aspect-ratio: 9/15;
  }
  img,
  .short::after {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
  }
  .short::after {
    content: '';
    background: linear-gradient(transparent 35%, #080706fa);
  }
  .time {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    font-size: 0.75rem;
    background: #000c;
    padding: 0.1rem 0.35rem;
    border-radius: 0.25rem;
  }
  .short-name {
    padding: 0.8rem;
    font-size: 0.86rem;
    font-weight: 600;
    line-height: 1.35;
  }
  .short-name :global(svg) {
    margin-bottom: 0.45rem;
    color: var(--cinema-gold);
  }
  .short:hover {
    color: var(--cinema-gold);
  }
  dialog {
    margin: auto;
    padding: 0.75rem;
    border-radius: 0.75rem;
    background: #12100e;
  }
  dialog::backdrop {
    background: #000c;
  }
  dialog header {
    justify-content: space-between;
    margin-bottom: 0.65rem;
  }
  iframe {
    aspect-ratio: 9/16;
    width: min(86vw, 42dvh);
  }
</style>
