<script lang="ts">
  import Section from '$lib/archive/Section.svelte'
  import Portrait from '../characters/Portrait.svelte'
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

<Seo title={copy.title} description={copy.intro} />

<Section view="knowledge">
  <header>
    <a class="ar-tag" href={$link(parallelTimelinePath(data.chapter))}
      >← {parallelCopy[$locale].title}</a
    >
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
        <button class="ar-primary" type="submit">{copy.show}</button>
      {/key}
    </form>
  {:else}
    <p>{reading.cap} {data.max}.</p>
  {/if}

  {#each data.facts as fact (fact.id)}
    <section class="fact" id="knowledge-{fact.id}">
      <h2>{fact.label}</h2>
      <ul class="edges">
        {#each fact.edges as edge (edge.id)}
          <li class="edge">
            <div class="observer">
              <Portrait id={edge.actor.id} name={edge.actor.name} />
              <div>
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
    {#if data.options.length && data.chapter < data.first}
      <aside>
        <h2>{$locale === 'fr' ? 'Où en es-tu dans ta lecture ?' : 'How far have you read?'}</h2>
        <p>
          {$locale === 'fr'
            ? 'Choisis le dernier chapitre que tu as lu pour afficher les informations connues à ce moment du récit.'
            : 'Select the last chapter you read to see what the characters knew at that point in the story.'}
        </p>
      </aside>
    {:else}
      <p>{copy.empty}</p>
    {/if}
  {/if}
</Section>

<style>
  aside {
    padding: clamp(20px, 3vw, 36px);
    border-left: 3px solid var(--link);
    background: linear-gradient(90deg, #162b41, transparent);
  }
  aside p {
    margin: 10px 0 0;
  }
  header {
    margin-bottom: 28px;
  }
  form {
    display: grid;
    grid-template-columns: 1fr 1.4fr 1.25fr auto;
    gap: 16px;
    align-items: end;
    padding: 20px;
    background: #0b152399;
    border: 1px solid var(--edge);
    border-radius: 20px;
    margin-bottom: 40px;
  }
  label {
    display: grid;
    gap: 6px;
    min-width: 0;
    color: var(--muted);
    font-size: 14px;
  }
  select {
    font-size: 16px;
  }
  section {
    margin-top: 42px;
  }
  section:target h2 {
    color: var(--link);
  }
  ul {
    list-style: none;
    padding: 0;
    margin-top: 16px;
    border-block: 1px solid var(--edge);
  }
  li {
    display: grid;
    align-items: start;
    gap: 12px 30px;
    padding: 22px 0;
  }
  li + li {
    border-top: 1px solid var(--edge);
  }
  .edge {
    grid-template-columns: 1fr 1.25fr 1fr;
  }
  .observer {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .observer :global(.bw-avatar) {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    object-fit: cover;
    border-radius: 50%;
    background: #22364d;
    color: var(--muted);
    display: grid;
    place-items: center;
    font-size: 13px;
    font-weight: 650;
  }
  .meta {
    font-size: 14px;
    display: block;
    color: var(--muted);
  }
  .scene a,
  .scene strong {
    display: block;
  }
  .scene {
    font-size: 15px;
  }
  .acquisition {
    position: relative;
    padding-left: 18px;
  }
  .acquisition::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0.55em;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--link);
    box-shadow: 0 0 0 4px #99d5ff19;
  }
  .acquisition p {
    margin-top: 6px;
  }
  .reader {
    border-radius: 20px;
    background: var(--panel);
    padding: clamp(16px, 3vw, 32px);
  }
  .reader ul {
    border-bottom: none;
  }
  .reader li {
    grid-template-columns: 1.6fr 1fr;
  }
  .reader .scene {
    grid-column: 2;
    grid-row: 1/3;
  }
  .reader p {
    color: var(--ink);
  }
  @media (max-width: 900px) {
    form {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .edge {
      gap: 18px;
    }
  }
  @media (max-width: 700px) {
    .edge,
    .reader li {
      grid-template-columns: 1fr;
    }
    .reader .scene {
      grid-column: auto;
      grid-row: auto;
    }
    .edge .scene {
      margin-left: 18px;
    }
  }
  @media (max-width: 540px) {
    form {
      grid-template-columns: 1fr;
      gap: 12px;
      padding: 16px;
    }
  }
</style>
