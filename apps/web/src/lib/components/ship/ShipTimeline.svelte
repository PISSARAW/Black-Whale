<script lang="ts">
  import { SvelteMap } from 'svelte/reactivity'
  import { formatShipTime } from '$lib/positionTimes'
  import { locale, t } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import type { ShipController } from '../../../routes/ship/shipController.svelte'
  import type { PageData } from '../../../routes/ship/$types'

  let {
    data,
    ship,
    reconstructing,
  }: { data: PageData; ship: ShipController; reconstructing: boolean } = $props()
  let entries = $derived.by(() => {
    const moments = reconstructing ? data.shipMoments : []
    const catalog = data.events.map((event, index) => ({ ...event, index }))
    const bySource = new Map(catalog.map((event) => [event.sourceId, event]))
    const groups = new SvelteMap<number, typeof moments>()
    for (const moment of moments) {
      const event = bySource.get(moment.anchor)
      if (!event) continue
      const chapter = event.chapter.number
      const group = groups.get(chapter) ?? []
      group.push(moment)
      groups.set(chapter, group)
    }
    // Preserve unmodeled events in their original slots. Replace modeled slots
    // in the order of the clock, even when chapter narration is out of order.
    const modeled = new Set(moments.map((m) => m.anchor))
    function entryFor({ anchor, step }: (typeof moments)[number]) {
      const base = bySource.get(anchor)!
      return {
        ...base,
        moment: step?.id,
        id: step?.id ?? base.id,
        title: step ? ($locale === 'fr' ? step.title : step.titleEn) : base.title,
      }
    }
    return catalog.flatMap((event) => {
      const ordinary = { ...event, moment: undefined as string | undefined }
      if (!event.sourceId || !modeled.has(event.sourceId)) return [ordinary]
      const group = groups.get(event.chapter.number)!
      const entries: (typeof ordinary)[] = []
      do {
        const item = group.shift()!
        entries.push(entryFor(item))
        if (!item.step && group.some((m) => !m.step)) break
      } while (group.length)
      return entries
    })
  })
  let cursor = $derived(
    entries.findIndex(
      (e) =>
        e.index === data.selectedEventIndex &&
        e.moment === (reconstructing ? (data.selectedMoment ?? undefined) : undefined),
    ),
  )
  let active = $derived(entries[cursor])
  let stepLabel = $derived($locale === 'fr' ? 'Étape' : 'Step')
  let chapterEntries = $derived(entries.filter((e) => e.chapter.number === active?.chapter.number))
  function navigate(index: number) {
    const entry = entries[index]
    if (entry) void ship.selectEventIndex(entry.index, entry.moment)
  }
  let expanded = $state(false)
  let playing = $state(false)
  let progress = $derived(entries.length < 2 ? 100 : (cursor / (entries.length - 1)) * 100)

  function stop() {
    playing = false
    mapState.playingTimeline = false
  }

  function step(index: number) {
    stop()
    navigate(index)
  }

  function editableTarget(target: EventTarget | null) {
    const element = target as HTMLElement | null
    return Boolean(
      element?.matches('input, select, textarea, [contenteditable="true"]') ||
      document.querySelector('[role="dialog"]'),
    )
  }

  function handleKeydown(event: KeyboardEvent) {
    if (editableTarget(event.target) || event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'ArrowLeft' && cursor > 0) {
      event.preventDefault()
      step(cursor - 1)
    } else if (event.key === 'ArrowRight' && cursor < entries.length - 1) {
      event.preventDefault()
      step(cursor + 1)
    }
  }

  function visibilityChanged() {
    if (document.hidden) stop()
  }

  $effect(() => {
    mapState.playingTimeline = playing
    if (!playing) return
    if (cursor >= entries.length - 1) {
      stop()
      return
    }
    const timer = window.setTimeout(() => {
      navigate(cursor + 1)
    }, 2500)
    return () => window.clearTimeout(timer)
  })
  // The global Nen controls are fixed to the viewport, while this footer can
  // expand, wrap, or move when the page scrolls.
  function reserveTimeline(node: HTMLElement) {
    const root = document.documentElement
    function measure() {
      const { top, bottom } = node.getBoundingClientRect()
      const overlap = bottom > 0 ? Math.max(0, window.innerHeight - top) : 0
      root.style.setProperty('--ship-timeline-inset', overlap + 'px')
    }
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    measure()
    return {
      destroy() {
        observer.disconnect()
        window.removeEventListener('scroll', measure)
        window.removeEventListener('resize', measure)
        root.style.removeProperty('--ship-timeline-inset')
      },
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />
<svelte:document onvisibilitychange={visibilityChanged} />

<footer use:reserveTimeline class="timeline" style:--progress={Math.max(0, progress) + '%'}>
  <div class="timeline-bar">
    <button
      class="timeline-toggle"
      aria-expanded={expanded}
      aria-controls="ship-timeline-events"
      onclick={() => (expanded = !expanded)}
    >
      <span class="timeline-label">
        {$t.ship.timeline}{active?.moment ? ' · ' + stepLabel : ''}
        <span aria-hidden="true">{expanded ? '−' : '+'}</span>
      </span>
      <span class="event-title">{active?.title || $t.ship.currentState}</span>
    </button>
    <div class="event-navigation">
      <button
        class="step"
        aria-label={$t.ship.workspace.previous}
        disabled={cursor <= 0 || !entries.length}
        onclick={() => step(cursor - 1)}
      >
        ←
      </button>
      <span class="event-meta">
        {$t.ship.chapterBadge} <strong>{ship.currentEvt?.chapter.number ?? '—'}</strong>
        {#if active?.moment}
          <span> · {stepLabel} {chapterEntries.indexOf(active) + 1}/{chapterEntries.length}</span>
        {:else}
          <span> · {$t.ship.eventBadge} {ship.currentEvt?.sequence ?? '—'}</span>
        {/if}
      </span>
      <button
        class="step"
        aria-label={$t.ship.workspace.next}
        disabled={cursor >= entries.length - 1 || !entries.length}
        onclick={() => step(cursor + 1)}
      >
        →
      </button>
      <button
        class="play"
        aria-label={playing ? $t.ship.workspace.pause : $t.ship.workspace.play}
        aria-pressed={playing}
        disabled={cursor >= entries.length - 1 || !entries.length}
        onclick={() => (playing ? stop() : (playing = true))}
      >
        {playing ? 'Ⅱ' : '▶'}
      </button>
      <button
        class="changes"
        aria-label={$t.ship.workspace.showChanges}
        aria-pressed={mapState.showEventChanges}
        disabled={!!active?.moment || !data.nextEventDelta?.length}
        onclick={() => (mapState.showEventChanges = !mapState.showEventChanges)}
      >
        △
      </button>
    </div>
  </div>
  {#if expanded}
    <div id="ship-timeline-events" class="timeline-events">
      {#if entries.length}
        <label for="ship-event">{$t.ship.workspace.selectEvent}</label>
        <select
          id="ship-event"
          value={cursor}
          onchange={(event) => step(Number(event.currentTarget.value))}
        >
          {#each entries as event, index (event.id)}
            <option value={index}>
              {$t.common.chapterShort(event.chapter.number)} · {event.moment
                ? stepLabel
                : event.sequence} — {event.title}
            </option>
          {/each}
        </select>
        <div class="range-row">
          <span>{$t.common.chapterShort(entries[0].chapter.number)}</span>
          <input
            style={`--progress:${progress}%`}
            aria-label={$t.ship.timelineEvent}
            type="range"
            min="0"
            max={entries.length - 1}
            value={cursor}
            onchange={(event) => step(Number(event.currentTarget.value))}
          />
          <span>{$t.common.chapterShort(entries[entries.length - 1].chapter.number)}</span>
        </div>
        {#if reconstructing && data.sceneTimes.length}
          {#each data.sceneTimes as times (times.id)}
            <p class="scene-time">
              <strong>{times.id}</strong> · {$locale === 'fr' ? 'Référence' : 'Reference'}
              {formatShipTime(times.reference, $locale)}
              {#if times.simulation}
                <span
                  >{$locale === 'fr' ? 'Simulation sous hypothèse' : 'Conditional simulation'} · {formatShipTime(
                    times.simulation,
                    $locale,
                  )}</span
                >
              {/if}
            </p>
          {/each}
        {:else}
          <p>
            {#if ship.currentEvt?.isFlashback}{$t.ship.flashbackBadge}
            {/if}{active?.moment ? active.title : ship.currentEvt?.occurredAtLabel || ''}
          </p>
        {/if}
      {:else}
        <p>{$t.ship.noEvents}</p>
      {/if}
    </div>
  {/if}
</footer>

<style>
  .scene-time span {
    display: block;
    color: var(--accent-gold);
  }
  .timeline {
    min-width: 0;
    border-top: 1px solid var(--line);
    background:
      linear-gradient(to right, var(--accent-gold) var(--progress), transparent var(--progress)) top
        left/100% 2px no-repeat,
      var(--surface-deep);
  }
  .timeline-bar {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    align-items: center;
    padding: 0.5rem 0.85rem;
  }
  button {
    min-height: 44px;
    border: 0;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
  }
  .timeline-toggle {
    display: grid;
    min-width: 0;
    gap: 0.25rem;
    padding: 0.25rem;
    text-align: left;
  }
  .timeline-label {
    color: var(--accent-gold);
    font: 0.68rem var(--font-mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .timeline-label span {
    margin-left: 0.5rem;
  }
  .event-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.8rem;
  }
  .event-navigation {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 0.5rem;
  }
  .step {
    width: 44px;
    border: 1px solid var(--line);
    border-radius: 0.35rem;
    font-size: 1rem;
  }
  .play,
  .changes {
    width: 44px;
    border: 1px solid var(--line);
    border-radius: 0.35rem;
    font-size: 0.72rem;
  }
  .play[aria-pressed='true'],
  .changes[aria-pressed='true'] {
    border-color: var(--accent-gold);
    color: var(--accent-gold-bright);
    background: rgba(200, 169, 86, 0.08);
  }
  button:disabled {
    opacity: 0.25;
    cursor: default;
  }
  button:hover:not(:disabled) {
    color: var(--accent-gold-bright);
  }
  .event-meta {
    color: var(--text-muted);
    font: 0.65rem var(--font-mono);
    white-space: nowrap;
  }
  strong {
    color: var(--text-primary);
    font-weight: 500;
  }
  .timeline-events {
    padding: 0.75rem 1rem 1rem;
    border-top: 1px solid var(--line);
  }
  label {
    display: block;
    margin-bottom: 0.6rem;
    color: var(--text-secondary);
    font-size: 0.75rem;
  }
  select {
    width: 100%;
    min-height: 44px;
    padding: 0.5rem;
    border: 1px solid var(--line);
    border-radius: 0.35rem;
    background: var(--surface-raised);
    color: var(--text-primary);
    font-size: 0.8rem;
  }
  .range-row {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    margin-top: 0.8rem;
    color: var(--text-muted);
    font: 0.68rem var(--font-mono);
  }
  input {
    flex: 1;
    min-width: 0;
    min-height: 32px;
    accent-color: var(--accent-gold);
    cursor: pointer;
  }
  p {
    color: var(--text-muted);
    font-size: 0.7rem;
  }
  button:focus-visible,
  select:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--accent-gold);
    outline-offset: 2px;
  }
  @media (max-width: 600px) {
    .timeline-bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
      padding: 0.25rem 0.5rem;
    }
    .timeline-toggle {
      flex: 1;
    }
    .event-navigation {
      gap: 0.1rem;
      justify-content: space-between;
    }
    .event-meta {
      font-size: 0.6rem;
    }
  }
</style>
