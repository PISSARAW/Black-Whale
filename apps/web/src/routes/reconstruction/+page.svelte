<script lang="ts">
  import './reconstruction.css'
  import type { PageData } from './$types'
  import { onMount, tick, untrack } from 'svelte'
  import { browser } from '$app/environment'
  import { replaceState } from '$app/navigation'
  import { page } from '$app/stores'
  import Seo from '$lib/components/Seo.svelte'
  import Walk from '$lib/components/reconstruction/film/Walk.svelte'
  import { cast, type Frame } from '$lib/reconstruction/film/model'
  import { createPlayer, identitiesFor } from './playback'
  import { shipTimeOfDay } from '$lib/tour/sky'
  import ReconstructionWorkspace from '$lib/components/reconstruction/ReconstructionWorkspace.svelte'
  import ReconstructionViewport from '$lib/components/reconstruction/ReconstructionViewport.svelte'
  import ReconstructionTimeline from '$lib/components/reconstruction/ReconstructionTimeline.svelte'
  import ReconstructionInspector from '$lib/components/reconstruction/ReconstructionInspector.svelte'
  import ReconstructionFilters from '$lib/components/reconstruction/ReconstructionFilters.svelte'
  import type { DisplayPresence, SceneTarget } from '$lib/reconstruction/workspaceTypes'
  import { diffPresences } from '$lib/reconstruction/presenceChanges'
  import ReconstructionOverview from '$lib/components/reconstruction/ReconstructionOverview.svelte'
  import { activeHatsu, hatsuPanelOpen } from '$lib/nen/hatsuState'
  import { localizeHatsu } from '$lib/i18n/hatsu'
  import { theShip } from '$lib/tour/blueprint'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { displayName, eventTitle } from '$lib/utils/displayNames'
  import { evidenceForEvent } from '$lib/reconstruction/evidence'
  import { observedBy } from '$lib/reconstruction/perspective'
  import { PerspectiveLoader } from '$lib/reconstruction/perspectiveLoader.svelte'
  import { reconstructAt } from '$lib/reconstruction/reconstructAt'
  import {
    resolveInitialReconstructionParams,
    sortChronologicalEvents,
    writeReconstructionUrl,
  } from '$lib/reconstruction/urlState'
  import { shipHourOf } from '$lib/tour/hour'

  let { data }: { data: PageData } = $props()
  const ship = theShip()

  const chronologicalEvents = $derived(sortChronologicalEvents(data.chapters))
  const initialParams = untrack(() =>
    resolveInitialReconstructionParams(
      data.chapters,
      browser ? new URLSearchParams(window.location.search) : $page.url.searchParams,
    ),
  )

  const identities = $derived(identitiesFor(data))
  const player = untrack(() =>
    createPlayer(data, chronologicalEvents, {
      index: initialParams.index,
      query: browser ? new URLSearchParams(location.search) : $page.url.searchParams,
    }),
  )
  const currentIndex = $derived(player.index)
  const perspectiveCharacterId = $derived(player.observer)
  const current = $derived(momentAt(currentIndex))
  const currentPresences = $derived(current.presences)
  const previousPresences = $derived(momentAt(currentIndex - 1).presences)
  const extras = $derived(current.extras)
  let selectedBodyId = $state<string | null>(null)
  let followedBodyId = $state<string | null>(initialParams.follow)
  let eventQuery = $state('')
  let changeFilter = $state<'all' | 'changed'>(initialParams.changeFilter)
  let certaintyFilter = $state<'all' | DisplayPresence['certainty']>(
    initialParams.certaintyFilter as 'all' | DisplayPresence['certainty'],
  )
  const lens = new PerspectiveLoader()
  const perspective = $derived(
    lens.key === `${player.observer}/${player.event?.id}` ? lens.projection : null,
  )
  const perspectiveLoading = $derived(lens.loading)
  const perspectiveError = $derived(lens.error)
  let mounted = $state(false)
  onMount(async () => {
    // SvelteKit assigns its root component after the initial mount flush.
    // Waiting one tick keeps URL synchronisation from calling replaceState
    // while that root is still undefined.
    await tick()
    player.load()
    mounted = true
  })

  // A character's point of view hides, in the scene as on the map, every body
  // their projection does not name — and everybody while it is still loading.
  const subjective = $derived(perspectiveCharacterId !== 'canon')
  const observerBody = $derived(
    [...identities].find(([, id]) => id === perspectiveCharacterId)?.[0],
  )
  const observerTitle = $derived(
    observerBody ? presenceName(observerBody) : $t.reconstruction.unknownCharacter,
  )
  const observerView = $derived({ observer: perspectiveCharacterId, projection: perspective })
  const visibleExtras = $derived(
    observedBy(extras, observerView, (shown) => shown.id.slice('avatar-'.length)),
  )
  let sceneCharacters = $derived(
    observedBy(
      data.sceneCharacters
        .filter((character) => character.eventId === chronologicalEvents[currentIndex]?.event.id)
        .map((character) => ({
          ...character,
          name: displayName(character.canonicalName, $locale),
          shown: visibleExtras.find((extra) => extra.id === `avatar-${character.bodyId}`) ?? null,
        })),
      observerView,
      (character) => character.bodyId,
    ).sort((left, right) => left.name.localeCompare(right.name, $locale)),
  )

  let activeBodyIds = $derived(new Set(sceneCharacters.map((character) => character.bodyId)))
  let presenceChanges = $derived(diffPresences(previousPresences, currentPresences))
  let visiblePresenceChanges = $derived(
    observedBy(presenceChanges, observerView, (presence) => presence.entityId),
  )

  let changedPresences = $derived(
    visiblePresenceChanges.filter((presence) => presence.change !== 'unchanged'),
  )
  let overviewMarkers = $derived(
    visiblePresenceChanges
      .filter((presence) => presence.tierId)
      .filter((presence) => changeFilter === 'all' || presence.change !== 'unchanged')
      .filter((presence) => certaintyFilter === 'all' || presence.certainty === certaintyFilter)
      .map((presence) => ({
        id: presence.entityId,
        label: presence.name,
        tierId: presence.tierId!,
        locationLabel: presence.locationLabel,
        certainty: presence.certainty,
        precision: presence.precision,
        active: activeBodyIds.has(presence.entityId),
        change: presence.change,
        previousLocationLabel: presence.previousLocationLabel,
        previousTierId: presence.previousTierId,
      })),
  )
  const visibleCurrentPresences = $derived(
    observedBy(currentPresences, observerView, (presence) => presence.entityId),
  )
  let perspectiveCharacters = $derived.by(() => {
    const characters: Record<string, string> = {}
    const eventId = chronologicalEvents[currentIndex]?.event.id
    for (const character of data.sceneCharacters) {
      if (character.eventId !== eventId && character.characterId !== perspectiveCharacterId)
        continue
      characters[character.characterId] = displayName(character.canonicalName, $locale)
    }
    if (subjective) return [{ id: perspectiveCharacterId, name: observerTitle }]
    return Object.entries(characters)
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, $locale))
  })
  let unknownPresences = $derived(visibleCurrentPresences.filter((presence) => !presence.tierId))
  let filteredEvents = $derived(
    chronologicalEvents
      .map((entry, index) => ({
        ...entry,
        index,
        event: subjective
          ? {
              ...entry.event,
              title: `${$locale === 'fr' ? 'Séquence' : 'Sequence'} ${index + 1}`,
              summary: '',
              isFlashback: false,
            }
          : entry.event,
      }))
      .filter((entry) => {
        const query = eventQuery.trim().toLocaleLowerCase($locale)
        return (
          !query ||
          eventTitle(entry.event.title, $locale).toLocaleLowerCase($locale).includes(query) ||
          entry.event.summary.toLocaleLowerCase($locale).includes(query) ||
          String(entry.chapter.number).includes(query)
        )
      }),
  )
  let selectedEvent = $derived(chronologicalEvents[currentIndex])
  let selectedHour = $derived(shipHourOf(selectedEvent?.event ?? {}))
  let selectedEvidence = $derived.by(() => {
    if (!selectedEvent) return []
    const { chapter, event } = selectedEvent
    return evidenceForEvent({
      chapterNumber: chapter.number,
      eventId: event.id,
      occurredAtBasis: event.occurredAtBasis,
      occurredAtSource: event.occurredAtSource,
      sourceIds: data.sourceIdsByEvent[event.id] ?? [],
      sources: data.sources,
    })
  })
  let followedName = $derived(
    visibleCurrentPresences.find((a) => a.entityId === followedBodyId)?.name ?? null,
  )
  let followedEventIndexes = $derived.by(() => {
    if (subjective || !followedBodyId) return [] as number[]
    const indexes: number[] = []
    chronologicalEvents.forEach((entry, index) => {
      if (
        data.sceneCharacters.some(
          (character) =>
            character.eventId === entry.event.id && character.bodyId === followedBodyId,
        ) ||
        data.presences.some(
          (presence) =>
            presence.entityId === followedBodyId &&
            (presence.fromEvent.id === entry.event.id ||
              presence.untilEvent?.id === entry.event.id),
        )
      ) {
        indexes.push(index)
      }
    })
    return indexes
  })
  let activeTechnique = $derived($activeHatsu ? localizeHatsu($activeHatsu, $locale) : null)
  $effect(() => {
    if (!mounted) return
    const query = player.query(
      writeReconstructionUrl({
        eventId: selectedEvent?.event.id ?? null,
        view: player.mode === 'scene' ? 'scene' : 'overview',
        follow: followedBodyId,
        changesOnly: changeFilter === 'changed',
        certainty: certaintyFilter,
        observer: perspectiveCharacterId,
      }),
    )
    const hash =
      !player.incoming && window.location.hash.startsWith('#cut=') ? '' : window.location.hash
    if (window.location.search.slice(1) === query && hash === window.location.hash) return
    untrack(() =>
      replaceState(`${window.location.pathname}${query ? `?${query}` : ''}${hash}`, $page.state),
    )
  })

  $effect(() =>
    lens.request({
      observer: perspectiveCharacterId,
      event: selectedEvent?.event.id ?? null,
      spoiler: data.spoilerLimit,
    }),
  )
  let hatsuReading = $derived.by(() => {
    if (!$activeHatsu) return null
    const selected = selectedBodyId
      ? visiblePresenceChanges.find((presence) => presence.entityId === selectedBodyId)
      : null
    switch ($activeHatsu.kind) {
      case 'future':
      case 'divination':
      case 'prophecy':
        return $t.reconstruction.hatsuReadings.future(changedPresences.length)
      case 'scout':
      case 'surveillance':
      case 'dowsing':
      case 'blood-search':
        return selected
          ? $t.reconstruction.hatsuReadings.trace(selected.name, selected.change)
          : $t.reconstruction.hatsuReadings.chooseTarget
      case 'chain-bind':
      case 'chain-rule':
      case 'curse':
      case 'ability-loan':
      case 'inherit':
      case 'elastic':
        return $t.reconstruction.hatsuReadings.characterTarget
      default:
        return $t.reconstruction.hatsuReadings.sceneTarget
    }
  })

  function presenceName(entityId: string): string {
    const legacy = data.presences.find((presence) => presence.entityId === entityId)
    const canonicalName =
      legacy?.body?.character?.canonicalName ??
      legacy?.body?.label ??
      $t.reconstruction.unknownCharacter
    return displayName(canonicalName, $locale)
  }

  function momentAt(index: number) {
    return reconstructAt({
      index,
      chronologicalEvents,
      worldEvents: data.worldEvents,
      presences: data.presences,
      sceneCharacters: data.sceneCharacters,
      locations: data.locations,
      locationSlugs: data.locationSlugs,
      ship,
      nameOf: presenceName,
    })
  }

  const frame: Frame = $derived({
    id: selectedEvent?.event.id,
    chapter: selectedEvent?.chapter.number,
    title: subjective ? observerTitle : eventTitle(selectedEvent?.event.title ?? '', $locale),
    source: selectedEvent?.event.sourceId ?? '',
    hour: shipTimeOfDay('canon', selectedHour.hours),
    locationId: selectedEvent?.event.locationId,
    slug: (data.locationSlugs as Record<string, string>)[selectedEvent?.event.locationId ?? ''],
    actors: cast({
      slugs: data.locationSlugs,
      presences: visibleCurrentPresences,
      avatars: visibleExtras,
      cast: sceneCharacters,
      identities,
    }),
    subjective,
    observerBody,
    nen: activeTechnique?.name ?? null,
  })
  function chooseScene(index: number) {
    player.choose(index)
  }
  function watchCharacter(character: SceneTarget) {
    if (!character.shown) return
    selectedBodyId = character.bodyId
    player.show('scene')
    player.camera = 'shoulder'
    player.pick(frame, character.bodyId)
  }
  function selectOverviewCharacter(entityId: string) {
    selectedBodyId = entityId
  }

  function toggleFollow(entityId: string) {
    followedBodyId = followedBodyId === entityId ? null : entityId
    selectedBodyId = entityId
    player.picks = followedBodyId ? [entityId] : []
  }

  function jumpFollow(direction: -1 | 1) {
    const candidates = followedEventIndexes.toSorted((a, b) => a - b)
    const destination =
      direction < 0
        ? candidates.filter((index) => index < currentIndex).at(-1)
        : candidates.find((index) => index > currentIndex)
    if (destination !== undefined) chooseScene(destination)
  }
