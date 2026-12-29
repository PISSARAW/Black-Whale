<script lang="ts">
  import { tick, onMount } from 'svelte'
  import { SvelteURL } from 'svelte/reactivity'
  import { replaceState } from '$app/navigation'
  import { page } from '$app/state'
  import '../ship/ship.css'
  import './timeline.css'
  import type { PageData } from './$types'
  import { link, locale, t } from '$lib/i18n'
  import { publicText } from '$lib/i18n/publicText'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema, collectionSchema, publisherSchema } from '$lib/seo/schema'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import TimelineIntro from '$lib/reading/TimelineIntro.svelte'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import { parallelTimelinePath } from '$lib/reading/storylines'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import VoyageSearch from '$lib/components/ship/VoyageSearch.svelte'
  import EventCard from './EventCard.svelte'
  import ReadingBar from './ReadingBar.svelte'
  import TimelinePanel from './TimelinePanel.svelte'
  import ParallelPanel from './ParallelPanel.svelte'
  import { anchors, followCards, followIndex, peopleIn, sceneDay, type Scene } from './navigation'
  import { mapPath, sceneIndex, type SceneFilter } from './sceneIndex'

  let { data }: { data: PageData } = $props()
  type Event = Scene['event']
  type Panel = 'follow' | 'parallel' | Scene
  let panel = $state<Panel | null>(null)
  let activeId = $state('')
  let order = $state<'story' | 'chronological'>('story')
  let filters = $state.raw<SceneFilter[]>([])
  let character = $derived(filters.find(isCharacter))
  let search: VoyageSearch
  let player = $state<ReadingBar>()
  let toolsHeight = $state(0)
  let tools: HTMLDivElement
  let fr = $derived($locale === 'fr')
  let parallel = $derived(parallelCopy[$locale])
  let index = $derived(
    sceneIndex(data.chapters, {
      locale: $locale,
      content: page.data.localizedContent,
      jump: selectResult,
      showChapter,
      apply: applyFilter,
    }),
  )
  let people = $derived(peopleIn(data.chapters))
  let chapters = $derived(
    data.chapters
      .map((chapter) => ({
        ...chapter,
        events: chapter.events.filter((event) => filters.every((f) => f.ids.has(event.id))),
      }))
      .filter((c) => c.events.length),
  )
  let story = $derived(
    chapters.flatMap((chapter) => chapter.events.map((event) => ({ event, chapter }))),
  )
  let items = $derived(
    order === 'story'
      ? story
      : [...story].sort(
          (a, b) =>
            (a.event.ordinal ?? Number.MAX_SAFE_INTEGER) -
              (b.event.ordinal ?? Number.MAX_SAFE_INTEGER) ||
            a.chapter.number - b.chapter.number ||
            a.event.sequence - b.event.sequence,
        ),
  )
  let active = $derived(items.find((s) => s.event.id === activeId) ?? items[0])
  let days = $derived(anchors(items))
  let day = $derived(active ? sceneDay(active.event) : null)
  let eventCount = $derived(data.chapters.reduce((sum, c) => sum + c.events.length, 0))
  let followLabel = $derived(fr ? 'Suivre un personnage' : 'Follow a character')
  let cinemaLabel = $derived(fr ? 'Lecture cinéma' : 'Cinema reader')
  let limit = $derived(data.storyline?.chapter ?? data.spoilerLimit)
  let chronological = $derived(order === 'chronological')

  function open(next: Panel) {
    player?.stop()
    panel = next
  }
  // Near the end of the document several scenes can share the same scroll
  // position. Keep the explicit choice until the reader scrolls away.
  let selectedAt: number | undefined
  function followScroll(id: string) {
    if (selectedAt !== undefined) {
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      if (id === activeId || Math.abs(window.scrollY - Math.min(selectedAt, maxY)) < 1) {
        selectedAt = window.scrollY
        return
      }
    }
    selectedAt = undefined
    activeId = id
  }
  function showAnchor(target: HTMLElement) {
    activeId = target.querySelector<HTMLElement>('[data-scene]')?.dataset.scene ?? ''
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
    selectedAt = window.scrollY
    const url = new SvelteURL(page.url)
    url.hash = target.id
    if (url.href !== page.url.href) replaceState(url, page.state)
  }
  function jump(id: string) {
    const row = document
      .querySelector<HTMLElement>('[data-scene="' + CSS.escape(id) + '"]')
      ?.closest('li')
    if (row) showAnchor(row)
  }
  async function updateFilters(next: SceneFilter[]) {
    panel = null
    player?.stop()
    filters = next
    await tick()
    // The filter row can wrap. Use its new height before scrolling to the scene.
    toolsHeight = tools.clientHeight
    await tick()
  }
  async function changeView(next: SceneFilter[], id?: string) {
    await updateFilters(next)
    const target = items.find((s) => s.event.id === id) ?? items[0]
    if (target) jump(target.event.id)
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function isCharacter(filter: SceneFilter) {
    return !!filter.key?.startsWith('character:')
  }
  function applyFilter(next: SceneFilter, id?: string) {
    const keep = filters.filter((f) => isCharacter(f) !== isCharacter(next))
    void changeView([...keep, next], id)
  }
  function selectResult(id: string) {
    void changeView(
      filters.filter((f) => f.ids.has(id)),
      id,
    )
  }
  function follow(id: string) {
    const next = index.groups.get('character:' + id)
    if (next) applyFilter(next, active?.event.id)
  }
  function selectChapter(number: number) {
    player?.stop()
    const section = document.getElementById('chapter-' + number)
    if (section) return showAnchor(section)
    const scene = items.find((s) => s.chapter.number === number)
    if (scene) jump(scene.event.id)
  }
  async function showChapter(number: number) {
    order = 'story'
    await updateFilters([])
    selectChapter(number)
  }
  function keys(event: KeyboardEvent) {
    if (
      event.defaultPrevented ||
      document.querySelector('dialog[open]') ||
      (event.target instanceof HTMLElement &&
        event.target.closest('input,textarea,select,[contenteditable=true]'))
    )
      return
    if (event.key === '/' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault()
      search.focus()
    }
  }
  onMount(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (target?.closest('.reading-list')) showAnchor(target)
  })
  function timeLabel(event: Event) {
    const label = publicText(event.occurredAtLabel, $locale, page.data.localizedContent)
    if (!label) return event.isFlashback ? '' : $t.timeline.undated
    if (chronological) return label
    return (
      label
        .split('·')
        .at(-1)
        ?.trim()
        .replace(/(\d{1,2})h(\d{2})/gi, '$1 h $2')
        .replace(/(\d)-(\d)/, '$1 – $2') ?? label
    )
  }
  function isInactiveUse(use: Event['abilityUses'][number]) {
    return use.status === 'FAILED' || use.status === 'PREVENTED' || use.status === 'EXPLAINED'
  }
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
</script>

