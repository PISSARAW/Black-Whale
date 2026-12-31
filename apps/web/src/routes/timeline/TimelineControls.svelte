<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import type { Snippet } from 'svelte'
  import { t, locale } from '$lib/i18n'
  import TimelineIntro from '$lib/reading/TimelineIntro.svelte'
  import VoyageSearch from '$lib/components/ship/VoyageSearch.svelte'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import type { PageData } from './$types'
  import type { SceneFilter, sceneIndex } from './sceneIndex'
  import { anchors, sceneDay, type Scene, type Chapter } from './navigation'
  import type { Order } from './tracks'

  let {
    storyline,
    items,
    chapters,
    active,
    order,
    index,
    filters,
    limit,
    eventCount,
    sources,
    comparing,
    shared,
    together,
    partySize,
    sharedOnly,
    pairs,
    onorder,
    onpanel,
    oncinema,
    onchapter,
    onjump,
    onfilter,
    onclear,
    onshared,
    onexit,
  }: {
    storyline: PageData['storyline']
    items: Scene[]
    chapters: Chapter[]
    active?: Scene
    order: Order
    index: ReturnType<typeof sceneIndex>
    filters: SceneFilter[]
    limit?: number
    eventCount: number
    sources: Snippet<[Scene]>
    comparing: boolean
    shared: number
    together: number
    partySize: number
    sharedOnly: string
    pairs: import('./tracks').Comparison['pairs']
    onorder: (order: Order) => void
    onpanel: (panel: 'parallel' | 'follow' | 'compare') => void
    oncinema: () => void
    onchapter: (chapter: number) => void
    onjump: (id: string) => void
    onfilter: (filter: SceneFilter) => void
    onclear: (filter: SceneFilter) => void
    onshared: (key: string) => void
    onexit: () => void
  } = $props()
  let search: VoyageSearch
  let landmarks = $state(false)
  let days = $derived(anchors(items))
  let day = $derived(active ? sceneDay(active.event) : null)
  let fr = $derived($locale === 'fr')
  let cinemaLabel = $derived(fr ? 'Lecture cinéma' : 'Cinema reader')
  let sharing = $derived(
    fr
      ? 'Scènes avec au moins deux personnages suivis'
      : 'Scenes featuring at least two selected characters',
  )
  let mode = $derived.by(() => {
    if (comparing)
      return order === 'story' ? (fr ? 'Chapitres' : 'Chapters') : fr ? 'Par jour' : 'By day'
    return order === 'story' ? $t.timeline.storyOrder : fr ? 'Chronologique' : 'Chronological'
  })
  function keys(event: KeyboardEvent) {
    if (event.key === 'Escape') landmarks = false
    if (event.key !== '/' || event.defaultPrevented || event.ctrlKey || event.metaKey) return
    if (document.querySelector('dialog[open]')) return
    if (
      event.target instanceof HTMLElement &&
      event.target.closest('input,textarea,select,[contenteditable=true]')
    )
      return
    event.preventDefault()
    search.focus()
  }
</script>

<svelte:window onkeydown={keys} />
<header
  id="timeline-landmarks"
  class="ship-heading"
  class:revealed={landmarks}
  class:storyline={!!storyline}
