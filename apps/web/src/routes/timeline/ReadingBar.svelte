<script lang="ts">
  import { clockLabel } from './clock'
  import { locale } from '$lib/i18n'
  import VoyagePlayer from '$lib/components/ship/VoyagePlayer.svelte'
  import { type Scene } from './navigation'
  import TimeRail from './TimeRail.svelte'
  import type { Person } from './tracks'
  import SceneReader from './SceneReader.svelte'

  let {
    tracks,
    items,
    active,
    jump,
    openDetails,
    expanded = $bindable(false),
    onexpand,
  }: {
    expanded?: boolean
    onexpand: () => void
    tracks: Person[]
    items: Scene[]
    active: Scene
    jump: (id: string) => void
    openDetails: (scene: Scene) => void
  } = $props()
  let reader: SceneReader
  $effect(() => {
    if (expanded) onexpand()
  })
  let playing = $state(false)
  let cursor = $derived(items.findIndex((s) => s.event.id === active.event.id))
  let entries = $derived(
    items.map(({ event, chapter }) => ({
      id: event.id,
      title: event.title,
      chapter,
      sequence: event.sequence,
    })),
  )
  let cinema = $derived($locale === 'fr' ? 'Lecture cinéma' : 'Cinema reader')

  export function stop() {
    playing = false
  }
  export function cinemaMode() {
    stop()
    reader.open(active.event.id)
  }
  function step(index: number) {
    stop()
    if (items[index]) jump(items[index].event.id)
  }
  function ignoreKey(event: KeyboardEvent) {
    return (
      event.defaultPrevented ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      document.querySelector('dialog[open]') ||
      (event.target instanceof HTMLElement &&
        event.target.closest('input, select, textarea, [contenteditable=true]'))
    )
  }
  function keys(event: KeyboardEvent) {
    if (ignoreKey(event)) return
    if (event.key === 'Escape' && expanded) {
      expanded = false
      event.preventDefault()
      return
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      step(cursor + (event.key === 'ArrowLeft' ? -1 : 1))
    }
  }
  $effect(() => {
    if (!playing) return
    const next = items[cursor + 1]
    if (!next) return stop()
    const timer = window.setTimeout(() => jump(next.event.id), 7000)
    return () => clearTimeout(timer)
  })
</script>

<svelte:window onkeydown={keys} />
<svelte:document
  onvisibilitychange={() => {
    if (document.hidden) stop()
  }}
/>
<SceneReader bind:this={reader} {items} {jump} />
<div class="reading-bar" class:expanded>
  <TimeRail
    {expanded}
    {items}
    {active}
    {tracks}
    step={(id) => {
      stop()
      jump(id)
    }}
  />
  <VoyagePlayer
    showRange={false}
    {entries}
    {cursor}
    {playing}
    {step}
    bind:expanded
    label={clockLabel(active.event, $locale)}
    ontoggle={() => (playing = !playing)}
  >
    <div class="more-tools">
      <button
        onclick={() => {
          stop()
          expanded = false
          openDetails(active)
        }}>{$locale === 'fr' ? 'Détails' : 'Details'}</button
      >
      <button onclick={cinemaMode}>▷ {cinema}</button>
    </div>
  </VoyagePlayer>
</div>

<style>
  .reading-bar {
    position: sticky;
    bottom: 0;
    z-index: 18;
    margin-top: auto;
  }
  .reading-bar :global(footer.timeline) {
    max-height: min(52dvh, calc(100dvh - var(--header-height) - 65px));
    background: var(--surface-deep);
    border-top: none;
    overflow: auto;
    overscroll-behavior: contain;
  }
  .more-tools {
    display: flex;
    gap: 1.5rem;
    flex-wrap: wrap;
  }
  button {
    min-height: 44px;
    background: transparent;
    color: var(--accent-gold-bright);
    border: 0;
    cursor: pointer;
  }
  @media (max-width: 760px) {
    .expanded :global(.timeline-events) {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      padding: 0.35rem 0.7rem;
      gap: 0.65rem;
    }
    .expanded :global(.timeline-events label) {
      position: absolute;
      width: 1px;
      height: 1px;
      clip-path: inset(50%);
      overflow: hidden;
    }
    .expanded :global(.timeline-events select) {
      min-width: 0;
      font-size: 0.76rem;
    }
    .expanded .more-tools {
      font-size: 0.74rem;
      gap: 0.6rem;
    }
    .more-tools button {
      font: inherit;
      padding: 0;
    }
  }
  @media (max-width: 600px) {
    .reading-bar :global(.timeline .timeline-bar) {
      display: flex;
      gap: 0.45rem;
      padding: 0.15rem 0.5rem;
    }
    .reading-bar :global(.timeline .event-meta) {
      display: none;
    }
    .reading-bar :global(.timeline .event-navigation) {
      gap: 0.18rem;
    }
    .reading-bar :global(.timeline .event-title) {
      font-size: 0.73rem;
    }
    .reading-bar :global(.timeline .timeline-label) {
      font-size: 0.61rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      letter-spacing: 0.03em;
    }
    .reading-bar :global(.timeline .event-navigation button) {
      width: 40px;
      min-height: 40px;
    }
  }
</style>
