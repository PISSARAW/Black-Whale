<script lang="ts">
  import { onMount } from 'svelte'
  import { locale } from '$lib/i18n'
  import Icon from './Icon.svelte'

  let {
    slug,
    stopped = $bindable<boolean | null>(null),
  }: {
    slug: string
    stopped?: boolean | null
  } = $props()
  let player: HTMLVideoElement
  let inView = $state(false)
  let hidden = $state(true)
  let reduced = $state(true)
  let paused = $state(true)
  let failed = $state(false)
  const base = $derived('/cinema-media/salle/' + slug)
  const label = $derived(
    paused
      ? $locale === 'fr'
        ? 'Animer l’affiche'
        : 'Play preview'
      : $locale === 'fr'
        ? 'Mettre l’affiche en pause'
        : 'Pause preview',
  )

  function start() {
    if (!player.getAttribute('src')) player.src = base + '.mp4'
    void player.play().catch(() => {})
  }
  function toggle() {
    stopped = !paused
    if (paused) start()
    else player.pause()
  }
  $effect(() => {
    if (inView && !hidden && !(stopped ?? reduced)) start()
    else player?.pause()
  })
  onMount(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const motion = () => {
      reduced = preference.matches || !!connection?.saveData
      stopped = null
    }
    const visibility = () => {
      hidden = document.hidden
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
      },
      { threshold: 0.1 },
    )
    observer.observe(player)
    reduced = preference.matches || !!connection?.saveData
    visibility()
    preference.addEventListener('change', motion)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', motion)
      document.removeEventListener('visibilitychange', visibility)
    }
  })
</script>

<video
  bind:this={player}
  bind:paused
  poster={base + '.jpg'}
  muted
  playsinline
  loop
  preload="none"
  aria-hidden="true"
  onerror={() => (failed = true)}
></video>
{#if !failed}
  <button type="button" aria-label={label} title={label} onclick={toggle}>
    <Icon name={paused ? 'play' : 'pause'} size={15} fill />
  </button>
{/if}

<style>
  video {
    position: absolute;
    inset: 0 0 0 auto;
    width: 82%;
    height: 100%;
    object-position: center 38%;
    object-fit: cover;
    mask-image: linear-gradient(90deg, transparent, #000 36%);
  }
  button {
    z-index: 3;
    position: absolute;
    bottom: 3%;
    right: 1.5%;
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    background: #0006;
    color: #fff;
    border-radius: 50%;
  }
  button:hover {
    background: #000b;
  }
  @media (max-width: 700px) {
    video {
      width: 100%;
      height: 83%;
      mask-image: linear-gradient(black 65%, transparent);
      object-position: 54% 37%;
    }
    button {
      width: 35px;
      height: 35px;
      bottom: auto;
      top: 3%;
    }
  }
</style>
