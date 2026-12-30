<script lang="ts">
  import { link } from '$lib/i18n'
  import { base } from '$app/paths'
  import { readingCopy } from '$lib/reading/copy'
  import { parallelCopy } from '$lib/reading/parallelCopy'
  import { knowledgeCopy } from '$lib/reading/knowledgeCopy'
  import Icon from '../theories/workspace/Icon.svelte'
  import Portrait from '../theories/workspace/Portrait.svelte'
  import { urlFor, sections } from './reading'
  import type { Reel } from './reel.svelte'
  let { book }: { book: Reel } = $props()
  const d = $derived(book.data),
    fr = $derived(book.fr),
    lang = $derived(fr ? 'fr' : 'en')
  const copy = $derived(readingCopy[lang])
  const story = $derived(book.topic?.id)
  const steps = $derived(book.items.filter((s) => s.story === story && !!story))
  const rows = $derived(steps.length ? steps : book.list)
  const changes = $derived(rows.filter((s) => s.relation))
  const facts = $derived(rows.flatMap((s) => s.knowledge.map((k) => ({ ...k, issue: s.issue }))))
  const subjects = ['plots', 'people', 'decks', 'now', 'cinema'] as const
  const chapter = $derived(d.chapter)
</script>

{#if d.scenes.length}
  <nav class="browse" aria-label={fr ? 'Parcourir' : 'Browse'}>
    <button onclick={() => book.open('recent')}
      ><Icon name="history" />{sections.recent[book.lang]}</button
    >
    {#each subjects as group (group)}
      <button onclick={() => book.open(group)}
        >{sections[group][book.lang]}<Icon name="right" size={14} /></button
      >
    {/each}
  </nav>
  <div class="columns">
    <article id="changes">
      <header>
        <small
          >{book.since > 339
            ? 'Ch. ' + (book.since + 1) + ' – ' + chapter
            : copy.chapterName + ' ' + chapter}</small
        >
        <h2>
          {book.label
            ? copy.changes
            : book.since > 339
              ? fr
                ? 'Ce qui a changé'
                : 'What changed'
              : fr
                ? 'Le fil du voyage'
                : 'The story so far'}
        </h2>
        <nav>
          <button onclick={() => book.open('reading')}
            ><Icon name="book" />{fr ? 'Mode lecture' : 'Reading mode'}</button
          >
          {#if facts.length}<a href="#knowledge">{copy.knowledge}</a>{/if}
          {#if changes.length}<a href="#relations">{fr ? 'Relations' : 'Relationships'}</a>{/if}
        </nav>
      </header>
      {#each rows as shot (shot.id)}
        <section class="record">
          <h3><span>{shot.number}</span> {shot.title}</h3>
          {#if shot.issue !== shot.number}<small
              >{fr ? 'Révélé au chapitre' : 'Revealed in chapter'} {shot.issue}</small
            >{/if}
          <p>{shot.body}</p>
          <nav>
            <a href={$link(shot.href)}>{copy.evidence} ↗</a>
            <button onclick={() => book.jump(shot)}>{fr ? 'Voir la scène' : 'Show scene'}</button>
            {#if shot.intersection}
              <a href={$link(shot.intersection.eventHref)}>{copy.relatedEvent}</a>
              {#if shot.intersection.storyHref}<a href={$link(shot.intersection.storyHref)}
                  >{copy.otherThread}</a
                >{/if}
            {/if}
          </nav>
        </section>
      {/each}
      {#if facts.length}
        <section id="knowledge">
          <h2>{copy.knowledge}</h2>
          {#each facts as fact (fact)}
            <div class="record">
              <h3>{fact.actor ?? copy.states.reader}</h3>
              {#if fact.state !== 'reader'}<small>{copy.states[fact.state]}</small>{/if}
              <p>{fact.fact}</p>
              <a href={$link(fact.href)}>{copy.source} · Ch. {fact.issue} ↗</a>
            </div>
          {/each}
        </section>
      {/if}
      {#if changes.length}
        <section id="relations">
          <h2>{copy.relations}</h2>
          {#each changes as shot (shot.id)}
            {#if shot.relation}
              <div class="record">
                <small
                  >{changes
                    .slice()
                    .reverse()
                    .find((s) => s.relation?.thread === shot.relation?.thread) === shot
                    ? copy.current
                    : copy.earlier}</small
                >
                <h3>{shot.relation.from} → {shot.relation.to}</h3>
                <p>{shot.relation.label}</p>
                <a href={$link(shot.href)}>{copy.source} · Ch. {shot.issue} ↗</a>
              </div>
            {/if}
          {/each}
        </section>
      {/if}
    </article>
    <aside>
      {#if chapter < d.max}
        <a
          class="next"
          data-sveltekit-preload-data="off"
          href={$link('/chapters/' + (chapter + 1) + '?chapter=' + (chapter + 1))}
          ><span>{copy.onward}</span><strong>{copy.chapterName} {chapter + 1}</strong><Icon
            name="right"
          /></a
        >
      {:else}
        <p>{fr ? 'Lecture à jour jusqu’au chapitre' : 'Caught up through chapter'} {chapter}.</p>
      {/if}
      <nav class="resources">
        <a href={$link(story === d.active ? d.timelineHref : '/timeline?chapter=' + chapter)}
          >{copy.timeline}</a
        >
        <a
          aria-label={parallelCopy[lang].title}
          href={$link('/timeline/parallel?chapter=' + chapter)}>{parallelCopy[lang].title}</a
        >
        <a href={$link('/knowledge?chapter=' + chapter)}>{knowledgeCopy[lang].title}</a>
        {#if story === 'morena-borksen'}
          {#if d.mapHref}<a aria-label={copy.map} href={$link(d.mapHref)}>{copy.map}</a>{/if}
          {#if d.filmHref}<a aria-label={copy.film} href={$link(d.filmHref)}>{copy.film}</a>{/if}
          {#if d.gameHref}<a aria-label={copy.game} href={$link(d.gameHref)}>{copy.game}</a>{/if}
        {/if}
      </nav>
      <h2>{copy.stories}</h2>
      <nav class="directory" aria-label={copy.stories}>
        {#each d.topics as t (t.id)}
          <a
            href={$link(urlFor(t.id, chapter))}
            aria-current={book.filter === t.id ? 'page' : undefined}
          >
            {#if t.actor}<Portrait actor={t.actor} size={36} />{:else}<span class="ocean"
                ><Icon name="ship" /></span
              >{/if}
            {t.label}<Icon name="right" size={15} /></a
          >
        {/each}
      </nav>
      {#if d.films.length}
        <h2>Black Whale Cinema</h2>
        {#each d.films as film (film.href)}
          <button
            class="movie"
            onclick={() => {
              book.film = film
              book.open('film')
            }}
            ><img alt="" src={base + film.poster} loading="lazy" /><span>{film.title}</span></button
          >
        {/each}
      {/if}
    </aside>
  </div>
{/if}
