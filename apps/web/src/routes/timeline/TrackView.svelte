<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import { publicText } from '$lib/i18n/publicText'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { followCards, followIndex, type Scene } from './navigation'
  import { periods, type Person, type Comparison, type Order } from './tracks'
  import { mapPath } from './sceneIndex'
  import Portrait from './Portrait.svelte'
  import './trackView.css'

  let {
    tracks,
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
    tracks: Person[]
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
  let groups = $derived(periods(items, order, $locale))
  let current = $derived(
    groups.findIndex((group) => group.scenes.some((s) => s.event.id === active?.event.id)),
  )
  const colors = ['#ddbc68', '#6fc9bc', '#94b6ed', '#df99a2']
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
      return fr ? 'Heure inconnue' : 'Time unknown'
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
        <div class="track-name" style:--track-color={colors[i]}>
          <Portrait {person} />
          <div>
            <strong>{person.name}</strong>
            <small>{count(comparison.counts[i] ?? 0)}</small>
          </div>
          <button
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
          <h2 class="period-heading">{group.title}<small>{count(group.scenes.length)}</small></h2>
        {/if}
        <ol>
          {#each group.scenes as scene (scene.event.id)}
            {@const event = scene.event}
            {@const occupied = comparison.lanes.get(event.id) ?? []}
            {@const first = occupied[0] ?? 0}
            {@const last = occupied.at(-1) ?? first}
            {@const common = occupied.length > 1}
            {@const names = occupied.map((n) => tracks[n]?.name).join(' · ')}
            <li id={event.publicId ? 'event-' + event.publicId : undefined}>
              <article
                data-scene={event.id}
                aria-current={event.id === active?.event.id ? 'step' : undefined}
                class:common
                style:--start={first}
                style:--end={last}
              >
                <div class="moment">
                  <span
                    title={timeHint(event)}
                    class:uncertain={event.occurredAtHours === null}
                    class:sourced={event.occurredAtSource === 'community'}>{time(event)}</span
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
                    aria-hidden="true"
                    style:--lane={n}
                    style:--track-color={colors[n]}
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
      </section>
    {:else}
      <div class="empty-state">
        <h2>{fr ? 'Aucune scène pour cette sélection' : 'No scenes match this selection'}</h2>
        <button onclick={reset}>{$t.common.resetSearch}</button>
      </div>
    {/each}
  </div>
</div>
