<script lang="ts">
  import { locale, t, link } from '$lib/i18n'
  import type { Scene } from './navigation'
  import type { Person } from './tracks'
  import type { Stops } from './journeyStops'
  import { mapPath } from './sceneIndex'
  import { readingSearch } from './readingPosition'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'

  let {
    person,
    tracks,
    stops,
    navigate,
    close,
  }: {
    person: Person
    tracks: Person[]
    stops: Stops
    navigate: (id: string) => void
    close: () => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let companions = $derived(
    tracks
      .filter(
        (track) =>
          track.id !== person.id &&
          stops.meeting?.event.art?.participants.some((p) => p.id === track.id),
      )
      .map((p) => p.name)
      .join(' · '),
  )
  function caption(scene: Scene) {
    return $t.common.chapterShort(scene.chapter.number) + ' · ' + scene.event.title
  }
  let back = $derived(fr ? 'Apparition précédente' : 'Previous appearance')
  let forward = $derived(fr ? 'Apparition suivante' : 'Next appearance')
  let meet = $derived(fr ? 'Scène commune suivante' : 'Next shared scene')
</script>

<div class="journey-focus" role="group" aria-label={person.name}>
  <div class="details">
    <div class="last">
      {#if stops.place}
        <a
          href={$link(mapPath(stops.place.event, readingSearch()))}
          data-hatsu-pass
          title={caption(stops.place)}
        >
          <ShipIcon name="place" />
          <span
            >{fr ? 'Dernier lieu connu' : 'Last known place'} · {stops.place.event.place
              ?.name}</span
          >
        </a>
      {:else}
        <span>{fr ? 'Lieu encore inconnu' : 'No known location yet'}</span>
      {/if}
      {#if stops.latest}
        <button title={caption(stops.latest)} onclick={() => navigate(stops.latest!.event.id)}>
          {fr ? 'Dernière apparition' : 'Last appearance'} · {$t.common.chapterShort(
            stops.latest.chapter.number,
          )}
        </button>
      {/if}
    </div>
    {#if stops.meeting}
      <button
        class="meeting"
        title={caption(stops.meeting)}
        aria-label={meet + ' · ' + person.name + ' · ' + companions}
        onclick={() => navigate(stops.meeting!.event.id)}
      >
        <ShipIcon name="layers" />
        <span
          >{fr ? 'Avec' : 'With'}
          {companions} · {$t.common.chapterShort(stops.meeting.chapter.number)} ↗</span
        >
      </button>
    {/if}
  </div>
  <div class="steps">
    <button
      disabled={!stops.previous}
      aria-label={back + ' · ' + person.name}
      title={stops.previous ? caption(stops.previous) : back}
      onclick={() => stops.previous && navigate(stops.previous.event.id)}>←</button
    >
    <button
      disabled={!stops.next}
      aria-label={forward + ' · ' + person.name}
      title={stops.next ? caption(stops.next) : forward}
      onclick={() => stops.next && navigate(stops.next.event.id)}
    >
      {stops.next ? $t.common.chapterShort(stops.next.chapter.number) : ''} →</button
    >
    <button class="close" aria-label={$t.common.close} onclick={close}
      ><ShipIcon name="close" /></button
    >
  </div>
</div>

<style>
  .journey-focus,
  .details,
  .last,
  .steps,
  .meeting,
  a {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    min-width: 0;
  }
  .journey-focus {
    grid-column: 1/-1;
    width: 100%;
    margin-top: 0.15rem;
    padding: 0.3rem 0.6rem;
    background: #10232b;
    color: var(--text-secondary);
    border-left: 2px solid var(--track-color);
    font-size: 0.78rem;
    justify-content: space-between;
  }
  .details {
    flex: 1;
    gap: 1.2rem;
  }
  .last {
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
  }
  .last a,
  .last button,
  .meeting {
    min-height: 26px;
    max-width: 100%;
    font-size: inherit;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .last a {
    text-decoration: none;
    color: var(--text-primary);
  }
  .details :global(svg) {
    flex: none;
    width: 16px;
  }
  .details span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .steps {
    flex: none;
    color: var(--track-color);
    gap: 0.1rem;
  }
  .steps button {
    min-width: 40px;
    height: 42px;
    font-size: 0.88rem;
  }
  .steps .close {
    display: grid;
    place-items: center;
    color: var(--text-secondary);
  }
  @media (max-width: 850px) {
    .journey-focus {
      gap: 0.22rem;
      padding: 0.2rem 0.15rem 0.2rem 0.48rem;
      font-size: 0.72rem;
    }
    .details {
      flex-direction: column;
      align-items: stretch;
      gap: 0;
    }
    .steps {
      display: grid;
      grid-template-columns: 36px 36px;
    }
    .steps button {
      min-width: 36px;
      height: 38px;
      font-size: 0.76rem;
    }
    .steps button:nth-child(2) {
      grid-column: 1/-1;
      grid-row: 2;
    }
    .last a,
    .last button,
    .meeting {
      min-height: 29px;
      text-align: left;
    }
  }
</style>
