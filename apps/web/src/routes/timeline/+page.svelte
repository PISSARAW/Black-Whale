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
  import TimelineControls from './TimelineControls.svelte'
  import PeoplePicker from './PeoplePicker.svelte'
  import TrackView from './TrackView.svelte'
  import {
    compareTracks,
    matchingChapters,
    orderedScenes,
    peopleIn,
    visibleTracks,
    type Order,
  } from './tracks'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import { parallelTimelinePath } from '$lib/reading/storylines'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import EventCard from './EventCard.svelte'
  import ReadingBar from './ReadingBar.svelte'
  import TimelinePanel from './TimelinePanel.svelte'
  import ParallelPanel from './ParallelPanel.svelte'
  import { followCards, followIndex, type Scene } from './navigation'
  import { mapPath, sceneIndex, type SceneFilter } from './sceneIndex'

  let { data }: { data: PageData } = $props()
  type Event = Scene['event']
  type Panel = 'follow' | 'compare' | 'parallel' | Scene
  let panel = $state<Panel | null>(null)
  let activeId = $state('')
  let feedOrder = $state<Order>('story')
  let trackOrder = $state<Order>('chronological')
  let sharedOnly = $state(false)
  let filters = $state.raw<SceneFilter[]>([])
  let character = $derived(filters.find(isCharacter))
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
  let comparisonQuery = $derived(page.url.searchParams.get('compare'))
  let tracks = $derived(visibleTracks(comparisonQuery, people))
  let comparing = $derived(tracks.length > 1)
  let order = $derived(comparing ? trackOrder : feedOrder)
  let available = $derived(
    matchingChapters(data.chapters, (id) => filters.every((f) => f.ids.has(id))),
  )
  let comparison = $derived(compareTracks(available, tracks, sharedOnly))
  let chapters = $derived(
    comparing ? matchingChapters(available, (id) => comparison.lanes.has(id)) : available,
  )
  let items = $derived(orderedScenes(chapters, order))
  let active = $derived(items.find((s) => s.event.id === activeId) ?? items[0])
  let eventCount = $derived(data.chapters.reduce((sum, c) => sum + c.events.length, 0))
  let followLabel = $derived(fr ? 'Suivre un personnage' : 'Follow a character')
  let compareLabel = $derived(fr ? 'Comparer les parcours' : 'Compare journeys')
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
    const url = new SvelteURL(window.location.href)
    url.hash = target.id
    if (url.href !== window.location.href) replaceState(url, page.state)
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
    if (isCharacter(next) && comparing) setTrackIds([])
    const keep = filters.filter((f) => isCharacter(f) !== isCharacter(next))
    void changeView([...keep, next], id)
  }
  function setTrackIds(ids: string[]) {
    const url = new SvelteURL(window.location.href)
    comparisonQuery = ids.length > 1 ? ids.join(',') : null
    if (comparisonQuery) url.searchParams.set('compare', comparisonQuery)
    else url.searchParams.delete('compare')
    if (url.href !== window.location.href) replaceState(url, page.state)
    sharedOnly = false
  }
  function compare(ids: string[]) {
    const id = active?.event.id
    if (!comparing) trackOrder = 'chronological'
    setTrackIds(ids)
    const next = filters.filter((f) => !isCharacter(f))
    if (ids.length === 1) {
      const remaining = index.groups.get('character:' + ids[0])
      if (remaining) next.push(remaining)
    }
    void changeView(next, id)
  }
  function changeOrder(next: Order) {
    const id = active?.event.id
    if (comparing) trackOrder = next
    else feedOrder = next
    void changeView(filters, id)
  }
  function changeShared() {
    const id = active?.event.id
    sharedOnly = !sharedOnly
    void changeView(filters, id)
  }
  function navigate(id: string) {
    player?.stop()
    jump(id)
  }
  function selectResult(id: string) {
    if (comparing && !items.some((item) => item.event.id === id)) setTrackIds([])
    void changeView(
      filters.filter((f) => f.ids.has(id)),
      id,
    )
  }
  function follow(id: string) {
    if (!id) return compare([])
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
    setTrackIds([])
    feedOrder = 'story'
    await updateFilters([])
    selectChapter(number)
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
    <TimelineControls
      storyline={data.storyline}
      {items}
      {chapters}
      {active}
      {order}
      {index}
      {filters}
      {limit}
      {eventCount}
      {sources}
      {comparing}
      shared={comparison.shared}
      {sharedOnly}
      onorder={changeOrder}
      onpanel={open}
      oncinema={() => player?.cinemaMode()}
      onchapter={selectChapter}
      onjump={navigate}
      onfilter={applyFilter}
      onclear={(f) =>
        changeView(
          filters.filter((other) => other !== f),
          active?.event.id,
        )}
      onshared={changeShared}
      onexit={() => compare([])}
    />
  </div>

  {#if comparing}
    <TrackView
      {tracks}
      {items}
      {comparison}
      {active}
      {order}
      {followScroll}
      {navigate}
      {timeHint}
      {open}
      remove={(id) => compare(tracks.filter((p) => p.id !== id).map((p) => p.id))}
      reset={() => {
        sharedOnly = false
        void changeView([])
      }}
    />
  {:else}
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
                <strong>{chapter.number}</strong><span>{chapter.title || $t.timeline.untitled}</span
                >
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
                  <strong>{$t.timeline.chapterHatsu}</strong>{@render hatsuUses(
                    chapter.abilityUses,
                  )}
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
            {#if filters.length}<button onclick={() => changeView([])}
                >{$t.common.resetSearch}</button
              >{/if}
          </div>
        {/if}
      </div>
    </div>
  {/if}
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
        : panel === 'compare'
          ? compareLabel
          : panel === 'follow'
            ? followLabel
            : panel.event.title}
    >
      {#if panel === 'follow' || panel === 'compare'}
        <PeoplePicker
          {people}
          initial={comparing
            ? tracks
            : people.filter((p) => character?.key === 'character:' + p.id)}
          multiple={panel === 'compare'}
          {follow}
          {compare}
          switchMode={() => open('compare')}
        />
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
