<script lang="ts">
  import { base } from '$app/paths'
  import { onMount } from 'svelte'
  import { t } from '$lib/i18n'

  let { blocked = false }: { blocked?: boolean } = $props()
  let player: HTMLVideoElement
  let paused = $state(true)
  let failed = $state(false)
  let reduced = $state(true)
  let inView = $state(false)
  let backgrounded = $state(false)
  let intent = $state<'auto' | 'play' | 'pause'>('auto')

  function play() {
    if (!player.getAttribute('src')) player.src = `${base}/voyage/la-traversee-boucle.mp4`
    void player.play().catch(() => {})
  }

  function toggle() {
    intent = player.paused ? 'play' : 'pause'
    // Keep an explicit play action in the browser's user-activation callback.
    if (intent === 'play') play()
    else player.pause()
  }

  $effect(() => {
    if (
      inView &&
      !blocked &&
      !backgrounded &&
      (intent === 'play' || (intent === 'auto' && !reduced))
    ) {
      play()
    } else {
      player?.pause()
    }
  })

  onMount(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    function applyPreference() {
      reduced = preference.matches
      intent = 'auto'
    }
    function applyVisibility() {
      backgrounded = document.hidden
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
    })
    observer.observe(player)
    applyPreference()
    applyVisibility()
    preference.addEventListener('change', applyPreference)
    document.addEventListener('visibilitychange', applyVisibility)
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', applyPreference)
      document.removeEventListener('visibilitychange', applyVisibility)
    }
  })
</script>

<div class="scene" aria-hidden="true">
  <video
    bind:this={player}
    bind:paused
    poster={`${base}/voyage/la-traversee-affiche.webp`}
    preload="none"
    muted
    loop
    playsinline
    onerror={() => (failed = true)}
  ></video>
</div>

{#if !failed}
  <button
    type="button"
    class="playback"
    aria-label={paused ? $t.voyageArt.play : $t.voyageArt.pause}
    data-hatsu-pass
    onclick={toggle}
  >
    <span class:play={paused} class:pause={!paused} aria-hidden="true"></span>
  </button>
{/if}

<style>
  .scene,
  .scene::after,
  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .scene {
    z-index: -1;
    background: #080f15;
  }
  .scene::after {
    content: '';
    pointer-events: none;
    background:
      linear-gradient(90deg, #07101bea 0%, #09121ba8 23%, #09121b19 57%, transparent 88%),
      linear-gradient(0deg, var(--surface-void), transparent 34%);
  }
  video {
    display: block;
    object-fit: cover;
    object-position: 58% center;
  }
  .playback {
    position: absolute;
    right: clamp(1.25rem, 5vw, 5rem);
    bottom: 1.65rem;
    display: grid;
    width: 2.75rem;
    height: 2.75rem;
    place-items: center;
    border: 1px solid #e6e9e775;
    border-radius: 50%;
    background: #081015d6;
    color: #eff5f5;
    cursor: pointer;
  }
  .playback:focus-visible {
    outline: 2px solid #e2c481;
    outline-offset: 3px;
  }
  .play {
    margin-left: 2px;
    border-top: 5px solid transparent;
    border-bottom: 5px solid transparent;
    border-left: 8px solid currentColor;
  }
  .pause {
    box-sizing: border-box;
    width: 9px;
    height: 10px;
    border-inline: 3px solid currentColor;
  }
  @media (max-width: 620px) {
    video {
      object-position: 81% center;
    }
    .scene::after {
      background: linear-gradient(
        0deg,
        var(--surface-void) 3%,
        #080f15ec 29%,
        #080f1540 52%,
        transparent 73%
      );
    }
    .playback {
      bottom: 0.75rem;
    }
  }
</style>
