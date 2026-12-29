<script lang="ts">
  import { base } from '$app/paths'
  import { onMount } from 'svelte'
  import VoyageIcon from './VoyageIcon.svelte'
  import { t } from '$lib/i18n'
  import { activeHatsu, forcedZetsuUntil } from '$lib/nen/hatsuState'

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
    class:raised={!!$activeHatsu || !!$forcedZetsuUntil}
    aria-label={paused ? $t.voyageArt.play : $t.voyageArt.pause}
    data-hatsu-pass
    onclick={toggle}
  >
    <VoyageIcon name={paused ? 'play' : 'pause'} size={26} />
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
      linear-gradient(0deg, #080f15, transparent 19%),
      linear-gradient(90deg, #05101de8, #091824b8 34%, transparent 56%);
  }
  video {
    display: block;
    object-fit: cover;
    object-position: 32% center;
  }
  .playback {
    position: absolute;
    left: var(--page-gutter);
    bottom: 1.65rem;
    display: grid;
    width: 2.75rem;
    height: 2.75rem;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: #08101588;
    color: #eff5f5;
    cursor: pointer;
  }
  .playback:focus-visible {
    outline: 2px solid #e2c481;
    outline-offset: 3px;
  }
  .playback:hover {
    color: #ffda89;
  }
  @media (max-width: 760px), (max-aspect-ratio: 11/10) {
    .scene {
      overflow: hidden;
    }
    .scene::after {
      background: linear-gradient(0deg, #080f15 1%, #080f15bd 21%, transparent 45%);
    }
    .scene::after,
    video {
      height: clamp(14rem, 44svh, 38rem);
    }
    video {
      object-position: 90% 50%;
    }
    .playback {
      bottom: 0.85rem;
    }
    .playback.raised {
      top: 0.75rem;
      bottom: auto;
    }
  }
  @media (min-width: 600px) and (max-aspect-ratio: 11/10) {
    video {
      max-width: none;
      width: 137%;
      left: -37%;
      object-position: 50% 22%;
    }
  }
  @media (max-height: 500px) and (orientation: landscape) {
    .scene::after,
    video {
      height: 100%;
    }
    video {
      left: 0;
      width: 100%;
      object-position: 20% center;
    }
    .scene::after {
      background: linear-gradient(90deg, #07121ce0, #091824ba 36%, transparent 62%);
    }
  }
  @media (max-width: 620px) and (max-height: 500px) and (orientation: landscape) {
    video {
      max-width: none;
      width: 111%;
      object-position: left 25%;
    }
  }
</style>
