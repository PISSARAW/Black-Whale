<script lang="ts">
  import VoyagePlayer from './VoyagePlayer.svelte'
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
  let playing = $state(false)
  function navigate(index: number) {
    const entry = entries[index]
    if (entry) void ship.selectEventIndex(entry.index, entry.moment)
  }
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
</script>

<svelte:window onkeydown={handleKeydown} />
<svelte:document onvisibilitychange={visibilityChanged} />

<VoyagePlayer
  {entries}
  {cursor}
  {playing}
  {step}
  ontoggle={() => (playing ? stop() : (playing = true))}
>
  {#snippet extra()}
    <button
      class="changes"
      aria-label={$t.ship.workspace.showChanges}
      aria-pressed={mapState.showEventChanges}
      disabled={!!active?.moment || !data.nextEventDelta?.length}
      onclick={() => (mapState.showEventChanges = !mapState.showEventChanges)}
    >
      △
    </button>
  {/snippet}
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
</VoyagePlayer>

<style>
  .changes {
    min-height: 44px;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
  }
  .scene-time span {
    display: block;
    color: var(--accent-gold);
  }
  .changes {
    width: 44px;
    border: 1px solid var(--line);
    border-radius: 0.35rem;
    font-size: 0.72rem;
  }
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
  strong {
    color: var(--text-primary);
    font-weight: 500;
  }
  p {
    color: var(--text-muted);
    font-size: 0.7rem;
  }
</style>