</script>

<Seo
  title={$t.reconstruction.seoTitle}
  description={$t.reconstruction.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.reconstruction.breadcrumb, path: $link('/reconstruction') },
  ])}
/>

<div class="reconstruction-page">
  {#if data.error}
    <section class="error-state" role="alert" aria-labelledby="reconstruction-error-title">
      <p class="eyebrow">{$t.reconstruction.loadErrorEyebrow}</p>
      <h2 id="reconstruction-error-title">{$t.reconstruction.loadErrorTitle}</h2>
      <p>{$t.reconstruction.loadErrorBody}</p>
      <button type="button" onclick={() => location.reload()}>{$t.reconstruction.retry}</button>
    </section>
  {:else if chronologicalEvents.length === 0}
    <section class="empty-state"><p>{$t.reconstruction.empty}</p></section>
  {:else}
    <ReconstructionWorkspace
      {player}
      {frame}
      markers={overviewMarkers}
      venues={data.locations}
      links={data.sceneCharacters}
      bind:selectedId={selectedBodyId}
      observers={perspectiveCharacters}
      time={selectedHour.label}
      filtered={changeFilter !== 'all' || certaintyFilter !== 'all'}
      loading={perspectiveLoading}
      error={perspectiveError}
      follow={!subjective && followedBodyId && followedName
        ? {
            name: followedName,
            count: followedEventIndexes.length,
            onPrevious: () => jumpFollow(-1),
            onNext: () => jumpFollow(1),
            onStop: () => {
              followedBodyId = null
              player.picks = []
            },
          }
        : null}
    >
      {#snippet children(showNames, inspect, inspectDeck)}
        {#if player.mode !== 'walk'}
          <ReconstructionViewport>
            <ReconstructionOverview
              markers={overviewMarkers}
              selectedId={selectedBodyId}
              onSelect={inspect}
              {showNames}
              detailed={showNames || Boolean(activeTechnique)}
              onGroup={inspectDeck}
              loading={perspectiveLoading}
            />
          </ReconstructionViewport>
        {:else}
          <Walk {frame} requested={player.picks[0]} extras={visibleExtras} {selectedHour} />
        {/if}
      {/snippet}
      {#snippet timeline(dismiss)}
        <ReconstructionTimeline
          entries={filteredEvents}
          bind:query={eventQuery}
          {currentIndex}
          followed={followedEventIndexes}
          onChoose={chooseScene}
          onDone={dismiss}
        />
      {/snippet}
      {#snippet inspector(initial, dismiss, deck)}
        <ReconstructionInspector
          {initial}
          event={{
            chapter: selectedEvent.chapter.number,
            title: frame.title,
            summary: subjective ? '' : selectedEvent.event.summary,
            time: selectedEvent.event.occurredAtLabel,
            evidence: subjective ? [] : selectedEvidence,
          }}
          changes={changedPresences}
          people={{
            initialDeck: deck,
            cast: sceneCharacters,
            avatars: visibleExtras,
            presences: visibleCurrentPresences,
            selectedId: selectedBodyId,
            followedId: followedBodyId,
            onSelect: selectOverviewCharacter,
            onWatch: watchCharacter,
            onFollow: toggleFollow,
            onDone: dismiss,
          }}
          statistics={{
            total: visibleCurrentPresences.length,
            exact: visibleExtras.length,
            approximate: visibleCurrentPresences.filter(
              (presence) => presence.tierId && presence.precision !== 'EXACT_ROOM',
            ).length,
            unlocated: unknownPresences,
          }}
        />
      {/snippet}
      {#snippet filters(showNames, onNames, dismiss)}
        <ReconstructionFilters
          bind:changeFilter
          bind:certaintyFilter
          {showNames}
          {onNames}
          onDone={dismiss}
          hatsu={{
            name: activeTechnique?.name ?? null,
            reading: hatsuReading,
            color: activeTechnique?.color ?? null,
            onChoose: () => hatsuPanelOpen.set(true),
          }}
          status={{
            loading: perspectiveLoading,
            error: perspectiveError,
            summary: perspective
              ? $t.reconstruction.perspectiveSummary(
                  perspective.visibleBodyIds.length,
                  perspective.knownFactCount,
                  perspective.beliefCount,
                )
              : null,
          }}
        />
      {/snippet}
    </ReconstructionWorkspace>
  {/if}
</div>
