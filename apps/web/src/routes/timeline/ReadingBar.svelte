<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import VoyagePlayer from '$lib/components/ship/VoyagePlayer.svelte'
  import { anchors, type Scene } from './navigation'
  import TimeRail from './TimeRail.svelte'
  import type { Person } from './tracks'
  import VoyageStrip from './VoyageStrip.svelte'
  import SceneReader from './SceneReader.svelte'

  let {
    tracks,
    items,
    active,
    jump,
    openDetails,
  }: {
    tracks: Person[]
    items: Scene[]
    active: Scene
    jump: (id: string) => void
    openDetails: (scene: Scene) => void
  } = $props()
  let reader: SceneReader
  let expanded = $state(false)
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
  let latest = $derived(anchors(items).at(-1)?.[0])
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
<div class="reading-bar">
  <TimeRail
    {items}
    {active}
    {tracks}
    step={(id) => {
      stop()
      jump(id)
    }}
  />
  <VoyagePlayer
    {entries}
    {cursor}
    {playing}
    {step}
    bind:expanded
    label={active.event.occurredAtLabel || $t.timeline.undated}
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
    <VoyageStrip
      {active}
      {items}
      {latest}
      jump={(id) => {
        stop()
        jump(id)
      }}
    />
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
