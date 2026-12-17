<script lang="ts">
  import EventCard from './EventCard.svelte'
  import './timeline.css'
  import type { PageData } from './$types'
  import ReadingBar from './ReadingBar.svelte'
  import { followCards, followIndex } from './navigation'
  import Seo from '$lib/components/Seo.svelte'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import { breadcrumbSchema, collectionSchema, publisherSchema } from '$lib/seo/schema'
  import { link, t } from '$lib/i18n'
  import TimelineIntro from '$lib/reading/TimelineIntro.svelte'

  let { data }: { data: PageData } = $props()
  let selection = $state('')
  let person = $derived(
    data.chapters.some((c) =>
      c.events.some((e) => e.art?.participants.some((p) => p.id === selection)),
    )
      ? selection
      : '',
  )
  let activeId = $state('')
  let query = $state('')
  let order = $state<'story' | 'chronological'>('story')
  let scrollProgress = $state(0)
  let searchInput: HTMLInputElement

  function updateScrollProgress() {
    const available = document.documentElement.scrollHeight - window.innerHeight
    scrollProgress = available > 0 ? Math.min(1, window.scrollY / available) : 0
  }

  function handleShortcut(event: KeyboardEvent) {
    if (document.querySelector('dialog[open]')) return
    if (event.key === '/' && document.activeElement?.tagName !== 'INPUT') {
      event.preventDefault()
      searchInput?.focus()
    }
  }

  let normalizedQuery = $derived(
    query
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase(),
  )

  type Chapter = PageData['chapters'][number]
  type Event = Chapter['events'][number]
  type AbilityUse = Event['abilityUses'][number]

  function isInactiveUse(use: AbilityUse) {
    return use.status === 'FAILED' || use.status === 'PREVENTED' || use.status === 'EXPLAINED'
  }

  function matches(chapter: Chapter, event: Event) {
    if (person && !event.art?.participants.some((p) => p.id === person)) return false
    if (!normalizedQuery) return true
    const hatsu = event.abilityUses.map((use) => `${use.abilityName} ${use.note}`).join(' ')
    return `${chapter.number} ${chapter.title || ''} ${event.title} ${event.summary} ${hatsu}`
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .includes(normalizedQuery)
  }

  // Narration order: chapters as published, events in reading sequence.
  let chapters = $derived(
    data.chapters
      .map((chapter) => ({
        ...chapter,
        events: chapter.events.filter((event) => matches(chapter, event)),
      }))
      .filter((chapter) => chapter.events.length > 0),
  )

  // Chronological order: a flat run over `ordinal`, the order in which the
  // events actually happened aboard the ship. Flashbacks move back to where
  // they belong instead of sitting in the chapter that reveals them.
  let storyEvents = $derived(
    chapters.flatMap((chapter) => chapter.events.map((event) => ({ event, chapter }))),
  )
  let chronologicalEvents = $derived(
    [...storyEvents].sort(
      (a, b) =>
        (a.event.ordinal ?? Number.MAX_SAFE_INTEGER) -
          (b.event.ordinal ?? Number.MAX_SAFE_INTEGER) ||
        a.chapter.number - b.chapter.number ||
        a.event.sequence - b.event.sequence,
    ),
  )

  let items = $derived(order === 'story' ? storyEvents : chronologicalEvents)
  let active = $derived(items.find((i) => i.event.id === activeId) ?? items[0])
  // What the chip above an event title actually claims, spelled out on hover.
  // A label with no basis is the one time chapter dates itself outside the
  // voyage, so it keeps the older wording rather than claiming a precision.
  let precisionHint = $derived($t.timeline.precision)
  function timeHint(event: Event) {
    const basis = event.occurredAtBasis
    const claim =
      basis && basis in precisionHint
        ? precisionHint[basis as keyof typeof precisionHint]
        : $t.timeline.timeOnEvent
    // Provenance rides along in the same tooltip. It does not discount the
    // time — it says which entries a reader can check against the page.
    return event.occurredAtSource === 'community'
      ? `${claim} · ${$t.timeline.communitySourced}`
      : claim
  }

  let eventCount = $derived(
    data.chapters.reduce((total, chapter) => total + chapter.events.length, 0),
  )
  let visibleEventCount = $derived(chronologicalEvents.length)
</script>

<svelte:window
  onscroll={updateScrollProgress}
  onresize={updateScrollProgress}
  onkeydown={handleShortcut}
/>

<Seo
  title={$t.timeline.seoTitle}
  description={$t.timeline.seoDescription}
  jsonLd={[
    collectionSchema({
      name: $t.timeline.title,
      path: $link('/timeline'),
      description: $t.timeline.seoDescription,
      modifiedAt: data.modifiedAt,
      items: data.chapters.flatMap((chapter) =>
        chapter.events.flatMap((event) =>
          event.publicId ? [{ name: event.title, path: $link(`/events/${event.publicId}`) }] : [],
        ),
      ),
    }),
    publisherSchema(),
    breadcrumbSchema([
      { name: $t.common.home, path: $link('/') },
      { name: $t.timeline.breadcrumb, path: $link('/timeline') },
    ]),
  ]}
