<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import { knowledgeCopy } from '$lib/reading/knowledgeCopy'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import {
    parallelTimelinePath,
    parseStoryline,
    readingKnowledgePath,
  } from '$lib/reading/storylines'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const copy = $derived(knowledgeCopy[$locale])
  const reading = $derived(readingCopy[$locale])
</script>

<Seo title={copy.title} description={copy.intro} />

<div class="knowledge-page">
  <header>
    <a href={$link(parallelTimelinePath(data.chapter))}>{parallelCopy[$locale].title}</a>
    <h1>{copy.title}</h1>
    <p>{copy.intro}</p>
  </header>

  {#if data.options.length}
    <form method="get" action={$link(readingKnowledgePath())}>
      {#key `${data.chapter}:${data.story}:${data.actor}`}
        <label>
          {reading.chapter}
          <select name="chapter" value={data.chapter}>
            <option value={Math.min(data.chapter, data.first - 1)}
              >{reading.before(data.first)}</option
            >
            {#each data.options as chapter (chapter)}
              <option value={chapter}>{reading.chapterName} {chapter}</option>
            {/each}
          </select>
        </label>
        <label>
          {copy.story}
          <select name="story" value={data.story ?? ''}>
            <option value="">{copy.allStories}</option>
            {#each data.stories as story (story.id)}
              <option value={story.id}>{story.label}</option>
            {/each}
          </select>
        </label>
        <label>
          {copy.observer}
          <select name="actor" value={data.actor ?? ''}>
            <option value="">{copy.allObservers}</option>
            {#each data.actors as actor (actor.id)}
              <option value={actor.id}>{actor.name}</option>
            {/each}
          </select>
        </label>
        <button type="submit">{copy.show}</button>
      {/key}
    </form>
  {:else}
    <p>{reading.cap} {data.max}.</p>
  {/if}

  {#snippet scene(source: PageData['reader'][number]['source'])}
    <div class="scene">
      <span class="meta">{copy.source}</span>
      {#if source.kind === 'event'}
        <a href={$link(source.href)}>{source.label}</a>
      {:else}
        <strong>{source.label}</strong>
        <a href={$link(source.href)}>{copy.chapterSource}</a>
      {/if}
    </div>
  {/snippet}

  {#each data.facts as fact (fact.id)}
    <section class="fact" id="knowledge-{fact.id}">
      <h2>{fact.label}</h2>
      <ul class="edges">
        {#each fact.edges as edge (edge.id)}
          <li class="edge">
            <div class="observer">
              <a
                href={$link(
                  readingKnowledgePath(data.chapter, {
                    story: parseStoryline(data.story),
                    actor: edge.actor.id,
                  }),
                )}
              >
                <strong>{edge.actor.name}</strong>
              </a>
              <span class="meta">{edge.storyLabel}</span>
            </div>
            <div class="acquisition">
              <strong>{reading.states[edge.state]}</strong>
              <span class="meta">{copy.since(edge.chapter)}</span>
              {#if edge.fact !== fact.label}<p>{edge.fact}</p>{/if}
            </div>
            {@render scene(edge.source)}
          </li>
        {/each}
      </ul>
    </section>
  {/each}

  {#if data.reader.length}
    <section class="reader">
      <h2>{copy.reader}</h2>
      <ul>
        {#each data.reader as entry (entry.id)}
          <li>
            <p>{entry.fact}</p>
            <span class="meta">{reading.chapterName} {entry.chapter} · {entry.storyLabel}</span>
            {@render scene(entry.source)}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if !data.facts.length && !data.reader.length}
    <p>{copy.empty}</p>
  {/if}
</div>

<style>
  .knowledge-page {
    max-width: 77rem;
    margin-inline: auto;
    padding: clamp(1.25rem, 5vw, 4rem);
    color: var(--ink);
  }

  h1 {
    font-size: clamp(2.2rem, 6vw, 3.75rem);
    line-height: 1.15;
    margin-block: 0.6rem;
  }
  h2 {
    font-size: clamp(1.18rem, 2.4vw, 1.55rem);
    line-height: 1.35;
  }
  p {
    margin-block: 0.45rem;
  }
  a {
    color: var(--accent-gold-bright);
    text-underline-offset: 0.18em;
    overflow-wrap: anywhere;
  }

  form {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 0.75rem;
    margin-block: 1.35rem 2rem;
  }

  label {
    display: grid;
    gap: 0.4rem;
  }
  select,
  button {
    background: var(--surface-void);
    color: inherit;
    border: 1px solid var(--line-default);
    padding: 0.55rem 0.8rem;
    min-height: 44px;
    max-width: 100%;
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

  .fact {
    scroll-margin-block-start: 5rem;
    margin-block: 1.25rem;
    border: 1px solid var(--line-default);
    border-top: 2px solid var(--accent-gold-bright);
    padding: clamp(0.65rem, 2vw, 1rem);
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0.65rem 0 0;
  }
  .edge {
    display: grid;
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.45fr) minmax(0, 1.1fr);
    gap: 1rem;
    margin-block: 0.5rem;
  }

  .observer,
  .acquisition,
  .scene {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.55rem 0.65rem;
    background: var(--surface-void);
    border: 1px solid var(--line-default);
    min-width: 0;
  }

  .observer,
  .acquisition {
    position: relative;
  }
  .observer::after,
  .acquisition::after {
    content: '';
    position: absolute;
    top: 50%;
    inset-inline-end: calc(-1rem - 1px);
    width: 1rem;
    border-top: 1px solid var(--line-default);
  }

  .meta {
    color: var(--text-secondary);
    font-size: 0.86rem;
  }
  .acquisition p {
    margin-block: 0.15rem;
  }

  .reader {
    margin-block-start: 2rem;
  }
  .reader li {
    padding: 0.65rem 0.85rem;
    margin-block: 0.55rem;
    border: 1px solid var(--line-default);
  }
  .reader .scene {
    margin-top: 0.5rem;
  }

  @media (max-width: 700px) {
    label {
      width: 100%;
    }
    .edge {
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
    }
    .edge > div + div {
      border-top: 0;
    }
    .observer::after,
    .acquisition::after {
      display: none;
    }
  }
</style>
