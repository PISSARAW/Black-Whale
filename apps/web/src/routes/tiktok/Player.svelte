<script lang="ts">
  import { tick } from 'svelte'
  import { locale } from '$lib/i18n'
  import { tiktok } from '$lib/seo/social'
  import type { TikTokVideo } from './catalogue.server'
  import Icon from './Icon.svelte'
  import Embed from './Embed.svelte'

  let {
    videos,
    index,
    choose,
  }: {
    videos: TikTokVideo[]
    index: number
    choose: (index: number) => void
  } = $props()
  const current = $derived(videos[index])
  const fr = $derived($locale === 'fr')
  let stage: HTMLDivElement
  let queue: HTMLDivElement
  let controls: HTMLDivElement

  $effect(() => {
    const item = queue.children[index] as HTMLElement
    if (item.offsetTop < queue.scrollTop) queue.scrollTop = item.offsetTop
    else if (item.offsetTop + item.offsetHeight > queue.scrollTop + queue.clientHeight) {
      queue.scrollTop = item.offsetTop + item.offsetHeight - queue.clientHeight
    }
  })

  async function pick(i: number) {
    if (!videos[i]) return
    choose(i)
    await tick()
    if (controls.getBoundingClientRect().top < 0 || stage.getBoundingClientRect().top < 0) {
      stage.scrollIntoView({ block: 'start', behavior: 'instant' })
      controls.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true })
    }
  }

  function keyboard(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented) return
    if (!stage.contains(event.target as Node)) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    void pick(index + (event.key === 'ArrowRight' ? 1 : -1))
  }
</script>

<svelte:window onkeydown={keyboard} />

<div class="stage" bind:this={stage}>
  <div class="screen">
    {#key current.id}
      <Embed video={current} />
    {/key}
    <div class="controls" bind:this={controls}>
      <a href={current.url} target="_blank" rel="external noopener noreferrer">
        {fr ? 'Voir sur TikTok' : 'Watch on TikTok'}<Icon name="open" />
      </a>
      <button
        type="button"
        disabled={index === 0}
        aria-label={fr ? 'Vidéo précédente' : 'Previous video'}
        onclick={() => pick(index - 1)}><Icon name="prev" /></button
      >
      <button
        type="button"
        disabled={index === videos.length - 1}
        aria-label={fr ? 'Vidéo suivante' : 'Next video'}
        onclick={() => pick(index + 1)}><Icon name="next" /></button
      >
    </div>
  </div>
  <div class="rail">
    <div class="queue-title">
      <h3>{tiktok.handle}</h3>
      <span aria-live="polite">{index + 1} / {videos.length}</span>
    </div>
    <div class="queue" bind:this={queue}>
      {#each videos as video, i (video.id)}
        <button type="button" class="track" aria-pressed={i === index} onclick={() => pick(i)}>
          <img alt="" src={video.poster} style:object-position={video.focus} loading="lazy" />
          <span>{video[$locale]}</span>
          <Icon name="play" />
        </button>
      {/each}
    </div>
    <a class="source" href={tiktok.url} target="_blank" rel="external noopener noreferrer">
      {fr ? 'Toutes les vidéos sur TikTok' : 'All videos on TikTok'}<Icon name="open" />
    </a>
  </div>
</div>

<style>
  .stage {
    --height: clamp(425px, min(57vw, 69dvh), 680px);
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
    gap: clamp(22px, 4vw, 68px);
    align-items: start;
    scroll-margin-top: calc(var(--header-height) + 10px);
  }
  .controls,
  .queue-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .controls {
    margin-top: 5px;
  }
  .controls a,
  .source {
    font-size: clamp(14px, 1.43vw, 16px);
    gap: 7px;
    color: var(--ice);
    letter-spacing: -0.18px;
  }
  .controls a {
    margin-right: auto;
  }
  .controls button {
    width: 44px;
    border-radius: 50%;
  }
  button:enabled:hover {
    background: #aac8ea10;
  }
  .queue-title {
    padding: 0 0 14px;
    border-bottom: 1px solid var(--hair);
    gap: 14px;
  }
  .queue-title h3 {
    font-size: clamp(18px, 1.98vw, 25px);
    font-weight: 510;
    line-height: 1.3;
    letter-spacing: -0.03em;
  }
  .queue-title span {
    font-size: 14px;
    color: #a8b7c8;
    font-variant-numeric: tabular-nums;
  }
  .queue {
    max-height: calc(var(--height) - 48px);
    position: relative;
    overflow: auto;
    scrollbar-width: thin;
    scrollbar-color: #607893 transparent;
  }
  .queue .track {
    padding: 7px 9px 7px 0;
    width: 100%;
    justify-content: flex-start;
    text-align: left;
    border-bottom: 1px solid var(--hair);
    font-size: clamp(14px, 1.55vw, 19px);
    font-weight: 490;
    line-height: 1.23;
    letter-spacing: -0.02em;
    gap: 14px;
  }
  .track:focus-visible {
    outline-offset: -2px;
  }
  .track img {
    width: clamp(40px, 4.7vw, 57px);
    aspect-ratio: 4/5;
    object-fit: cover;
    border-radius: 6px;
    flex-shrink: 0;
  }
  .track :global(svg) {
    margin-left: auto;
    color: #a8b7c8;
    width: 17px;
  }
  .track[aria-pressed='true'] {
    color: var(--ice);
  }
  .track[aria-pressed='true'] :global(svg) {
    color: var(--gold);
  }
  .source {
    margin-top: 8px;
  }
  @media (max-width: 690px) {
    .stage {
      gap: 18px;
      grid-template-columns: 1.14fr 1fr;
    }
    .queue .track {
      gap: 9px;
    }
  }
  @media (max-width: 590px) {
    .stage {
      display: block;
      --height: clamp(370px, min(135vw, 65dvh), 610px);
    }
    .screen {
      max-width: 395px;
      margin: auto;
    }
    .rail {
      margin-top: 14px;
    }
    .queue {
      max-height: none;
      overflow: visible;
    }
  }
</style>
