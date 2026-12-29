<script lang="ts">
  import { tick } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import { cinemaCopy } from './copy'
  import { titleFor, type Entry } from './browse'
  import { chapterTime } from './youtube'
  import { cinemaSession } from './session.svelte'
  import { resumeAt } from './library'
  import Icon from './Icon.svelte'
  import ScreenPlayer from './ScreenPlayer.svelte'
  import Projection from './Projection.svelte'
  import './theatre.css'

  let { entries, limited = false }: { entries: Entry[]; limited?: boolean } = $props()
  const library = cinemaSession()
  const fr = $derived($locale === 'fr')
  const copy = $derived(cinemaCopy[$locale])
  const features = $derived(
    ['lukso', 'hisoka-vs-chrollo', 'meteor-city', 'morenas-game'].flatMap((key) =>
      entries.filter((item) => item.key === key && item.status === 'film'),
    ),
  )
  let selected = $state('')
  const suggested = $derived(limited ? features.at(-1) : features[0])
  const current = $derived(features.find((e) => e.key === selected) ?? suggested ?? features[0])
  const trailer = $derived(entries.find((e) => e.key === current?.key + '/trailer'))
  const name = $derived(current?.film.copy[$locale].title ?? '')
  const headline = $derived(name.split(' — ')[0])
  const subtitle = $derived(name.split(' — ')[1])
  const position = $derived(current ? progress(current) : 0)
  const watching = $derived(entries.find((e) => e.key === screening?.key))
  let stopped = $state<boolean | null>(null)
  let screening = $state<{ key: string; start: number } | null>(null)
  let back = $state<HTMLButtonElement>()
  let launcher: HTMLAnchorElement | undefined
  let room = $state<HTMLElement>()
  let startTouch: Touch | undefined
  function progress(entry: Entry) {
    return resumeAt(library.data.progress[entry.key], entry.source, entry.seconds)
  }
  function path(entry: Entry) {
    const start = progress(entry)
    return '/cinema/' + entry.key + (start ? '?t=' + start : '') + '#watch'
  }
  function move(step: number) {
    const active = features.indexOf(current)
    selected = features[(active + features.length + step) % features.length].key
  }
  function gestures(node: HTMLElement) {
    const start = (e: TouchEvent) => {
      startTouch = e.touches.length === 1 ? e.touches[0] : undefined
    }
    node.addEventListener('touchstart', start, { passive: true })
    node.addEventListener('touchend', swipe, { passive: true })
    return {
      destroy() {
        node.removeEventListener('touchstart', start)
        node.removeEventListener('touchend', swipe)
      },
    }
  }
  function swipe(event: TouchEvent) {
    if (!startTouch || watching || !features.length) return
    const end = event.changedTouches[0]
    const dx = end.clientX - startTouch.clientX
    const dy = end.clientY - startTouch.clientY
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 2)) move(dx > 0 ? -1 : 1)
    startTouch = undefined
  }
  function keys(event: KeyboardEvent) {
    if (watching || event.altKey || event.metaKey) return
    if (event.key === 'ArrowLeft') move(-1)
    if (event.key === 'ArrowRight') move(1)
  }
  async function show(event: MouseEvent, entry: Entry) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (entry.source === entry.film.slug) return
    event.preventDefault()
    launcher = event.currentTarget as HTMLAnchorElement
    screening = { key: entry.key, start: progress(entry) }
    await tick()
    back?.focus({ preventScroll: true })
    room?.scrollIntoView({ block: 'start' })
  }
  async function close() {
    const returnToTrailer = launcher?.dataset.trailer === 'true'
    screening = null
    await tick()
    const selector = returnToTrailer ? '[data-trailer]' : '.play-feature'
    room?.querySelector<HTMLAnchorElement>(selector)?.focus({ preventScroll: true })
  }
</script>

<svelte:window
  onkeydown={(event) => {
    if (watching && event.key === 'Escape') void close()
    if (event.target instanceof Element && event.target.closest('.stills')) keys(event)
  }}
/>
{#if current}
  <header
    class="feature cinema-feature"
    bind:this={room}
    class:playing={!!watching}
    aria-label={copy.heading}
    use:gestures
  >
    <div class="auditorium">
      <h1>{copy.heading}</h1>
      <div class="projection-screen" data-feature={current.key}>
        {#if watching && screening}
          <ScreenPlayer
            entry={watching}
            title={titleFor(watching, $locale)}
            origin={window.location.origin}
            start={screening.start}
            autoplay
          />
        {:else}
          {#key current.key}
            <Projection slug={current.key} bind:stopped />
            <div class="billing" aria-live="polite">
              <h2 aria-label={name}>
                <a href={$link('/cinema/' + current.key)} title={copy.details}>
                  {#if current.key === 'hisoka-vs-chrollo'}
                    Hisoka <em>vs</em> Chrollo
                  {:else}
                    {headline}
                  {/if}
                  {#if subtitle}<small>{subtitle}</small>{/if}
                </a>
              </h2>
              <div class="projection-links">
                <a
                  class="play-feature"
                  href={$link(path(current))}
                  onclick={(e) => show(e, current)}
                >
                  <span><Icon name="play" fill size={16} /></span>
                  {position ? (fr ? 'Reprendre' : 'Resume') : copy.watchFilm}
                  <time>{chapterTime(position || current.seconds)}</time>
                </a>
                {#if trailer}
                  {@const preview = trailer}
                  <a
                    class="trailer-link"
                    data-trailer="true"
                    href={$link(path(preview))}
                    onclick={(e) => show(e, preview)}>{copy.trailer}</a
                  >
                {/if}
              </div>
            </div>
          {/key}
        {/if}
      </div>
      {#if watching}
        <div class="running">
          <button bind:this={back} onclick={close}
            ><Icon name="back" />{fr ? 'Retour à l’affiche' : 'Back to previews'}</button
          >
          <a href={$link(path(watching))}>{copy.details} ↗</a>
        </div>
      {:else if features.length > 1}
        <nav class="stills" aria-label={fr ? 'Films à l’affiche' : 'Featured films'}>
          <button aria-label={fr ? 'Film précédent' : 'Previous film'} onclick={() => move(-1)}>
            <Icon name="prev" size={23} /></button
          >
          {#each features as entry (entry.key)}
            {@const label = entry.film.copy[$locale].title}
            <button
              class="frame"
              aria-label={label}
              title={label}
              aria-pressed={current.key === entry.key}
              onclick={() => (selected = entry.key)}
            >
              <img
                src={'/cinema-media/salle/' + entry.key + '.jpg'}
                alt=""
                width="120"
                height="60"
              />
            </button>
          {/each}
          <button aria-label={fr ? 'Film suivant' : 'Next film'} onclick={() => move(1)}>
            <Icon name="next" size={23} /></button
          >
        </nav>
      {/if}
    </div>
  </header>
{:else}
  <h1 class="cinema-container library-heading">{copy.heading}</h1>
{/if}
