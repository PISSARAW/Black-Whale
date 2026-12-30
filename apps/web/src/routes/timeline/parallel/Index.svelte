<script lang="ts">
  import { link } from '$lib/i18n'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import { readingCopy } from '$lib/reading/copy'
  import { readingKnowledgePath } from '$lib/reading/storylines'
  import type { Desk } from './desk.svelte'
  import { moment } from './score'
  let { desk }: { desk: Desk } = $props()
  const fr = $derived(desk.fr)
  const copy = $derived(parallelCopy[fr ? 'fr' : 'en'])
  const reading = $derived(readingCopy[fr ? 'fr' : 'en'])
  const steps = $derived(new Map(desk.data.rows.map((r) => [r.chapter, r])))
  const chapters = $derived([...new Set(desk.data.scenes.map((e) => e.issue))])
  function jump(id: string) {
    const e = desk.byId.get(id)
    if (e) desk.go(e)
  }
</script>

<section class="source-index" id="parallel-index">
  <header>
    <h2>{fr ? 'Index des chapitres' : 'Chapter index'}</h2>
    <a href="#parallel-view">{fr ? 'Retour aux pistes' : 'Back to tracks'} ↑</a>
  </header>
  <nav class="guides" aria-label={reading.stories}>
    {#each desk.data.lanes as lane (lane.id)}
      <a href={$link(lane.recapHref)}>{lane.label} <span>{copy.recap}</span></a>
    {/each}
    <a href={$link(readingKnowledgePath(desk.data.chapter))}>{reading.knowledge} ↗</a>
  </nav>
  {#if desk.data.rows.some((r) => r.crossings.length)}
    <nav class="skip-cross" aria-label={copy.crossings}>
      <strong>{copy.crossings}</strong>
      {#each desk.data.rows.filter((r) => r.crossings.length) as row (row.chapter)}
        <a href="#parallel-chapter-{row.chapter}">{reading.chapterName} {row.chapter}</a>
      {/each}
    </nav>
  {/if}
  {#each chapters as chapter (chapter)}
    {@const row = steps.get(chapter)}
    {@const scenes = desk.data.scenes.filter((s) => s.issue === chapter)}
    <section id="parallel-chapter-{chapter}" class="book-row">
      <div>
        <h3>{reading.chapterName} {chapter}</h3>
        {#if row && row.groups.length > 1 && !row.crossings.length}<p>{copy.aligned}</p>{/if}
      </div>
      <div>
        {#each scenes as scene (scene.id)}
          <div
            class="book-item"
            data-story={scene.story ?? scene.tracks[0]}
            id="parallel-event-{scene.id}"
          >
            <button
              onclick={() => {
                jump(scene.id)
                window.scrollTo({ top: 0, behavior: 'instant' })
              }}
            >
              <small
                >{desk.data.topics.find((t) => t.id === (scene.story ?? scene.tracks[0]))?.label}
                {moment(scene, fr)}</small
              >
              <span>{scene.name}</span></button
            >
            <a aria-label={reading.source + ' · ' + scene.name} href={$link(scene.href)}>↗</a>
          </div>
        {/each}
        {#each row?.crossings ?? [] as pair (pair.key)}
          <div class="book-path">
            <strong>{copy.crossing}</strong>
            {#each [pair.from, pair.to] as end (end.id)}<a
                href="#parallel-event-{end.id}"
                onclick={() => jump(end.id)}>{reading.chapterName} {end.chapter} · {end.title}</a
              >{/each}
          </div>
        {/each}
      </div>
    </section>
  {/each}
</section>
