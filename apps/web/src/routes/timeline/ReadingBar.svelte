<script lang="ts">
  import { t, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import { peopleIn, anchors, type Scene } from './navigation'
  import VoyageStrip from './VoyageStrip.svelte'
  import SceneReader from './SceneReader.svelte'
  import ParallelPanel from './ParallelPanel.svelte'

  let {
    data,
    items,
    active,
    person,
    onPersonChange,
  }: {
    data: PageData
    items: Scene[]
    active: Scene | undefined
    person: string
    onPersonChange: (value: string) => void
  } = $props()
  let fr = $derived($locale === 'fr')
  let people = $derived(peopleIn(data.chapters))
  let chapters = $derived(
    [...new Map(items.map((i) => [i.chapter.number, i.chapter])).values()].sort(
      (a, b) => a.number - b.number,
    ),
  )
  let latest = $derived(
    anchors(
      data.chapters.flatMap((chapter) => chapter.events.map((event) => ({ chapter, event }))),
    ).at(-1)?.[0],
  )
  let width = $state(1024)
  let narrow = $derived(width < 670)
  let reader: SceneReader
  function jump(id: string) {
    const card = document.querySelector<HTMLElement>('[data-scene="' + CSS.escape(id) + '"]')
    card?.focus({ preventScroll: true })
    card?.scrollIntoView({ block: 'start' })
  }
</script>

<svelte:window bind:innerWidth={width} />
<ParallelPanel rows={data.parallel} {items} {jump} />
<SceneReader bind:this={reader} {items} {jump} />
<div class="sticky-voyage">
  <div class="commands">
    <select
      aria-label={$t.timeline.quickChapterAccess}
      value={active?.chapter.number}
      onchange={(e) => {
        const target = items.find((i) => i.chapter.number === Number(e.currentTarget.value))
        if (target) jump(target.event.id)
      }}
      disabled={!items.length}
    >
      {#each chapters as chapter (chapter.id)}
        <option value={chapter.number}>
          {$t.common.chapterShort(chapter.number)}{narrow &&
          active?.chapter.number === chapter.number
            ? ''
            : ' · ' + (chapter.title || $t.timeline.untitled)}
        </option>
      {/each}
    </select>
    <select
      value={person}
      onchange={(event) => onPersonChange(event.currentTarget.value)}
      aria-label={fr ? 'Suivre un personnage' : 'Follow a character'}
    >
      <option value="">
        {narrow ? (fr ? 'Tous' : 'All') : fr ? 'Tous les personnages' : 'All characters'}
      </option>
      {#each people as [id, p] (id)}
        <option value={id}>{p.name} · {p.count}</option>
      {/each}
    </select>
    <button
      aria-label={fr ? 'Lecture cinéma' : 'Cinema reader'}
      disabled={!active}
      onclick={() => active && reader.open(active.event.id)}
    >
      <span aria-hidden="true">▷</span><span class="caption">
        {fr ? ' Lecture cinéma' : ' Cinema reader'}
      </span>
    </button>
  </div>
  {#if active}
    <VoyageStrip {active} {items} {jump} {latest} />
  {/if}
</div>

<style>
  .commands {
    display: flex;
    gap: 1rem;
    max-width: 1180px;
    margin: 0 auto;
    align-items: center;
  }
  select,
  button {
    background: var(--surface-void);
    color: var(--text-primary);
    border: none;
    cursor: pointer;
    font: 0.9rem var(--font-sans);
    min-width: 0;
    min-height: 44px;
  }
  select {
    max-width: 35%;
    border-bottom: 1px solid var(--line-default);
  }
  button {
    color: var(--accent-gold-bright);
    margin-left: auto;
  }
  button:disabled {
    opacity: 0.55;
  }
  .sticky-voyage {
    position: sticky;
    top: var(--header-height);
    z-index: 15;
    margin-bottom: 1.75rem;
    background: var(--surface-void);
  }
  @media (max-width: 670px) {
    .commands {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 44px;
      gap: 0 0.7rem;
    }
    select {
      max-width: 100%;
      width: 100%;
      font-size: 16px;
    }
    button {
      margin: 0;
      font-size: 1.35rem;
    }
    .caption {
      display: none;
    }
  }
  @media (max-height: 500px) {
    .sticky-voyage {
      position: static;
    }
  }
</style>
