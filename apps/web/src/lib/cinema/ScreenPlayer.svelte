<script lang="ts">
  import Icon from './Icon.svelte'
  import { locale } from '$lib/i18n'
  import { cinemaSession } from './session.svelte'
  import { playbackClock, youtubeProgress } from './progress'
  import { youtubeEmbed } from './youtube'
  import type { Entry } from './browse'

  let {
    entry,
    title,
    start = 0,
    origin = '',
    autoplay = false,
    cover,
  }: {
    entry: Entry
    title: string
    start?: number
    origin?: string
    autoplay?: boolean
    cover?: string
  } = $props()
  const library = cinemaSession()
  let started = $state(false)
  const play = $derived(($locale === 'fr' ? 'Lancer la lecture' : 'Play') + ' · ' + title)
  function launch(event: MouseEvent) {
    if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return
    event.preventDefault()
    started = true
  }
  const source = $derived.by(() => {
    const url = new URL(youtubeEmbed(entry.source, start))
    url.searchParams.set('enablejsapi', '1')
    url.searchParams.set('playsinline', '1')
    if (origin) url.searchParams.set('origin', origin)
    if (autoplay || started) url.searchParams.set('autoplay', '1')
    return url.href
  })
  function clock({ key, source, seconds }: Entry) {
    return playbackClock(seconds, (at) => library.change({ type: 'progress', key, source, at }))
  }
</script>

{#if cover && !started && !start && !autoplay}
  <a class="cover" href={source} onclick={launch} aria-label={play}>
    <img src={cover} alt="" width="1280" height="720" fetchpriority="high" />
    <span><i><Icon name="play" fill size={19} /></i>{$locale === 'fr' ? 'Lecture' : 'Play'}</span>
  </a>
{:else}
  {#key source}
    <iframe
      class="cinema-player"
      src={source}
      {title}
      use:youtubeProgress={clock(entry)}
      allow="autoplay; encrypted-media; picture-in-picture; web-share"
      allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin"
    ></iframe>
  {/key}
{/if}

<style>
  .cover {
    display: grid;
    place-items: center;
    position: absolute;
    inset: 0;
    background: #080809;
  }
  .cover img {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: brightness(0.96);
  }
  .cover::after {
    content: '';
    position: absolute;
    inset: auto 0 0;
    height: 38%;
    background: linear-gradient(transparent, #0203069e);
  }
  .cover span {
    display: flex;
    align-items: center;
    position: absolute;
    bottom: 6%;
    left: 4%;
    gap: 0.75rem;
    color: #fff;
    font: 600 clamp(0.9rem, 1.35vw, 1.15rem)/1.2 var(--font-sans);
    text-shadow: 0 1px 5px #000b;
    z-index: 1;
  }
  .cover i {
    display: grid;
    place-items: center;
    width: clamp(2.75rem, 4vw, 3.6rem);
    aspect-ratio: 1;
    padding-left: 3px;
    background: #fff8e9;
    color: #111317;
    border-radius: 50%;
    box-shadow: 0 6px 25px #0007;
  }
  .cover:hover i,
  .cover:focus-visible i {
    background: #f3c98d;
  }
</style>
