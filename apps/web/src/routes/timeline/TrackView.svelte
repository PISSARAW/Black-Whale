<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import { link, locale, t } from '$lib/i18n'
  import { clockLabel } from './clock'
  import SceneClock from './SceneClock.svelte'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { followCards, followIndex, sceneDay, type Scene } from './navigation'
  import { periods, type Person, type Comparison, type Order } from './tracks'
  import { readingSearch } from './readingPosition'
  import { mapPath } from './sceneIndex'
  import MeetingDetail from './MeetingDetail.svelte'
  import JourneyFocus from './JourneyFocus.svelte'
  import { separateNames } from './scenePresence'
  import { journeyStops } from './journeyStops'
  import Portrait from './Portrait.svelte'
  import './trackView.css'
  import './parallelRows.css'
  import './encounters.css'
  import { parallelRows, neighboringShared } from './parallelRows'

  let {
    tracks,
    focus = $bindable(''),
    onfocusperson,
    limit,
    gaps,
    items,
    comparison,
    active,
    order,
    followScroll,
    navigate,
    open,
    remove,
    reset,
    sharedOnly,
  }: {
    tracks: (Person & { color: string | undefined })[]
    focus?: string
    onfocusperson: () => void
    limit?: number
    gaps: Map<string, string>
    items: Scene[]
    comparison: Comparison
    active?: Scene
    order: Order
    followScroll: (id: string) => void
    navigate: (id: string) => void
    open: (scene: Scene) => void
    remove: (id: string) => void
    reset: () => void
    sharedOnly: boolean
  } = $props()
  let fr = $derived($locale === 'fr')
  let byDay = $derived(order === 'chronological')
  let groups = $derived(
    periods(items, order, $locale).map((group) => ({
      ...group,
      rows: parallelRows(group.scenes, comparison.lanes),
    })),
  )
  let present = $derived(comparison.lanes.get(active?.event.id ?? '') ?? [])
  function nextLabel(scene: Scene) {
    const day = sceneDay(scene.event)
    const laterDay = byDay && day && day !== (active && sceneDay(active.event))
    return laterDay ? $t.voyage.day(day) : $t.common.chapterShort(scene.chapter.number)
  }
  let headHeight = $state(0)
  let stops = $derived(
    journeyStops(
      items,
      { ...comparison, tracks },
      items.findIndex((s) => s.event.id === active?.event.id),
    ),
  )
  let hovered = $state('')
  function inspect(id: string) {
    if (focus !== id) onfocusperson()
    focus = focus === id ? '' : id
  }
  let focused = $derived(tracks.findIndex((p) => p.id === focus))
  let emphasized = $derived(tracks.findIndex((p) => p.id === (hovered || focus)))
  let nearby = $derived(neighboringShared(items, active, comparison))
  function hover(e: PointerEvent, id: string) {
    if (e.pointerType === 'mouse') hovered = id
  }
  let current = $derived(
    groups.findIndex((group) => group.scenes.some((s) => s.event.id === active?.event.id)),
  )
  let label = $derived(byDay ? (fr ? 'Jours de voyage' : 'Voyage days') : $t.timeline.chapters)
  function go(index: number) {
    const first = groups[index]?.scenes[0]
    if (first) navigate(first.event.id)
  }
  function count(n: number) {
    return n + (fr ? ' scène' : ' scene') + (n === 1 ? '' : 's')
  }
</script>

<div
  class="timeline-layout journeys"
  style:--lanes={tracks.length}
  style:--head-real={headHeight ? headHeight + 'px' : undefined}
