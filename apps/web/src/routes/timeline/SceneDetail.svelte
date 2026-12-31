<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { Scene } from './navigation'
  import { link, locale, t } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { clockLabel, clockNote } from './clock'
  import { mapPath } from './sceneIndex'
  import { readingSearch } from './readingPosition'
  import { timelineEvent } from '$lib/reading/timelineLinks'
  let {
    scene,
    follow,
    children,
  }: { scene: Scene; follow: (id: string) => void; children: Snippet } = $props()
  let event = $derived(scene.event)
  let fr = $derived($locale === 'fr')
</script>

<div class="scene-detail">
  <div class="detail-time">
    {$t.common.chapterShort(scene.chapter.number)} · {$t.timeline.sequenceShort(event.sequence)}
  </div>
  <div class="date-evidence">
    <p class="detail-time">{clockLabel(event, $locale)}</p>
    <p>{clockNote(event, $locale)}</p>
    <small>
      {event.occurredAtSource === 'community'
        ? $t.timeline.communitySourced
        : fr
          ? 'Référence'
          : 'Reference'} ·
      {#if event.publicId}
        <a data-hatsu-pass href={$link(timelineEvent(event.publicId, readingSearch()))}
          >{$t.timeline.chapterLabel(scene.chapter.number)} ↗</a
        >
      {:else}{$t.timeline.chapterLabel(scene.chapter.number)}{/if}
    </small>
  </div>
  {#if event.art?.room}<img src={event.art.room} alt="" width="640" height="360" />{/if}
  {#if event.place}<p>{event.place.name}</p>{/if}
  <p>{event.summary}</p>
  {#if event.stops?.length}
    {#each event.stops as stop (stop)}
      <div class="scene-cast">
        {#if stop.place}
          <a
            data-hatsu-pass
            href={$link(mapPath({ ...event, place: stop.place }, readingSearch()))}
          >
            {stop.place.name} ↗
          </a>
        {/if}
        {#each event.art?.participants.filter( (p) => stop.ids.includes(p.id) ) ?? [] as person (person.id)}
          <button onclick={() => follow(person.id)}
            ><ShipIcon name="character" />{person.name}</button
          >
        {/each}
      </div>
    {/each}
  {:else if event.art?.participants.length}
    <div class="scene-cast">
      {#each event.art.participants as person (person.id)}
        <button onclick={() => follow(person.id)}><ShipIcon name="character" />{person.name}</button
        >
      {/each}
    </div>
  {/if}
  {#if event.art?.mentions?.length}
    <p class="mentioned">
      {fr ? 'Cités seulement' : 'Mentioned only'} · {event.art.mentions.join(' · ')}
    </p>
  {/if}
  {@render children()}
</div>

<style>
  .mentioned,
  .scene-cast a {
    font-size: 0.84rem;
    color: var(--text-secondary);
  }
  .scene-cast a {
    display: flex;
    align-items: center;
    color: var(--accent-gold-bright);
    text-decoration: none;
  }
</style>
