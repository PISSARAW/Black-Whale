<script lang="ts">
  import { onMount } from 'svelte'
  import { locale } from '$lib/i18n'
  import type { TikTokVideo } from './catalogue.server'
  import Icon from './Icon.svelte'

  let { video }: { video: TikTokVideo } = $props()
  const origin = 'https://www.tiktok.com'
  const fr = $derived($locale === 'fr')
  let frame = $state<HTMLIFrameElement>()
  let status = $state<'loading' | 'ready' | 'slow' | 'failed'>('loading')

  onMount(() => {
    const timer = setTimeout(() => {
      if (status === 'loading') status = 'slow'
    }, 12000)
    return () => clearTimeout(timer)
  })

  function receive(event: MessageEvent) {
    if (event.origin !== origin || event.source !== frame?.contentWindow) return
    const message = event.data
    if (message?.['x-tiktok-player'] !== true) return
    if (['onPlayerReady', 'onCurrentTime'].includes(message.type)) status = 'ready'
    // Browsers can deny autoplay while still allowing a normal tap to play.
    if (message.type === 'onPlayerError' && message.value?.errorCode !== 3002) status = 'failed'
  }
</script>

<svelte:window onmessage={receive} />
<div class="embed">
  <img src={video.poster} alt="" />
  {#if status !== 'failed'}
    <iframe
      bind:this={frame}
      src={origin + '/player/v1/' + video.id + '?autoplay=1&rel=0'}
      title={'TikTok · ' + video[$locale]}
      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
      allowfullscreen
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      referrerpolicy="no-referrer"
    ></iframe>
  {/if}
  {#if status === 'failed' || status === 'slow'}
    <div class="fallback" role="status" class:failed={status === 'failed'}>
      {#if status === 'failed'}
        <p>
          {fr
            ? 'La vidéo est indisponible dans le lecteur intégré.'
            : 'The embedded video is unavailable.'}
        </p>
      {/if}
      <a href={video.url} target="_blank" rel="external noopener noreferrer">
        {fr ? 'Ouvrir la vidéo sur TikTok' : 'Open video on TikTok'}<Icon name="open" />
      </a>
    </div>
  {/if}
</div>

<style>
  .embed {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    border-radius: 15px;
    height: var(--height);
    background: #03090f;
  }
  iframe,
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
  img {
    object-fit: cover;
    opacity: 0.5;
  }
  .fallback {
    position: absolute;
    inset: 12px 0 auto;
    display: grid;
    justify-items: center;
    pointer-events: none;
  }
  .fallback.failed {
    inset: 0;
    align-content: center;
    background: #020b16ad;
    text-align: center;
    padding: 24px;
    gap: 14px;
  }
  .fallback a {
    border-radius: 24px;
    font-size: 14px;
    padding-inline: 16px;
    background: #d5e8ff;
    color: #0c243e;
    gap: 8px;
    pointer-events: auto;
  }
</style>
