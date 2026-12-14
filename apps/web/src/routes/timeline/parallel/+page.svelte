<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import { knowledgeCopy } from '$lib/reading/knowledgeCopy'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import { parallelTimelinePath, readingKnowledgePath } from '$lib/reading/storylines'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const copy = $derived(parallelCopy[$locale])
  const reading = $derived(readingCopy[$locale])
  const crossingRows = $derived(data.rows.filter(({ crossings }) => crossings.length > 0))
</script>

<Seo title={copy.title} description={copy.intro} />

<div class="parallel-page">
  <header>
    <a href={$link('/timeline')}>{reading.all}</a>
    <h1>{copy.title}</h1>
    <p>{copy.intro}</p>
    <a href={$link(readingKnowledgePath(data.chapter))}>{knowledgeCopy[$locale].title}</a>
  </header>

  {#if data.options.length}
    <form method="get" action={$link(parallelTimelinePath())}>
      <label for="parallel-chapter">{reading.chapter}</label>
      <div class="picker">
        {#key data.chapter}
          <select id="parallel-chapter" name="chapter" value={data.chapter}>
            <option value={Math.min(data.chapter, data.first - 1)}
              >{reading.before(data.first)}</option
            >
            {#each data.options as chapter (chapter)}
              <option value={chapter}>{reading.chapterName} {chapter}</option>
            {/each}
          </select>
        {/key}
        <button type="submit">{copy.show}</button>
      </div>
    </form>
  {:else}
    <p>{reading.cap} {data.max}.</p>
  {/if}

  {#if crossingRows.length}
    <nav class="crossing-links" aria-label={copy.crossings}>
      <strong>{copy.crossings}</strong>
      {#each crossingRows as row (row.chapter)}
        <a href="#parallel-chapter-{row.chapter}">{reading.chapterName} {row.chapter}</a>
      {/each}
    </nav>
  {/if}

  {#if data.rows.length}
    <nav class="lanes lane-links" aria-label={reading.stories}>
      {#each data.lanes as lane (lane.id)}
        <a href={$link(lane.recapHref)}>
          <strong>{lane.label}</strong>
          <span>{copy.recap}</span>
        </a>
      {/each}
    </nav>

    {#each data.rows as row (row.chapter)}
      <section class="chapter" id="parallel-chapter-{row.chapter}">
        <header class="chapter-heading">
          <h2>{reading.chapterName} {row.chapter}</h2>
          {#if !row.crossings.length && data.lanes.filter(({ id }) => row.lanes[id].length).length > 1}
            <p>{copy.aligned}</p>
          {/if}
        </header>

        <div class="lanes">
          {#each data.lanes as lane (lane.id)}
            {@const events = row.lanes[lane.id]}
            {#if events.length}
              <div class="lane" data-story={lane.id}>
                <h3>{lane.label}</h3>
                <ul>
                  {#each events as event (event.id)}
                    <li id="parallel-event-{event.id}">
                      <a href={$link(event.href)}>{event.title}</a>
                    </li>
                  {/each}
                </ul>
              </div>
            {:else}
              <div class="lane empty" aria-hidden="true"></div>
            {/if}
          {/each}
        </div>

        {#if row.crossings.length}
          <ul class="crossings">
            {#each row.crossings as crossing (crossing.key)}
              <li>
                <strong>{copy.crossing}</strong>
                <div>
                  <a href="#parallel-event-{crossing.from.id}">
                    {reading.chapterName}
                    {crossing.from.chapter} · {crossing.from.title}
                  </a>
                  <span aria-hidden="true">↔</span>
                  <a href="#parallel-event-{crossing.to.id}">
                    {reading.chapterName}
                    {crossing.to.chapter} · {crossing.to.title}
                  </a>
                </div>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/each}
  {:else}
    <p>{data.options.length ? copy.empty(data.first) : reading.empty(data.first)}</p>
  {/if}
</div>

<style>
  .parallel-page {
    max-width: 77rem;
    margin-inline: auto;
    padding: clamp(1.25rem, 5vw, 4rem);
    color: var(--ink);
  }

  h1 {
    margin-block: 0.6rem;
    font-size: clamp(2.2rem, 6vw, 3.75rem);
    line-height: 1.1;
  }

  h2 {
    font-size: 1.3rem;
  }
  h3 {
    font: 650 0.9rem/1.35 var(--font-sans);
  }
  p {
    margin-block: 0.45rem;
  }
  a {
    color: var(--accent-gold-bright);
    text-underline-offset: 0.18em;
  }
  form {
    margin-block: 1.5rem 2rem;
  }

  .picker {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-top: 0.45rem;
  }

  select,
  button {
    background: var(--surface-void);
    color: inherit;
    border: 1px solid var(--line-default);
    padding: 0.55rem 0.8rem;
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

  .crossing-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1rem;
    margin-block: 0 1rem;
  }

  .lanes {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.6rem;
  }

  .lane-links a,
  .lane {
    padding: 0.65rem 0.8rem;
    border: 1px solid var(--line-default);
  }

  .lane-links a {
    display: grid;
    gap: 0.3rem;
  }

  .lane-links span,
  .chapter-heading p {
    font-size: 0.85rem;
  }
  .chapter-heading p {
    color: var(--text-secondary);
  }
  .chapter {
    scroll-margin-block-start: 5rem;
    margin-block: 1.2rem;
  }

  .chapter-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 0.9rem;
    margin-bottom: 0.45rem;
  }

  .lane {
    border-inline-start: 2px solid var(--line-default);
  }
  .lane[data-story='nen-classes'] {
    border-inline-start-color: #80b7b2;
  }
  .lane[data-story='mafia-war'] {
    border-inline-start-color: #c08782;
  }
  .lane[data-story='morena-borksen'] {
    border-inline-start-color: var(--accent-gold-bright);
  }
  .lane.empty {
    border-inline-start-width: 1px;
  }
  .lane ul,
  .crossings {
    list-style: none;
    padding: 0;
    margin: 0.5rem 0 0;
  }
  .lane li {
    padding-block: 0.3rem;
    scroll-margin-block-start: 5rem;
  }
  .lane li:target {
    outline: 1px solid var(--accent-gold-bright);
    outline-offset: 0.15rem;
  }

  .crossings li {
    padding: 0.65rem 0.8rem;
    border-inline-start: 2px solid var(--accent-gold-bright);
  }

  .crossings li div {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.3rem 0.65rem;
    margin-top: 0.25rem;
  }

  @media (max-width: 660px) {
    .lanes {
      grid-template-columns: minmax(0, 1fr);
    }
    .lane-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }
    .lane-links a {
      display: block;
      padding: 0.4rem 0.55rem;
      font-size: 0.85rem;
    }
    .lane-links span {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .lane.empty {
      display: none;
    }
  }
</style>