/>

{#snippet eventTime(event: Event, flashbackLabel: string)}
  {#if event.isFlashback}
    <span class="event-time flashback">{flashbackLabel}</span>
  {/if}

  <!-- The label is rendered from the voyage clock by the timeline backfill, and
       the basis beside it says what kind of claim it is: an hour the manga
       prints, an hour that follows from one, or the interval between the two
       anchors around an event nobody dated. Only what happens off the voyage
       comes through with no time at all. -->
  {#if event.occurredAtLabel}
    <span
      class="event-time"
      class:approximate={event.occurredAtBasis === 'bracketed'}
      class:anchored={event.occurredAtBasis === 'stated'}
      class:sourced={event.occurredAtSource === 'community'}
      title={timeHint(event)}
    >
      {event.occurredAtLabel}
    </span>
  {:else if !event.isFlashback}
    <span class="event-time undated" title={$t.timeline.undatedHint}>{$t.timeline.undated}</span>
  {/if}
{/snippet}

{#snippet hatsuUses(uses: Event['abilityUses'])}
  {#if uses.length > 0}
    <ul class="hatsu-uses" aria-label={$t.timeline.hatsuUses}>
      {#each uses as use (use.id)}
        <li class:inactive={isInactiveUse(use)} title={use.note}>
          <span>{use.abilityName}</span>
          <small>{$t.timeline.hatsuUseStatuses[use.status]}</small>
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}

<div class="timeline-page">
  <div class="reading-progress" aria-hidden="true">
    <span style:transform={`scaleX(${scrollProgress})`}></span>
  </div>
  <header class="hero">
    <TimelineIntro storyline={data.storyline} />

    <dl class="stats" aria-label={$t.timeline.summaryLabel}>
      <div>
        <dt>{$t.timeline.chapters}</dt>
        <dd>{data.chapters.length}</dd>
      </div>
      <div>
        <dt>{$t.timeline.events}</dt>
        <dd>{eventCount}</dd>
      </div>
      <div>
        <dt>{$t.timeline.latestRecord}</dt>
        <dd>{data.chapters.at(-1)?.number ?? '—'}</dd>
      </div>
    </dl>
  </header>

  <div class="toolbar">
    <label class="search-field">
      <span class="sr-only">{$t.timeline.searchLabel}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5"></circle>
        <path d="m16 16 4 4"></path>
      </svg>
      <input
        bind:this={searchInput}
        bind:value={query}
        type="search"
        placeholder={$t.timeline.searchPlaceholder}
      />
      <kbd>/</kbd>
      {#if query}
        <button type="button" onclick={() => (query = '')} aria-label={$t.common.clearSearch}>
          ×
        </button>
      {/if}
    </label>

    <div class="order-switch" role="group" aria-label={$t.timeline.orderLabel}>
      <button
        type="button"
        aria-pressed={order === 'story'}
        onclick={() => (order = 'story')}
        title={$t.timeline.storyOrderHint}
      >
        {$t.timeline.storyOrder}
      </button>
      <button
        type="button"
        aria-pressed={order === 'chronological'}
        onclick={() => (order = 'chronological')}
        title={$t.timeline.chronologicalHint}
      >
        {$t.timeline.chronological}
      </button>
    </div>

    {#if (data.storyline?.chapter ?? data.spoilerLimit) !== undefined}
      <div class="spoiler-badge" title={$t.timeline.spoilerHint}>
        <span aria-hidden="true">◉</span>
        {$t.timeline.spoilerLimited(data.storyline?.chapter ?? data.spoilerLimit ?? 0)}
      </div>
    {:else}
      <div class="canon-badge"><span aria-hidden="true">●</span> {$t.timeline.fullCanon}</div>
    {/if}
  </div>

  {#key data}
    <ReadingBar
      {data}
      {items}
      {active}
      bind:person={() => person, (value) => (selection = value)}
    />
  {/key}
  <div class="timeline-layout" class:no-index={order === 'chronological'}>
    {#if order === 'story'}
      <aside aria-label={$t.timeline.quickChapterAccess}>
        <p>{$t.timeline.index}</p>
        <nav use:followIndex>
          {#each chapters as chapter (chapter.id)}
            <a
              aria-current={active?.chapter.number === chapter.number ? 'location' : undefined}
              href="#chapter-{chapter.number}"
            >
              <span>{chapter.title || $t.timeline.untitled} · {chapter.events.length}</span>
              <strong>{chapter.number}</strong>
            </a>
          {/each}
        </nav>
      </aside>
    {/if}

    <main use:followCards={(id) => (activeId = id)} class="timeline" aria-live="polite">
      {#if order === 'chronological' && chronologicalEvents.length > 0}
        <section class="chapter reveal-on-scroll">
          <div class="rail" aria-hidden="true">
            <span class="chapter-dot"></span>
            <span class="line"></span>
          </div>

          <div class="chapter-content">
            <header class="chapter-header">
              <div>
                <p>{$t.timeline.chronologyEyebrow}</p>
                <h2>{$t.timeline.chronologyTitle}</h2>
              </div>
              <span>
                {chronologicalEvents.length}
                {$t.common.events(chronologicalEvents.length)}
              </span>
            </header>

            <ol class="events">
              {#each chronologicalEvents as { event, chapter } (event.id)}
                <li>
                  <EventCard
                    {event}
                    index={event.ordinal ?? '—'}
                    action={$t.common.chapterShort(chapter.number)}
                  >
                    {#snippet clock()}{@render eventTime(
                        event,
                        $t.timeline.revealedIn(chapter.number),
                      )}{/snippet}
                    {#snippet powers()}{@render hatsuUses(event.abilityUses)}{/snippet}
                  </EventCard>
                </li>
              {/each}
            </ol>
          </div>
        </section>
      {/if}

      {#each order === 'story' ? chapters : [] as chapter, chapterIndex (chapter.id)}
        <section id="chapter-{chapter.number}" class="chapter reveal-on-scroll">
          <div class="rail" aria-hidden="true">
            <span class="chapter-dot"></span>
            {#if chapterIndex < chapters.length - 1}<span class="line"></span>{/if}
          </div>

          <div class="chapter-content">
            <header class="chapter-header">
              <div>
                <p>{$t.timeline.chapterLabel(chapter.number)}</p>
                <h2>{chapter.title || $t.timeline.untitled}</h2>
              </div>
              <span>{chapter.events.length} {$t.common.events(chapter.events.length)}</span>
            </header>
            {#if chapter.number === 407 && !data.storyline}<Recommendations
                slug="morenas-game"
              />{/if}
            {#if chapter.abilityUses.length > 0}
              <div class="chapter-hatsu">
                <strong>{$t.timeline.chapterHatsu}</strong>
                <ul class="hatsu-uses">
                  {#each chapter.abilityUses as use (use.id)}
                    <li class:inactive={isInactiveUse(use)} title={use.note}>
                      <span>{use.abilityName}</span>
                      <small>{$t.timeline.hatsuUseStatuses[use.status]}</small>
                    </li>
                  {/each}
                </ul>
              </div>
            {/if}

            <ol class="events">
              {#each chapter.events as event, eventIndex (event.id)}
                <li id={event.publicId ? `event-${event.publicId}` : undefined}>
                  <EventCard
                    {event}
                    index={String(eventIndex + 1).padStart(2, '0')}
                    action={$t.timeline.sequenceShort(event.sequence)}
                  >
                    {#snippet clock()}{@render eventTime(
                        event,
                        $t.timeline.flashbackOccurrence(event.ordinal),
                      )}{/snippet}
                    {#snippet powers()}{@render hatsuUses(event.abilityUses)}{/snippet}
                  </EventCard>
                </li>
              {/each}
            </ol>
          </div>
        </section>
      {/each}

      {#if visibleEventCount === 0}
        <div class="empty-state">
          <span aria-hidden="true">⌁</span>
          <h2>{$t.timeline.emptyTitle}</h2>
          <p>{$t.timeline.emptyCopy}</p>
          <button
            type="button"
            onclick={() => {
              query = ''
              selection = ''
            }}
          >
            {$t.common.resetSearch}
          </button>
        </div>
      {:else if normalizedQuery || person}
        <p class="results-count">{$t.common.results(visibleEventCount, eventCount)}</p>
      {/if}
    </main>
  </div>
</div>

<style>
  @media (prefers-reduced-motion: no-preference) {
    :global(html) {
      scroll-behavior: smooth;
    }
  }
  .event-time {
    position: relative;
    width: fit-content;
    padding: 0.18rem 0.36rem;
    border: 1px solid rgba(112, 189, 193, 0.24);
    border-radius: 0.25rem;
    background: rgba(112, 189, 193, 0.07);
    color: #8fc9ca;
    font: 600 0.7rem/1.3 var(--font-mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .event-time.approximate {
    border-color: rgba(201, 164, 74, 0.22);
    background: rgba(201, 164, 74, 0.06);
    color: #c9ad66;
  }
  /* An hour the manga states outright, not one we derived. */
  .event-time.anchored {
    border-color: rgba(112, 189, 193, 0.55);
    background: rgba(112, 189, 193, 0.16);
    color: #b6e6e7;
  }
  /* Dated by Hunterpedia rather than read here: same colour, dashed outline,
     so the provenance reads without demoting the time. */
  .event-time.sourced {
    border-style: dashed;
  }
  .event-time.undated {
    border-color: rgba(148, 163, 184, 0.22);
    background: rgba(148, 163, 184, 0.06);
    color: #8b97a8;
  }
  .event-time.flashback {
    border-color: rgba(173, 139, 234, 0.35);
    background: rgba(173, 139, 234, 0.09);
    color: #c4a8f2;
  }
</style>