>
  <TimelineIntro {storyline} />
  {#if active}
    <div class="ship-breadcrumb">
      <select
        aria-label={fr ? 'Aller au jour' : 'Jump to day'}
        value={day ?? ''}
        onchange={(e) => {
          const target = days.find(([n]) => n === Number(e.currentTarget.value))
          landmarks = false
          if (target) onjump(target[1].event.id)
        }}
      >
        <option value="" disabled>{fr ? 'Jour ?' : 'Day ?'}</option>
        {#each days as [n] (n)}<option value={n}>{$t.voyage.day(n)}</option>{/each}
      </select>
      <span aria-hidden="true">/</span>
      <select
        aria-label={$t.timeline.quickChapterAccess}
        value={active.chapter.number}
        onchange={(e) => {
          landmarks = false
          onchapter(Number(e.currentTarget.value))
        }}
      >
        {#each chapters as chapter (chapter.id)}
          <option value={chapter.number}>{$t.timeline.chapterLabel(chapter.number)}</option>
        {/each}
      </select>
    </div>
    <div class="desktop-links">{@render sources(active)}</div>
  {/if}
</header>

<div class="ship-toolbar">
  <VoyageSearch
    bind:this={search}
    entries={index.entries}
    kinds={['event', 'character', 'place', 'ability']}
    placeholder={fr ? 'Rechercher dans la chronologie' : 'Search the timeline'}
    historyKey="timeline.recent"
    onfilter={(value) => onfilter(index.search(value))}
  />
  <div class="ship-actions" class:comparing>
    <label class="mode">
      <ShipIcon name="swap" /><span class="long">{mode}</span>
      <span class="short"
        >{order === 'chronological' ? (fr ? 'Par jour' : 'By day') : fr ? 'Récit' : 'Story'}</span
      >
      <select
        aria-label={$t.timeline.orderLabel}
        value={order}
        onchange={(e) => onorder(e.currentTarget.value === 'story' ? 'story' : 'chronological')}
      >
        <option value="story"
          >{comparing ? (fr ? 'Par chapitre' : 'By chapter') : $t.timeline.storyOrder}</option
        >
        <option value="chronological"
          >{comparing ? (fr ? 'Par jour' : 'By day') : $t.timeline.chronological}</option
        >
      </select>
    </label>
    {#if comparing}
      <button onclick={dialogTrigger(() => onpanel('compare'))} aria-haspopup="dialog">
        <ShipIcon name="character" />{fr ? 'Modifier' : 'Edit'}
      </button>
      <button
        class="shared-toggle"
        title={sharing}
        aria-pressed={!!sharedOnly}
        class:active={!!sharedOnly}
        disabled={!shared && !sharedOnly}
        onclick={() => onshared(sharedOnly ? '' : 'all')}
      >
        <ShipIcon name="layers" />{fr ? 'En commun' : 'Shared'} · {shared}
      </button>
      <button
        class="leave"
        onclick={onexit}
        aria-label={fr ? 'Revenir au fil' : 'Back to timeline'}
      >
        <ShipIcon name="close" /><span class="long"
          >{fr ? 'Revenir au fil' : 'Back to timeline'}</span
        ><span class="short">{fr ? 'Retour' : 'Back'}</span>
      </button>
    {:else}
      <button onclick={dialogTrigger(() => onpanel('parallel'))} aria-haspopup="dialog">
        <ShipIcon name="layers" />{fr ? 'Intrigues' : 'Storylines'}
      </button>
      <button
        onclick={dialogTrigger(() => onpanel('follow'))}
        class:active={filters.some((f) => f.key?.startsWith('character:'))}
        aria-haspopup="dialog"
        title={fr ? 'Suivre un personnage' : 'Follow a character'}
      >
        <ShipIcon name="character" />{fr ? 'Suivre' : 'Follow'}
      </button>
      <button
        class="compare-action"
        onclick={dialogTrigger(() => onpanel('compare'))}
        aria-haspopup="dialog"
        title={fr ? 'Comparer les parcours' : 'Compare journeys'}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 2v3m0 5v8M15 2v8m0 5v3" /><circle cx="5" cy="7.5" r="2.5" /><circle
            cx="15"
            cy="12.5"
            r="2.5"
          />
        </svg>
        {fr ? 'Comparer' : 'Compare'}
      </button>
    {/if}
    {#if active}
      <button
        class="landmarks"
        aria-controls="timeline-landmarks"
        aria-expanded={landmarks}
        class:active={landmarks}
        aria-label={fr ? 'Repères du voyage' : 'Voyage landmarks'}
        onclick={() => (landmarks = !landmarks)}
      >
        <ShipIcon name="event" />
        {day ? (fr ? 'J' : 'D') + day + ' · ' : ''}{active.chapter.number}
      </button>
    {/if}
    <button
      class="ship-expand"
      disabled={!active}
      aria-label={cinemaLabel}
      title={cinemaLabel}
      onclick={oncinema}
    >
      <svg viewBox="0 0 20 20" aria-hidden="true"
        ><path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4" /></svg
      >
    </button>
  </div>
</div>

{#if filters.length || limit !== undefined || (sharedOnly && pairs.length > 1)}
  <div class="selection" role="status">
    {#if sharedOnly && pairs.length > 1}
      <label class="pair-choice">
        <ShipIcon name="layers" />
        <select
          aria-label={fr ? 'Personnages présents ensemble' : 'Characters together'}
          value={sharedOnly}
          onchange={(e) => onshared(e.currentTarget.value)}
        >
          <option value="all">{fr ? 'Au moins deux' : 'Any two or more'}</option>
          <option value="together" disabled={!together}>
            {fr ? 'Tous les ' + partySize + ' ensemble' : 'All ' + partySize + ' together'} ({together})
          </option>
          {#each pairs as pair (pair.key)}
            <option value={pair.key} disabled={!pair.count}>{pair.label} ({pair.count})</option>
          {/each}
        </select>
      </label>
    {/if}
    {#each filters as filter (filter)}
      <button
        onclick={() => onclear(filter)}
        aria-label={$t.common.resetSearch + ' · ' + filter.label}
      >
        <span>{filter.label}</span><ShipIcon name="close" />
      </button>
    {/each}
    {#if filters.length}<span>{$t.common.results(items.length, eventCount)}</span>{/if}
    {#if limit !== undefined}<span>{$t.timeline.spoilerLimited(limit)}</span>{/if}
  </div>
{/if}

<style>
  .pair-choice {
    display: flex;
    align-items: center;
    color: var(--accent-gold-bright);
    gap: 0.45rem;
  }
  .pair-choice select {
    max-width: 72vw;
    min-height: 36px;
    border: 0;
    color: inherit;
    background: var(--surface-void);
    cursor: pointer;
  }
  .ship-actions button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .ship-actions .leave :global(svg) {
    display: block;
  }
</style>