<svelte:window onkeydown={keys} />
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

{#snippet sceneRow(scene: Scene)}
  {@const event = scene.event}
  <li id={event.publicId ? 'event-' + event.publicId : undefined}>
    <EventCard
      {scene}
      active={event.id === active?.event.id}
      {chronological}
      open={() => open(scene)}
      {follow}
    >
      {#snippet clock()}
        {#if event.isFlashback}<span class="flashback"
            >{chronological
              ? $t.timeline.revealedIn(scene.chapter.number)
              : $t.timeline.flashbackOccurrence(event.ordinal)}</span
          >{/if}
        {#if event.occurredAtLabel || !event.isFlashback}
          <span
            class="event-time"
            class:approximate={event.occurredAtBasis === 'bracketed'}
            class:sourced={event.occurredAtSource === 'community'}
            title={event.occurredAtLabel ? timeHint(event) : $t.timeline.undatedHint}
            >{timeLabel(event)}</span
          >
        {/if}
      {/snippet}
      {#snippet powers()}{@render hatsuUses(event.abilityUses)}{/snippet}
    </EventCard>
  </li>
{/snippet}

{#snippet sources(scene: Scene)}
  <nav class="ship-sources" aria-label={fr ? 'Liens de la scène' : 'Scene links'}>
    {#if scene.event.publicId}
      <a data-hatsu-pass href={$link('/events/' + scene.event.publicId)}
        >{fr ? 'Citer cet événement' : 'Cite this event'} →</a
      >
      <a data-hatsu-pass href={$link('/earth?eventId=' + encodeURIComponent(scene.event.publicId))}
        >Hunter Earth ↗</a
      >
    {/if}
    <a data-hatsu-pass href={$link(mapPath(scene.event))}
      >{fr ? 'Ouvrir sur la carte' : 'Open on map'} →</a
    >
  </nav>
{/snippet}

<div
  class="timeline-page ship-page"
  style:--tools-height={toolsHeight ? toolsHeight + 'px' : undefined}
>
  <div class="timeline-tools" bind:this={tools} bind:clientHeight={toolsHeight}>
    <header class="ship-heading" class:storyline={!!data.storyline}>
      <TimelineIntro storyline={data.storyline} />
      {#if active}
        <div class="ship-breadcrumb">
          <select
            aria-label={fr ? 'Aller au jour' : 'Jump to day'}
            value={day ?? ''}
            onchange={(e) => {
              const target = days.find(([n]) => n === Number(e.currentTarget.value))
              if (target) {
                player?.stop()
                jump(target[1].event.id)
              }
            }}
          >
            <option value="" disabled>{fr ? 'Jour ?' : 'Day ?'}</option>
            {#each days as [n] (n)}<option value={n}>{$t.voyage.day(n)}</option>{/each}
          </select>
          <span aria-hidden="true">/</span>
          <select
            aria-label={$t.timeline.quickChapterAccess}
            value={active.chapter.number}
            onchange={(e) => selectChapter(Number(e.currentTarget.value))}
          >
            {#each chapters as chapter (chapter.id)}<option value={chapter.number}
                >{$t.timeline.chapterLabel(chapter.number)}</option
              >{/each}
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
        onfilter={(value) => applyFilter(index.search(value))}
      />
      <div class="ship-actions">
        <label class="mode">
          <ShipIcon name="swap" />
          <span
            >{chronological
              ? fr
                ? 'Chronologique'
                : 'Chronological'
              : $t.timeline.storyOrder}</span
          >
          <select
            aria-label={$t.timeline.orderLabel}
            value={order}
            onchange={(e) => {
              const id = active?.event.id
              order = e.currentTarget.value === 'story' ? 'story' : 'chronological'
              void changeView(filters, id)
            }}
          >
            <option value="story">{$t.timeline.storyOrder}</option>
            <option value="chronological">{$t.timeline.chronological}</option>
          </select>
        </label>
        <button onclick={() => open('parallel')} aria-haspopup="dialog"
          ><ShipIcon name="layers" />{fr ? 'Intrigues' : 'Storylines'}</button
        >
        <button
          onclick={() => open('follow')}
          class:active={!!character}
          aria-haspopup="dialog"
          title={followLabel}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true"
            ><circle cx="10" cy="10" r="6" /><circle cx="10" cy="10" r="2" /><path
              d="M10 1v3m0 12v3M1 10h3m12 0h3"
            /></svg
          >
          {fr ? 'Suivre' : 'Follow'}
        </button>
        <button
          class="ship-expand"
          disabled={!active}
          aria-label={cinemaLabel}
          title={cinemaLabel}
          onclick={() => player?.cinemaMode()}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true"
            ><path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4" /></svg
          >
        </button>
      </div>
    </div>
    {#if filters.length || limit !== undefined}
      <div class="selection" role="status">
        {#each filters as filter (filter)}
          <button
            onclick={() =>
              changeView(
                filters.filter((f) => f !== filter),
                active?.event.id,
              )}
            aria-label={$t.common.resetSearch + ' · ' + filter.label}
            ><span>{filter.label}</span><ShipIcon name="close" /></button
          >
        {/each}
        {#if filters.length}
          <span>{$t.common.results(items.length, eventCount)}</span>
        {/if}
        {#if limit !== undefined}<span>{$t.timeline.spoilerLimited(limit)}</span>{/if}
      </div>
    {/if}
  </div>

  <div class="timeline-layout" class:no-index={chronological || !items.length}>
    {#if !chronological && items.length}
      <aside aria-label={$t.timeline.quickChapterAccess}>
        <p>{$t.timeline.chapters}</p>
        <nav use:followIndex>
          {#each chapters as chapter (chapter.id)}
            <a
              aria-current={active?.chapter.number === chapter.number ? 'location' : undefined}
              href="#chapter-{chapter.number}"
              onclick={() => player?.stop()}
            >
              <strong>{chapter.number}</strong><span>{chapter.title || $t.timeline.untitled}</span>
            </a>
          {/each}
        </nav>
      </aside>
    {/if}
    <div use:followCards={followScroll} class="reading-list">
      {#if chronological && items.length}
        <section class="chapter">
          <header class="chapter-header">
            <h2>{$t.timeline.chronologyTitle}</h2>
            <span>{items.length} {$t.common.events(items.length)}</span>
          </header>
          <ol class="events">
            {#each items as item (item.event.id)}{@render sceneRow(item)}{/each}
          </ol>
        </section>
      {:else}
        {#each chapters as chapter (chapter.id)}
          <section id="chapter-{chapter.number}" class="chapter">
            <header class="chapter-header">
              <h2>{chapter.title || $t.timeline.untitled}</h2>
              <span class="chapter-ref">{$t.common.chapterShort(chapter.number)}</span>
              <span>{chapter.events.length} {$t.common.events(chapter.events.length)}</span>
            </header>
            {#if chapter.number === 407 && !data.storyline}<Recommendations
                slug="morenas-game"
              />{/if}
            {#if chapter.abilityUses.length}
              <div class="chapter-hatsu">
                <strong>{$t.timeline.chapterHatsu}</strong>{@render hatsuUses(chapter.abilityUses)}
              </div>
            {/if}
            <ol class="events">
              {#each chapter.events as event (event.id)}{@render sceneRow({
                  event,
                  chapter,
                })}{/each}
            </ol>
          </section>
        {/each}
      {/if}
      {#if items.length === 0}
        <div class="empty-state">
          <h2>{$t.timeline.emptyTitle}</h2>
          <p>{$t.timeline.emptyCopy}</p>
          {#if filters.length}<button onclick={() => changeView([])}>{$t.common.resetSearch}</button
            >{/if}
        </div>
      {/if}
    </div>
  </div>
  <div class="timeline-end">
    <a href={$link(parallelTimelinePath(data.storyline?.chapter))}>{parallel.title}</a>
    <span
      >{data.chapters.length}
      {$t.timeline.chapters} · {eventCount}
      {$t.common.events(eventCount)}</span
    >
  </div>
  {#if active}<ReadingBar bind:this={player} {items} {active} {jump} openDetails={open} />{/if}

  {#if panel}
    <TimelinePanel
      onclose={() => (panel = null)}
      wide={panel === 'parallel'}
      title={panel === 'parallel'
        ? parallel.title
        : panel === 'follow'
          ? followLabel
          : panel.event.title}
    >
      {#if panel === 'follow'}
        <div class="people-list">
          <button
            onclick={() =>
              changeView(
                filters.filter((f) => !isCharacter(f)),
                active?.event.id,
              )}>{$locale === 'fr' ? 'Tous les personnages' : 'All characters'}</button
          >
          {#each people as [id, p] (id)}
            <button aria-pressed={character?.key === 'character:' + id} onclick={() => follow(id)}
              >{p.name}<span>{p.count}</span></button
            >
          {/each}
        </div>
      {:else if panel === 'parallel'}
        <a class="parallel-link" href={$link(parallelTimelinePath(data.storyline?.chapter))}
          >{fr ? 'Ouvrir la vue complète' : 'Open full view'} →</a
        >
        <ParallelPanel rows={data.parallel} {items} jump={(id) => changeView(filters, id)} />
      {:else}
        {@const scene = panel}
        {@const event = scene.event}
        <div class="scene-detail">
          <div class="detail-time">
            {$t.common.chapterShort(scene.chapter.number)} · {$t.timeline.sequenceShort(
              event.sequence,
            )}
          </div>
          {#if event.art?.room}<img src={event.art.room} alt="" width="640" height="360" />{/if}
          <p class="detail-time">{event.occurredAtLabel || $t.timeline.undated}</p>
          <small>{event.occurredAtLabel ? timeHint(event) : $t.timeline.undatedHint}</small>
          {#if event.place}<p>{event.place.name}</p>{/if}
          <p>{event.summary}</p>
          {#if event.art?.participants.length}
            <div class="scene-cast">
              {#each event.art.participants as person (person.id)}
                <button onclick={() => follow(person.id)}
                  ><ShipIcon name="character" />{person.name}</button
                >
              {/each}
            </div>
          {/if}
          {@render hatsuUses(event.abilityUses)}
          {@render sources(scene)}
        </div>
      {/if}
    </TimelinePanel>
  {/if}
</div>
