<script lang="ts">
  import { onMount } from 'svelte'
  import { locale } from '$lib/i18n'
  import type { TikTokVideo } from './catalogue.server'
  import Icon from './Icon.svelte'

  let { videos, play }: { videos: TikTokVideo[]; play: (index: number) => void } = $props()
  let row: HTMLDivElement
  let back = $state(false)
  let forward = $state(true)

  function measure() {
    if (!row.clientWidth) return
    back = row.scrollLeft > 1
    forward = row.scrollLeft + row.clientWidth < row.scrollWidth - 1
  }

  onMount(() => {
    const observer = new ResizeObserver(measure)
    observer.observe(row)
    return () => observer.disconnect()
  })

  export function available(direction: number) {
    return direction < 0 ? back : forward
  }

  export function step(direction: number) {
    const stride =
      (row.children[1] as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft
    row.scrollBy({ left: stride * direction })
  }

  export function restore(index: number) {
    const target = row.children[index] as HTMLElement
    target.focus({ preventScroll: true })
    if (target.offsetLeft < row.scrollLeft) row.scrollLeft = target.offsetLeft
    else if (target.offsetLeft + target.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollLeft = target.offsetLeft + target.offsetWidth - row.clientWidth
    }
    measure()
  }

  function keyboard(event: KeyboardEvent, index: number) {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const keys: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: videos.length - 1,
    }
    const next = keys[event.key]
    if (next === undefined || !videos[next]) return
    event.preventDefault()
    restore(next)
  }

  function select(event: MouseEvent, index: number) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    play(index)
  }
</script>

<div class="shelf" bind:this={row} onscroll={measure}>
  {#each videos as video, i (video.id)}
    <a
      class="poster"
      href={video.url}
      target="_blank"
      rel="external noopener noreferrer"
      aria-label={($locale === 'fr' ? 'Lire avec TikTok · ' : 'Play with TikTok · ') +
        video[$locale]}
      aria-describedby="tik-privacy"
      onclick={(event) => select(event, i)}
      onkeydown={(event) => keyboard(event, i)}
    >
      <span class="picture">
        <img
          src={video.poster}
          style:object-position={video.focus}
          alt=""
          draggable="false"
          loading={i < 5 ? 'eager' : 'lazy'}
        />
        <span class="play"><Icon name="play" /></span>
      </span>
      <span class="title">{video[$locale]}</span>
    </a>
  {/each}
</div>

<style>
  .shelf {
    --count: 5;
    --gap: clamp(12px, 1.55vw, 22px);
    display: grid;
    position: relative;
    grid-auto-flow: column;
    grid-auto-columns: calc((100% + var(--gap)) / var(--count) - var(--gap));
    gap: var(--gap);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    margin: -5px;
    padding: 5px;
    scroll-padding-inline: 5px;
  }
  .shelf::-webkit-scrollbar {
    display: none;
  }
  .shelf .poster {
    gap: 12px;
    justify-content: flex-start;
    align-items: stretch;
    flex-direction: column;
    border-radius: 12px;
    text-align: left;
    scroll-snap-align: start;
    user-select: none;
    min-width: 0;
  }
  .picture {
    display: block;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    width: 100%;
    aspect-ratio: 9/14.3;
    background: #162331;
    border-radius: 12px;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .picture:before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(0deg, rgba(0, 7, 18, 0.66), transparent 25%);
  }
  .play {
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    bottom: clamp(11px, 1.32vw, 19px);
    left: clamp(10px, 1.18vw, 18px);
    color: white;
    filter: drop-shadow(0 1px 5px #0005);
  }
  .play :global(svg) {
    width: clamp(20px, 2.15vw, 27px);
    height: auto;
  }
  .title {
    font-size: clamp(14px, 1.6vw, 20px);
    line-height: 1.32;
    font-weight: 510;
    letter-spacing: -0.023em;
    text-wrap: pretty;
    padding-right: 2px;
  }
  .poster:is(:hover, :focus-visible) .title {
    color: var(--ice);
  }
  .poster:is(:hover, :focus-visible) .picture {
    box-shadow: 0 0 0 2px var(--ice);
  }
  @media (hover: hover) {
    .poster:hover .play {
      top: 50%;
      left: 50%;
      bottom: auto;
      transform: translate(-50%, -50%);
      border-radius: 50%;
      background: #030b17ab;
      width: 51px;
      height: 51px;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .shelf {
      scroll-behavior: smooth;
    }
  }
  @media (max-width: 880px) {
    .shelf {
      --count: 4;
    }
    .title {
      font-size: 15px;
    }
  }
  @media (max-width: 690px) {
    .shelf {
      --count: 3;
    }
    .title {
      font-size: 14.5px;
    }
  }
  @media (max-width: 590px) {
    .shelf .poster {
      gap: 9px;
    }
    .picture {
      aspect-ratio: 9/13.7;
    }
  }
  @media (max-width: 510px) {
    .shelf {
      --count: 2;
    }
    .title {
      font-size: clamp(14px, 3.9vw, 16px);
    }
  }
</style>
