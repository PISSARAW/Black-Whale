<script lang="ts">
  import { link, t } from '$lib/i18n'
  import { locationLabel } from '$lib/utils/displayNames'
  import { latestPosition, journeyEvent } from './locations'
  import { useDirectory } from './directoryState.svelte'
  import type { Profile } from './directory'
  import Icon from './Icon.svelte'
  let {
    profile,
    chapter = $bindable(0),
    subject = $bindable(''),
    openMap,
  }: { profile: Profile; chapter: number; subject: string; openMap: () => void } = $props()
  const s = useDirectory()
  const p = $derived(profile.character)
  const appearances = $derived(p.mangaAppearances.filter((a) => a.status !== 'absent').reverse())
  const visits = $derived([...profile.chapterTrajectory].reverse())
  const last = $derived(latestPosition(profile.chapterTrajectory, subject, chapter || Infinity))
  const rows = $derived(
    visits.filter(
      (v) =>
        (!chapter || v.chapter === chapter) &&
        (!subject || v.visits.some((x) => x.subject === subject)),
    ),
  )
  const subjects = $derived({
    character: s.fr ? 'Personnage' : 'Character',
    body: s.fr ? 'Corps' : 'Body',
    consciousness: s.fr ? 'Conscience' : 'Consciousness',
  })
  const states = $derived<Record<string, string>>($t.characterDetail.states)
  const humanize = (v: string) => states[v] || v.toLowerCase().replaceAll('_', ' ')
  const kinds = $derived<Record<string, string>>($t.characterDetail.kinds)
  let paging = $state({ chapter: 0, subject: '', offset: 0 })
  const start = $derived(
    paging.chapter === chapter && paging.subject === subject ? paging.offset : 0,
  )
  function shift(delta: number) {
    paging = { chapter, subject, offset: start + delta }
  }
</script>

<div id="trajectory">
  {#if profile.catalogueOnly}
    <p class="note">
      {s.fr
        ? 'Historique détaillé temporairement indisponible. Le parcours reprend les apparitions du manga.'
        : 'Detailed history is temporarily unavailable. This journey uses manga appearances.'}
    </p>
  {/if}
  <div class="bw-split">
    <h3 class="group-title">{s.fr ? 'Parcours par chapitre' : 'Journey by chapter'}</h3>
    <button type="button" class="bw-textbtn" onclick={openMap}
      ><Icon name="pin" />{s.fr ? 'Navire' : 'Ship'}</button
    >
  </div>
  {#if last}<p class="hint">
      {s.fr ? 'Dernier repère' : 'Last record'} · {$t.discovery.chapter(last.chapter)}
    </p>{/if}
  <div class="bw-trackline">
    <select
      class="bw-select"
      aria-label={s.fr ? 'Chapitre du parcours' : 'Journey chapter'}
      bind:value={chapter}
    >
      <option value={0}>{s.fr ? 'Tous les chapitres' : 'All chapters'}</option>
      {#each visits as row (row.chapter)}<option value={row.chapter}
          >{$t.discovery.chapter(row.chapter)}</option
        >{/each}
    </select>
    <select
      class="bw-select"
      aria-label={s.fr ? 'Corps ou conscience' : 'Body or consciousness'}
      bind:value={subject}
    >
      <option value="">{s.fr ? 'Toutes les positions' : 'All positions'}</option>
      {#each Object.entries(subjects) as [key, title] (key)}<option value={key}>{title}</option
        >{/each}
    </select>
  </div>
  <div aria-live="polite">
    {#each rows.slice(start, start + 4) as row (row.chapter)}
      {@const points = row.visits.filter((v) => !subject || v.subject === subject)}
      <div class="bw-event">
        <span class="bw-year">{row.chapter}</span>
        <div>
          <p class="hint">
            {$t.characterDetail.positionsCount(points.length)} · {points.length > 1 &&
            row.isMovement
              ? $t.characterDetail.routeWithinChapter
              : points.length > 1
                ? $t.characterDetail.bodyConsciousnessPositions
                : $t.characterDetail.positionInChapter}
          </p>
          {#each points as visit, i (i)}
            <div class="visit" class:spirit={visit.subject === 'consciousness'}>
              <b>{points.length > 1 ? i + 1 + ' · ' : ''}{locationLabel(visit.location, s.lang)}</b>
              <p class="hint">
                {subjects[visit.subject]}{visit.certainty ? ' · ' + humanize(visit.certainty) : ''}
              </p>
              {#if visit.detail}<p class="copy">{visit.detail}</p>{/if}
            </div>
          {/each}
          {#each row.events.filter((e) => journeyEvent(e, subject)) as event, idx (idx)}
            <span class="state">{kinds[event.kind]} · {humanize(event.label)}</span>
          {/each}
          {#if row.chapter >= 340}<div>
              <a
                href={$link(
                  '/timeline?follow=' +
                    p.id +
                    (s.limit == null ? '' : '&chapter=' + s.limit) +
                    '#chapter-' +
                    row.chapter,
                )}>{s.fr ? 'Chronologie' : 'Timeline'}<Icon name="upRight" /></a
              >
            </div>{/if}
        </div>
      </div>
    {:else}<p class="note">
        {s.fr ? 'Aucune position pour cette sélection.' : 'No positions for this selection.'}
      </p>{/each}
  </div>
  {#if rows.length > 4}
    <div class="bw-pagebar">
      <span
        >{start + 1} – {Math.min(start + 4, rows.length)}{s.fr
          ? ' sur '
          : ' of '}{rows.length}</span
      >
      <button
        type="button"
        class="bw-circle"
        disabled={!start}
        aria-label={s.fr ? 'Chapitres plus récents' : 'Newer chapters'}
        onclick={() => shift(-4)}><Icon name="left" /></button
      >
      <button
        type="button"
        class="bw-circle"
        disabled={start + 4 >= rows.length}
        aria-label={s.fr ? 'Chapitres antérieurs' : 'Older chapters'}
        onclick={() => shift(4)}><Icon name="right" /></button
      >
    </div>
  {/if}
  <details class="bw-more" id="appearances">
    <summary
      ><Icon name="book" /><span>{$t.characterDetail.sections.appearances}</span><small
        >{appearances.length}</small
      ><Icon name="down" /></summary
    >
    <div class="bw-inside">
      {#each appearances as a, idx (idx)}
        <div class="bw-external">
          {#if a.chapter >= 340}<a href={$link('/chapters/' + a.chapter + s.suffix)}
              >Ch. {a.chapter} · {a.title}<Icon name="upRight" /></a
            >{:else}<span>Ch. {a.chapter} · {a.title}</span>{/if}
          <small>{humanize(a.status)}</small>
        </div>
      {:else}<p class="hint">
          {s.fr ? 'Aucune apparition documentée.' : 'No documented appearance.'}
        </p>{/each}
    </div>
  </details>
  {#each ['battles', 'competitions'] as key (key)}
    {@const battles = key === 'battles'}
    {@const items = battles ? p.battles : p.competitions}
    {#if items.length}
      <details class="bw-more" id={key}>
        <summary
          ><Icon name={battles ? 'burst' : 'award'} /><span
            >{battles
              ? s.fr
                ? 'Combats'
                : 'Battles'
              : s.fr
                ? 'Compétitions'
                : 'Competitions'}</span
          ><small>{items.length}</small><Icon name="down" /></summary
        >
        {#each items as item, idx (idx)}<p class="copy">
            {typeof item === 'string' ? item : item.label || item.name}
          </p>{/each}
      </details>
    {/if}
  {/each}
</div>
