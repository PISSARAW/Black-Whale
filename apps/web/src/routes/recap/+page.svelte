<script lang="ts">
  import Road from './Road.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import { knowledgeCopy } from '$lib/reading/knowledgeCopy'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import { MORENA_STORY } from '$lib/reading/storylines'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const copy = $derived(readingCopy[$locale])
  const hasKnowledge = $derived(data.recap?.chapters.some(({ knowledge }) => knowledge.length))
  const changes = $derived(data.recap?.chapters.filter(({ relation }) => relation) ?? [])
  const currentChanges = $derived(
    new Map(changes.map((change) => [change.relation?.thread, change.href])),
  )
</script>

<Seo title={copy.title} description={copy.intro} />

<div class="recap-page">
  <header>
    <h1>{copy.title}</h1>
    <p>{copy.intro}</p>
  </header>

  <Road road={data.road} />

  <nav class="story-links" aria-label={copy.stories}>
    {#each data.stories as story (story.id)}
      <a href={$link(story.href)} aria-current={story.id === data.active ? 'page' : undefined}>
        {story.label}
      </a>
    {/each}
    <a href={$link(data.parallelHref)}>{parallelCopy[$locale].title}</a>
    <a href={$link(data.knowledgeHref)}>{knowledgeCopy[$locale].title}</a>
  </nav>

  {#if data.options.length}
    <form method="get" action={$link('/recap')}>
      {#if data.active !== MORENA_STORY}<input
          type="hidden"
          name="story"
          value={data.active}
        />{/if}
      <label for="reading-chapter">{copy.chapter}</label>
      <div class="picker">
        {#key `${data.active}:${data.chapter}`}
          <select
            id="reading-chapter"
            name="chapter"
            value={data.chapter}
          >
            {#if data.chapter < data.first - 1}
              <option value={data.chapter}>{copy.chapterName} {data.chapter}</option>
            {/if}
            <option value={data.first - 1}>{copy.before(data.first)}</option>
            {#each data.options as chapter (chapter)}
              <option value={chapter}>{copy.chapterName} {chapter}</option>
            {/each}
          </select>
        {/key}
        <button type="submit">{copy.show}</button>
      </div>
    </form>
  {:else}
    <p>{copy.cap} {data.max}.</p>
  {/if}

  {#if data.recap}
    {@const recap = data.recap}
    <header class="story-heading">
      <h2>{recap.title}</h2>
      <p>{copy.onward} <strong>{recap.nextChapter}</strong></p>
      <nav aria-label={recap.title}>
        <a href="#changes">{copy.changes}</a>
        {#if hasKnowledge}<a href="#knowledge">{copy.knowledge}</a>{/if}
        {#if changes.length}<a href="#relations">{copy.relations}</a>{/if}
      </nav>
    </header>

    <section id="changes">
      <h3>{copy.changes}</h3>
      <ol class="records">
        {#each recap.chapters as chapter (chapter.href)}
          <li>
            <h4><span class="chapter-number">{chapter.number}</span> {chapter.title}</h4>
            <p>{chapter.recap}</p>
            <a href={$link(chapter.href)}>{copy.evidence}</a>
            {#if chapter.intersection}
              <div class="parallel">
                <a href={$link(chapter.intersection.eventHref)}>{copy.relatedEvent}</a>
                {#if chapter.intersection.storyHref}
                  <a href={$link(chapter.intersection.storyHref)}>{copy.otherThread}</a>
                {/if}
              </div>
            {/if}
          </li>
        {/each}
      </ol>
    </section>

    {#if hasKnowledge}
      <section id="knowledge">
        <h3>{copy.knowledge}</h3>
        <ul class="records facts">
          {#each recap.chapters as chapter (chapter.href)}
            {#each chapter.knowledge as knowledge (knowledge.fact)}
              <li>
                <h4>{knowledge.actor ?? copy.states.reader}</h4>
                <p class="meta">
                  {copy.chapterName}
                  {chapter.number}
                  {#if knowledge.state !== 'reader'}
                    · {copy.states[knowledge.state]}{/if}
                </p>
                <p>{knowledge.fact}</p>
                <a href={$link(knowledge.href)}
                  >{copy.source} · {copy.chapterName} {chapter.number}</a
                >
              </li>
            {/each}
          {/each}
        </ul>
      </section>
    {/if}
    {#if changes.length}
      <section id="relations">
        <h3>{copy.relations}</h3>
        <ol class="records">
          {#each changes as change (change.href)}
            {#if change.relation}
              <li>
                <p class="meta">
                  {currentChanges.get(change.relation.thread) === change.href
                    ? copy.current
                    : copy.earlier}
                </p>
                <h4>{change.relation.from} → {change.relation.to}</h4>
                <p>{change.relation.label}</p>
                <a href={$link(change.href)}>{copy.source} · {copy.chapterName} {change.number}</a>
              </li>
            {/if}
          {/each}
        </ol>
      </section>
    {/if}
    <footer>
      <a href={$link(recap.timelineHref)}>{copy.timeline}</a>
      {#if recap.mapHref}<a href={$link(recap.mapHref)}>{copy.map}</a>{/if}
      {#if recap.filmHref}<a href={$link(recap.filmHref)}>{copy.film}</a>{/if}
      {#if recap.gameHref}<a href={$link(recap.gameHref)}>{copy.game}</a>{/if}
    </footer>
  {:else if data.options.length}
    <p>{copy.empty(data.first)}</p>
  {/if}
</div>

<style>
  .recap-page {
    max-width: 62rem;
    overflow-wrap: anywhere;
    margin-inline: auto;
    padding: clamp(1.25rem, 5vw, 4rem);
    color: var(--ink);
  }

  .story-links {
    margin-top: 1.15rem;
    gap: 0.4rem 1rem;
  }

  .story-links a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding-block: 0.45rem;
  }

  .story-links a[aria-current] {
    font-weight: 650;
    text-decoration-thickness: 2px;
  }

  h1 {
    font-size: clamp(2.1rem, 6vw, 3.75rem);
  }
  h2 {
    font-size: clamp(1.6rem, 4vw, 2.4rem);
  }
  h3 {
    font-size: 1.4rem;
  }
  h4 {
    font-size: 1.05rem;
  }
  header p {
    margin-block: 0.6rem;
  }
  h1,
  h2,
  h3,
  h4 {
    line-height: 1.2;
  }

  form,
  .story-heading,
  section,
  footer {
    border-top: 1px solid var(--line-default);
    margin-block: 1.8rem;
    padding-top: 1.25rem;
  }

  section {
    scroll-margin-block-start: 5rem;
  }
  a {
    color: var(--accent-gold-bright);
    text-underline-offset: 0.2em;
  }
  nav,
  footer,
  .picker,
  .parallel {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem 1.4rem;
  }
  .picker {
    margin-top: 0.45rem;
  }

  select,
  button {
    max-width: 100%;
    background: var(--surface-void);
    color: inherit;
    border: 1px solid var(--line-default);
    padding: 0.6rem 0.85rem;
    min-height: 44px;
    font: inherit;
  }

  button {
    color: var(--accent-gold-bright);
    cursor: pointer;
  }
  :is(a, button, select):focus-visible {
    outline: 2px solid var(--accent-gold-bright);
    outline-offset: 3px;
  }

  .records {
    list-style: none;
    padding: 0;
    margin: 0.85rem 0 0;
  }
  .records li {
    padding: 0.8rem 0;
  }
  .records li + li {
    border-top: 1px solid var(--line-default);
  }
  li p {
    margin-block: 0.4rem;
  }
  .chapter-number {
    color: var(--accent-gold-bright);
    margin-inline-end: 0.5rem;
  }
  .meta,
  li a {
    font-size: 0.88rem;
  }
  .parallel {
    margin-top: 0.4rem;
  }
</style>
