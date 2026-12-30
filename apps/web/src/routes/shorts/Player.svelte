<script lang="ts">
  import { onMount } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import { youtubeEmbed, chapterTime } from '$lib/cinema/youtube'
  import { youtubeProgress } from '$lib/cinema/progress'
  import Icon from '$lib/cinema/Icon.svelte'
  import Tool from '../community/Icon.svelte'
  import { type Show, numberLabel } from './programme'
  import { wrap } from './theatre/positions'
  let {
    active,
    queue,
    close,
    save,
    saved,
    play,
  }: {
    active: Show
    queue: Show[]
    close: () => void
    save: (show: Show) => void
    saved: boolean
    play: (s: Show, order: Show[]) => void
  } = $props()
  let dialog: HTMLDialogElement
  let automatic = $state(true),
    copied = $state(false),
    manualLink = $state('')
  let lastWheel = -Infinity,
    startY: number | undefined
  let copyTimer: ReturnType<typeof setTimeout>
  const fr = $derived($locale === 'fr')
  const index = $derived(queue.findIndex((s) => s.id === active.id))
  const more = $derived(queue.length > 1)
  const src = $derived.by(() => {
    const query = new URLSearchParams({
      autoplay: '1',
      playsinline: '1',
      rel: '0',
      enablejsapi: '1',
      origin: location.origin,
    }).toString()
    return youtubeEmbed(active.id) + '?' + query
  })
  onMount(() => {
    dialog.showModal()
    return () => {
      clearTimeout(copyTimer)
      dialog.close()
    }
  })
  function step(delta: number) {
    if (!more) return
    manualLink = ''
    copied = false
    play(queue[wrap(index + delta, queue.length)], queue)
  }
  function progress(node: HTMLIFrameElement) {
    const id = active.id
    let subscription: ReturnType<typeof youtubeProgress> | undefined
    function loaded() {
      subscription = youtubeProgress(node, {
        time() {},
        flush() {},
        ended() {
          if (automatic && active.id === id && index < queue.length - 1) step(1)
        },
      })
    }
    node.addEventListener('load', loaded, { once: true })
    return {
      destroy() {
        node.removeEventListener('load', loaded)
        subscription?.destroy()
      },
    }
  }
  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      step(e.key === 'ArrowDown' ? 1 : -1)
    }
  }
  function wheel(e: WheelEvent) {
    if (Math.abs(e.deltaY) < 5 || e.timeStamp - lastWheel < 500) return
    lastWheel = e.timeStamp
    step(Math.sign(e.deltaY))
  }
  function swipe(e: TouchEvent) {
    if (startY === undefined) return
    const dy = startY - e.changedTouches[0].clientY
    startY = undefined
    if (Math.abs(dy) > 36) step(Math.sign(dy))
  }
  async function share() {
    const url = new URL(location.pathname, location.origin)
    url.searchParams.set('short', active.slug)
    try {
      await navigator.clipboard.writeText(url.href)
      copied = true
      clearTimeout(copyTimer)
      copyTimer = setTimeout(() => (copied = false), 2300)
    } catch {
      manualLink = url.href
    }
  }
</script>

<svelte:window onkeydown={key} />
<dialog
  class="screening"
  bind:this={dialog}
  oncancel={close}
  aria-label={fr ? 'Lecture des Shorts' : 'Shorts player'}
  onwheel={wheel}
  ontouchstart={(e) => (startY = e.touches.length === 1 ? e.touches[0].clientY : undefined)}
  ontouchend={swipe}
>
  <header>
    <button class="exit" onclick={close}
      ><Icon name="back" />{fr ? 'Retour à la salle' : 'Back to theatre'}</button
    >
    {#if more}
      <button class="auto" aria-pressed={automatic} onclick={() => (automatic = !automatic)}
        >{fr ? 'Lecture continue' : 'Autoplay next'}<i></i></button
      >
    {/if}
  </header>
  <div class="screen-space">
    {#key active.id}
      <iframe
        {src}
        title={active.title}
        use:progress
        allow="autoplay; encrypted-media; picture-in-picture; web-share"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
      ></iframe>
    {/key}
  </div>
  <div class="player-panel">
    <div class="player-title">
      <small>{numberLabel(index)} / {queue.length} · {chapterTime(active.seconds)}</small>
      <h2>{active.title}</h2>
    </div>
    <div class="actions">
      {#if more}
        <button
          class="circle up"
          aria-label={fr ? 'Short précédent' : 'Previous Short'}
          onclick={() => step(-1)}><Icon name="prev" size={24} /></button
        >
        <button
          class="circle down"
          aria-label={fr ? 'Short suivant' : 'Next Short'}
          onclick={() => step(1)}><Icon name="next" size={24} /></button
        >
      {/if}
      <button
        class="circle"
        aria-pressed={saved}
        aria-label={fr ? 'Ma liste' : 'My list'}
        onclick={() => save(active)}><Tool name="save" fill={saved} /></button
      >
      <button
        class="circle"
        title={fr ? 'Copier le lien' : 'Copy link'}
        aria-label={fr ? 'Copier le lien' : 'Copy link'}
        onclick={share}><Tool name={copied ? 'check' : 'networks'} /></button
      >
      <a href={active.url} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
      {#if active.link}<a href={$link(active.link)}>{fr ? 'Fiche' : 'Details'}</a>{/if}
    </div>
    {#if copied}<small role="status">{fr ? 'Lien copié' : 'Link copied'}</small>{/if}
    {#if manualLink}<input
        type="text"
        aria-label={fr ? 'Lien' : 'Link'}
        readonly
        value={manualLink}
        onfocus={(e) => e.currentTarget.select()}
      />{/if}
  </div>
</dialog>
