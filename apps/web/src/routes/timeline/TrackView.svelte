<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import { publicText } from '$lib/i18n/publicText'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { followCards, followIndex, sceneDay, type Scene } from './navigation'
  import { periods, type Person, type Comparison, type Order } from './tracks'
  import { mapPath } from './sceneIndex'
  import Portrait from './Portrait.svelte'
  import './trackView.css'
  import './parallelRows.css'
  import { parallelRows, neighboringShared, upcoming } from './parallelRows'

  let {
    tracks,
    gaps,
    items,
    comparison,
    active,
    order,
    followScroll,
    navigate,
    timeHint,
    open,
    remove,
    reset,
  }: {
    tracks: (Person & { color: string | undefined })[]
    gaps: Map<string, string>
    items: Scene[]
    comparison: Comparison
    active?: Scene
    order: Order
    followScroll: (id: string) => void
    navigate: (id: string) => void
    timeHint: (event: Scene['event']) => string
    open: (scene: Scene) => void
    remove: (id: string) => void
    reset: () => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let byDay = $derived(order === 'chronological')
  let groups = $derived(
    periods(items, order, $locale).map((group) => ({
      ...group,
      rows: parallelRows(group.scenes, comparison.lanes),
    })),
  )
  let later = $derived(groups[0] ? upcoming(items, comparison, groups[0].rows) : [])
  function nextLabel(scene: Scene) {
    const day = sceneDay(scene.event)
    const laterDay = byDay && day && day !== sceneDay(items[0]!.event)
    return laterDay ? $t.voyage.day(day) : $t.common.chapterShort(scene.chapter.number)
  }
  let hovered = $state('')
  let focus = $state('')
  let emphasized = $derived(tracks.findIndex((p) => p.id === (hovered || focus)))
  let nearby = $derived(neighboringShared(items, active, comparison.lanes))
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
  function time(event: Scene['event']) {
    const label = publicText(event.occurredAtLabel, $locale)
    if (!label) return $t.timeline.undated
    if (!byDay) return label
    if (event.occurredAtHours === null) {
      if (label.startsWith('≈')) return label
      return '—'
    }
    const clock = label
      .split('·')
      .at(-1)
      ?.trim()
      .replace(/(\d{1,2})h(\d{2})/g, '$1 h $2')
      .replace(/(\d)-(\d)/, '$1 – $2')
    return (event.occurredAtBasis === 'derived' ? '≈ ' : '') + (clock ?? label)
  }
</script>

<div class="timeline-layout journeys" style:--lanes={tracks.length}>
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
    <header class="track-head">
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
        <div class="track-name" style:--track-color={person.color}>
          <button
            class="highlight"
            aria-pressed={focus === person.id}
            title={(fr ? 'Mettre en évidence · ' : 'Highlight · ') + person.name}
            onpointerenter={(e) => hover(e, person.id)}
            onpointerleave={() => (hovered = '')}
            onclick={() => (focus = focus === person.id ? '' : person.id)}
          >
            <Portrait {person} />
            <span class="identity">
              <strong>{person.name}</strong>
              <small>{count(comparison.counts[i] ?? 0)}</small>
            </span>
          </button>
          <button
            class="remove"
            onclick={() => remove(person.id)}
            aria-label={(fr ? 'Retirer ' : 'Remove ') + person.name}
            ><ShipIcon name="close" /></button
          >
        </div>
      {/each}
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
          <div class="lattice" aria-hidden="true">
            {#each tracks as person, n (person.id)}<i
                class:highlighted={n === emphasized}
                style:--lane={n}
                style:--track-color={person.color}
              ></i>{/each}
          </div>
          {#if !i && tracks.length > 2 && later.length}
            <div class="upcoming">
              {#each later as stop (stop.lane)}
                <button
                  style:--lane={stop.lane}
                  onclick={() => navigate(stop.scene.event.id)}
                  aria-label={(fr ? 'Prochaine scène de ' : 'Next scene for ') +
                    tracks[stop.lane]?.name +
                    ' · ' +
                    nextLabel(stop.scene)}
                  title={stop.scene.event.title}>{nextLabel(stop.scene)} ↓</button
                >
              {/each}
            </div>
          {/if}
          <ol>
            {#each group.scenes as scene, j (scene.event.id)}
              {@const row = group.rows[j]!}
              {@const event = scene.event}
              {@const when = time(event)}
              {@const occupied = comparison.lanes.get(event.id) ?? []}
              {@const first = occupied[0] ?? 0}
              {@const last = occupied.at(-1) ?? first}
              {@const common = occupied.length > 1}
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
                        ? time(event)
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
                  style:--start={first}
                  style:--end={last}
                >
                  <div class="moment">
                    <span
                      title={when === '—'
                        ? fr
                          ? 'Heure inconnue'
                          : 'Time unknown'
                        : timeHint(event)}
                      aria-label={when === '—'
                        ? fr
                          ? 'Heure inconnue'
                          : 'Time unknown'
                        : undefined}
                      class:unscheduled={when === '—'}
                      class:uncertain={event.occurredAtHours === null}
                      class:sourced={event.occurredAtSource === 'community'}>{when}</span
                    >
                    <span
                      >{$t.common.chapterShort(scene.chapter.number)}{#if event.isFlashback}
                        ↶{/if}</span
                    >
                  </div>
                  {#each tracks as person, n (person.id)}
                    <div
                      class="rail"
                      class:here={occupied.includes(n)}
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
                        <span class="stop-people">{names}</span>
                        {#if event.place}
                          <a
                            data-hatsu-pass
                            href={$link(mapPath(event))}
                            title={$t.timeline.openOnMap(event.title)}
                          >
                            <ShipIcon name="place" />{event.place.name}
                          </a>
                        {/if}
                      </div>
                      <h3>
                        <button aria-haspopup="dialog" onclick={() => open(scene)}
                          >{event.title}</button
                        >
                      </h3>
                    </div>
                    {#if event.art?.room}
                      <button
                        class="stop-image"
                        tabindex="-1"
                        aria-label={(fr ? 'Détails de la scène' : 'Scene details') +
                          ' · ' +
                          event.title}
                        onclick={() => open(scene)}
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
              </li>
            {/each}
          </ol>
        </div>
      </section>
    {:else}
      <div class="empty-state">
        <h2>{fr ? 'Aucune scène pour cette sélection' : 'No scenes match this selection'}</h2>
        <button onclick={reset}>{$t.common.resetSearch}</button>
      </div>
    {/each}
  </div>
</div>