>
  <aside aria-label={label}>
    <p>{label}</p>
    <nav use:followIndex>
      {#each groups as group, i (group.key)}
        <button aria-current={current === i ? 'location' : undefined} onclick={() => go(i)}>
          <span>{group.title}</span><small>{group.scenes.length}</small>
        </button>
      {/each}
    </nav>
    {#if comparison.shared}
      <div class="next-shared">
        <span>{fr ? 'En commun' : 'Shared'}</span>
        {#each nearby as target, n (n)}
          <button
            disabled={!target}
            aria-label={n === 0
              ? fr
                ? 'Scène commune précédente'
                : 'Previous shared scene'
              : fr
                ? 'Scène commune suivante'
                : 'Next shared scene'}
            onclick={() => target && navigate(target.event.id)}><ShipIcon name="arrow" /></button
          >
        {/each}
      </div>
    {/if}
  </aside>
  <div class="reading-list" use:followCards={followScroll}>
    <header class="track-head" bind:clientHeight={headHeight}>
      <div class="period-nav">
        <button
          aria-label={byDay
            ? fr
              ? 'Jour précédent'
              : 'Previous day'
            : fr
              ? 'Chapitre précédent'
              : 'Previous chapter'}
          disabled={current <= 0}
          onclick={() => go(current - 1)}><ShipIcon name="arrow" /></button
        >
        <span>{groups[current]?.title ?? '—'}</span>
        <button
          aria-label={byDay
            ? fr
              ? 'Jour suivant'
              : 'Next day'
            : fr
              ? 'Chapitre suivant'
              : 'Next chapter'}
          disabled={current < 0 || current >= groups.length - 1}
          onclick={() => go(current + 1)}><ShipIcon name="arrow" /></button
        >
      </div>
      {#each tracks as person, i (person.id)}
        {@const progress = stops(i)}
        <div
          class="track-name"
          class:present={present.includes(i)}
          style:--track-color={person.color}
        >
          <button
            class="highlight"
            aria-pressed={focus === person.id}
            title={(fr ? 'Parcourir les apparitions de ' : 'Browse appearances of ') + person.name}
            aria-expanded={focus === person.id}
            onpointerenter={(e) => hover(e, person.id)}
            onpointerleave={() => (hovered = '')}
            onclick={() => inspect(person.id)}
          >
            <Portrait {person} />
            <span class="identity">
              <strong>{person.name}</strong>
              <small
                >{progress.number} / {progress.next && !present.includes(i)
                  ? comparison.counts[i]
                  : count(comparison.counts[i] ?? 0)}</small
              >
            </span>
          </button>
          {#if !present.includes(i) && progress.next}
            {@const next = progress.next}
            <button
              class="next-stop"
              title={next.event.title}
              aria-label={(fr ? 'Prochaine scène de ' : 'Next scene for ') +
                person.name +
                ' · ' +
                nextLabel(next)}
              onclick={() => navigate(next.event.id)}>{nextLabel(next)} ↓</button
            >
          {/if}
          <button
            class="remove"
            onclick={() => remove(person.id)}
            aria-label={(fr ? 'Retirer ' : 'Remove ') + person.name}
            ><ShipIcon name="close" /></button
          >
        </div>
      {/each}
      {#if focused >= 0 && tracks[focused]}
        <div class="focus-row" style:--track-color={tracks[focused].color}>
          <JourneyFocus
            person={tracks[focused]}
            {tracks}
            stops={stops(focused)}
            {navigate}
            close={() => {
              focus = ''
              hovered = ''
            }}
          />
        </div>
      {/if}
    </header>

    {#each groups as group, i (group.key)}
      <section aria-label={group.title}>
        {#if i}
          <h2 class="period-heading">
            {group.title}<small>{count(group.scenes.length)}</small>
            {#if gaps.has(group.key)}<small class="elapsed">{gaps.get(group.key)}</small>{/if}
          </h2>
        {/if}
        <div class="band">
          {#if items.length > 1}<div class="lattice" aria-hidden="true">
              {#each tracks as person, n (person.id)}<i
                  class:highlighted={n === emphasized}
                  style:--lane={n}
                  style:--track-color={person.color}
                ></i>{/each}
            </div>{/if}
          <ol>
            {#each group.scenes as scene, j (scene.event.id)}
              {@const row = group.rows[j]!}
              {@const event = scene.event}
              {@const occupied = comparison.lanes.get(event.id) ?? []}
              {@const first = occupied[0] ?? 0}
              {@const last = occupied.at(-1) ?? first}
              {@const encounters = comparison.encounters.get(event.id) ?? []}
              {@const common = encounters.length > 0}
              {@const split =
                occupied.length > 1 && !encounters.some((g) => g.length === occupied.length)}
              {@const reunion = tracks.length > 2 && !split && occupied.length === tracks.length}
              {@const names = occupied.map((n) => tracks[n]?.name).join(' · ')}
              <li
                class:packed={row.compact}
                style:--row={row.index}
                style:--column={first}
                id={event.publicId ? 'event-' + event.publicId : undefined}
              >
                {#if row.compact && row.first}
                  <span class="concurrency" style:--distance={first}>
                    {row.timed
                      ? fr
                        ? 'Même heure'
                        : 'Same time'
                      : fr
                        ? 'Dans la journée'
                        : 'During the day'}
                    <small
                      >{row.timed
                        ? clockLabel(event, $locale, 'short')
                        : fr
                          ? 'Scènes distinctes'
                          : 'Separate scenes'}</small
                    >
                  </span>
                {/if}
                {#if j && gaps.has(event.id)}<div class="time-break">{gaps.get(event.id)}</div>{/if}
                <article
                  class:muted={emphasized >= 0 && !occupied.includes(emphasized)}
                  class:highlighted={emphasized >= 0 && occupied.includes(emphasized)}
                  data-scene={event.id}
                  aria-current={event.id === active?.event.id ? 'step' : undefined}
                  class:common
                  class:split
                  class:reunion
                  style:--start={first}
                  style:--end={last}
                >
                  <div class="moment">
                    <SceneClock {scene} {open} full={!byDay} />
                    <span
                      >{$t.common.chapterShort(scene.chapter.number)}{#if event.isFlashback}
                        ↶{/if}</span
                    >
                  </div>
                  {#if split}
                    {#each encounters as group, line (line)}
                      <span
                        class="meeting-line"
                        aria-hidden="true"
                        style:--start={group[0]}
                        style:--end={group.at(-1)}
                      ></span>
                    {/each}
                  {/if}
                  {#each tracks as person, n (person.id)}
                    <div
                      class="rail"
                      class:here={occupied.includes(n)}
                      class:meeting={encounters.some((group) => group.includes(n))}
                      class:emphasis={emphasized === n}
                      aria-hidden="true"
                      style:--lane={n}
                      style:--track-color={person.color}
                    >
                      {#if occupied.includes(n)}<i></i>{/if}
                    </div>
                  {/each}
                  <div class="stop">
                    <div class="stop-info">
                      <div class="stop-caption">
                        {#if split}
                          <span class="separate"
                            >{fr ? 'Scènes distinctes' : 'Separate scenes'}</span
                          >
                          <span class="stop-people">{separateNames(event, tracks, occupied)}</span>
                        {:else}
                          {#if reunion}<span class="reunion-label"
                              >{fr ? 'Tous ensemble' : 'All together'}</span
                            >{/if}
                          <span class="stop-people">{names}</span>
                        {/if}
                        {#if event.place}
                          <a
                            data-hatsu-pass
                            href={$link(mapPath(event, readingSearch()))}
                            title={$t.timeline.openOnMap(event.title)}
                          >
                            <ShipIcon name="place" />{event.place.name}
                          </a>
                        {/if}
                      </div>
                      {#if row.compact && row.first}
                        <small class="mobile-relation"
                          >{row.timed
                            ? fr
                              ? 'Même heure'
                              : 'Same time'
                            : fr
                              ? 'Scènes distinctes'
                              : 'Separate scenes'}</small
                        >
                      {/if}
                      <h3>
                        <button aria-haspopup="dialog" onclick={dialogTrigger(() => open(scene))}
                          >{event.title}</button
                        >
                      </h3>
                    </div>
                    {#if event.art?.room && items.length > 1}
                      <button
                        class="stop-image"
                        tabindex="-1"
                        aria-label={(fr ? 'Détails de la scène' : 'Scene details') +
                          ' · ' +
                          event.title}
                        onclick={dialogTrigger(() => open(scene))}
                      >
                        <img
                          loading="lazy"
                          decoding="async"
                          width="104"
                          height="62"
                          src={event.art.room}
                          alt=""
                        />
                      </button>
                    {/if}
                  </div>
                </article>
                {#if items.length === 1}<MeetingDetail {scene} {open} {limit} />{/if}
              </li>
            {/each}
          </ol>
        </div>
      </section>
    {:else}
      <div class="empty-state">
        {#if sharedOnly}
          <h2>
            {fr
              ? 'Aucune rencontre confirmée pour cette sélection'
              : 'No confirmed meeting for this selection'}
          </h2>
          <button onclick={reset}
            >{fr ? 'Voir les parcours séparés' : 'Show separate journeys'}</button
          >
        {:else}
          <h2>{fr ? 'Aucune scène pour cette sélection' : 'No scenes match this selection'}</h2>
          <button onclick={reset}>{$t.common.resetSearch}</button>
        {/if}
      </div>
    {/each}
  </div>
</div>
