<script lang="ts">
  import { base } from '$app/paths'
  import { page } from '$app/state'
  import { link } from '$lib/i18n'
  import { untrack, onMount, type Snippet } from 'svelte'
  import { parallelTimelinePath, recapPath } from '$lib/reading/storylines'
  import type { Range } from '$lib/war/knowledge/types'
  import { Log } from './book.svelte'
  import {
    sections,
    issueLead,
    matches,
    journalUrl,
    editionUrl,
    type Entry,
    type Section,
    type Panel,
  } from './entries'
  import Icon from '../../theories/workspace/Icon.svelte'
  import Masthead from './Masthead.svelte'
  import References from './References.svelte'
  import Toolbar from './Toolbar.svelte'
  import Picture from './Picture.svelte'
  import Details from './Details.svelte'
  import Personal from './Personal.svelte'
  import Board from './Board.svelte'
  import './journal.css'
  import './paper.css'
  import './reading.css'
  import './mobile.css'
  let {
    panel,
    range,
    fr,
    children,
  }: { panel: Panel; range: Range; fr: boolean; children: Snippet } = $props()
  const book = untrack(() => new Log(panel, range, fr))
  const entries = book.entries
  const lang = $derived(fr ? 0 : 1)
  const section = $derived.by((): Section => {
    const value = page.url.searchParams.get('section')
    return value && Object.hasOwn(sections, value) ? (value as Section) : 'summary'
  })
  const article = $derived(entries.find((e) => e.id === page.url.searchParams.get('entry')))
  const lead = $derived(issueLead(entries, range.chapter))
  const other = $derived(entries.filter((e) => e.issue === range.chapter && e !== lead).reverse())
  const strands = entries.filter((e, i) => entries.findIndex((t) => t.key === e.key) === i)
  const columns = $derived(
    strands.filter((e) => e.story && e.key !== lead?.key && e.issue < range.chapter),
  )
  const results = $derived(matches(entries, range.query, fr))
  const focus = $derived(article ?? lead)
  const linked = $derived(focus ? entries.filter((e) => e.key === focus.key && e !== focus) : [])
  const previous = $derived(linked.find((e) => e.number < (focus?.number ?? 0)))
  const crossings = $derived(
    panel.crossings.filter(
      (pair) => !article || pair.from.href === article.href || pair.to.href === article.href,
    ),
  )
  const title = $derived(range.query ? (fr ? 'Résultats' : 'Results') : sections[section][lang])
  const back = $derived(article ? journalUrl(range, section, { query: range.query }) : undefined)
  const framed = $derived(!!article || (section === 'summary' && !range.query))
  let all = $state(false)
  const go = (tab: Section, e?: Entry, q = '') =>
    $link(journalUrl(range, tab, { item: e, query: q }))
  const url = (e: Entry) => go(section, e, range.query)
  function escape(e: KeyboardEvent) {
    if (e.defaultPrevented || e.key !== 'Escape') return
    if (book.hidden) book.hidden = false
    else book.immersive = false
  }
  onMount(() => book.load(article))
</script>

<svelte:window onkeydown={escape} />
{#snippet mark(e: Entry)}
  {@const active = book.saved.includes(e.href)}
  {@const label = active
    ? fr
      ? 'Retirer des favoris'
      : 'Remove bookmark'
    : fr
      ? 'Ajouter aux favoris'
      : 'Bookmark'}
  <button
    class="pin"
    aria-pressed={active}
    title={label}
    aria-label={label + ' · ' + e.journal.heading}
    onclick={() => book.bookmark(e)}
  >
    <Icon name="bookmark" filled={active} size={19} />
  </button>
{/snippet}
{#snippet metadata(e: Entry)}
  <div class="kicker">
    <strong>{e.journal.topic}</strong><span>·</span>
    {#if e.journal.first < e.number}
      {fr ? 'Chapitres' : 'Chapters'} {e.journal.first} {fr ? 'et' : 'and'} {e.number}
    {:else}{fr ? 'Chapitre' : 'Chapter'} {e.number}{/if}
    {@render mark(e)}
  </div>
{/snippet}
{#snippet row(e: Entry)}
  <div class="line-item">
    <a class="moment" href={url(e)}>
      <span>Ch. {e.number}</span>
      <span
        ><strong>{e.journal.heading}</strong><small
          >{e.thread}{#if e.where}
            · {e.where}{/if}</small
        ></span
      >
      <Icon name="right" size={16} />
    </a>
    {@render mark(e)}
  </div>
{/snippet}
{#snippet intersections()}
  {#each crossings as pair (pair.key)}
    <div class="crossing">
      <small>Ch. {pair.chapter}</small>
      {#each [pair.from, pair.to] as end, i (end.id)}
        {@const e = entries.find((x) => x.href === end.href)}
        {#if i}<span aria-hidden="true">↔</span>{/if}
        <a href={e ? url(e) : $link(end.href)}>{end.title}</a>
      {/each}
    </div>
  {:else}<p>
      {fr ? 'Aucun croisement pour ces chapitres.' : 'No intersections in these chapters.'}
    </p>{/each}
{/snippet}
{#snippet references()}
  {#if !book.folded}
    <References
      {fr}
      chapter={range.chapter}
      {focus}
      {previous}
      previousUrl={previous && url(previous)}
      collapse={() => book.toggle('folded')}
    >
      <a href={go('crossings')}>{sections.crossings[lang]}</a>
      <a href={$link(parallelTimelinePath(range.chapter))}
        >{fr ? 'Chronologie parallèle' : 'Parallel timeline'}</a
      >
      {@render children()}
    </References>
  {/if}
{/snippet}
{#snippet front(e: Entry)}
  {@const more = other.length
    ? other
    : entries.filter((item) => item.issue < e.issue && !columns.includes(item)).slice(0, 2)}
  <div class="spread">
    <article class="story lead">
      <Picture entry={e} {fr} />
      {@render metadata(e)}
      <h2><a href={url(e)}>{e.journal.heading}</a></h2>
      <p>{e.journal.summary}</p>
      <a href={url(e)} class="read">{fr ? 'Lire l’article' : 'Read the story'} <span>→</span></a>
    </article>
    <div class="side">
      {#if more.length}
        <h2 class="rubric">
          {other.length
            ? fr
              ? 'Dans ce numéro'
              : 'In this issue'
            : fr
              ? 'Dans les éditions précédentes'
              : 'Earlier editions'}
        </h2>
        {#each more as item, i (item.id)}
          <article class="dispatch">
            {#if i === 0 && item.image !== e.image}
              <a href={url(item)} tabindex="-1" aria-hidden="true"
                ><img src={item.image} alt="" /></a
              >
            {/if}
            <div>
              {#if !other.length}<small>Ch. {item.number}</small>{/if}
              <h3><a href={url(item)}>{item.journal.heading}</a></h3>
              {#if i !== 0 || !item.photo}<p>{item.journal.summary}</p>{/if}
            </div>
          </article>
        {/each}
      {/if}
      {@render references()}
    </div>
  </div>
  {#if columns.length}
    <section class="follow-up">
      <h2 class="rubric">{fr ? 'Les intrigues à suivre' : 'Stories to follow'}</h2>
      <div class="columns">
        {#each columns as item (item.id)}
          <article class="story" class:brief={!!item.journal.brief}>
            <img src={item.image} alt="" loading="lazy" />
            <div>
              {@render metadata(item)}
              <h2><a href={url(item)}>{item.journal.heading}</a></h2>
              {#if item.journal.brief}<div class="summary">{item.journal.brief}</div>{:else}<p>
                  {item.journal.summary}
                </p>{/if}
            </div>
          </article>
        {/each}
      </div>
    </section>
  {/if}
{/snippet}
{#snippet detail(e: Entry)}
  <div class="story-nav">
    <a href={$link(back ?? '/war')}><Icon name="back" size={16} />{title}</a>
    <button aria-pressed={book.immersive} onclick={() => (book.immersive = !book.immersive)}
      ><Icon name="book" />{book.immersive
        ? fr
          ? 'Quitter la lecture'
          : 'Exit reader'
        : fr
          ? 'Lecture immersive'
          : 'Reader view'}</button
    >
  </div>
  <div class="spread" class:alone={book.immersive}>
    <div>
      <article class="story detail">
        {@render metadata(e)}
        <h1>{e.journal.heading}</h1>
        <Picture entry={e} {fr} />
        {#if previous && previous.number === e.journal.first}<p>{previous.recap}</p>{/if}
        <p>{e.recap}</p>
        <div class="sources">
          <a href={$link(e.href)}
            >{e.chapterOnly
              ? fr
                ? 'Chapitre source'
                : 'Source chapter'
              : fr
                ? 'Événement source'
                : 'Source event'} ↗</a
          >
          {#if !e.chapterOnly}<a href={$link('/chapters/' + e.number + '?chapter=' + range.chapter)}
              >Ch. {e.number} ↗</a
            >{/if}
          {#if e.story}<a href={$link(recapPath(e.story, range.chapter))}>{e.storyTitle} ↗</a>{/if}
        </div>
      </article>
      <Details {book} entry={e} />
    </div>
    {#if !book.immersive}
      <div class="side">
        {@render references()}
        {#if crossings.length}<h2 class="rubric">{sections.crossings[lang]}</h2>
          {@render intersections()}{/if}
        {#if linked.length}
          <h2 class="rubric">{fr ? 'Dans la même intrigue' : 'In this storyline'}</h2>
          {#each linked as item (item.id)}{@render row(item)}{/each}
        {/if}
      </div>
    {/if}
  </div>
{/snippet}

<div
  class="journal"
  class:night={book.night}
  class:scenic={book.hidden}
  class:reading={book.immersive}
  data-ready={book.ready}
  data-hatsu-pass
>
  <div class="bw-landscape" class:earth={book.earth} aria-hidden="true">
    <img
      src={base + (book.earth ? '/earth/globe-preview.webp' : '/voyage/la-traversee-affiche.webp')}
      alt=""
    />
  </div>
  <Toolbar {book} {section} />
  {#if !book.hidden}
    <div class="paper">
      {#if !book.immersive}<Masthead {book} {section} {back} />{/if}
      {#if book.temporary}<p role="status">
          {fr
            ? 'Stockage local indisponible. Les changements sont temporaires.'
            : 'Local storage unavailable. Changes are temporary.'}
        </p>{/if}
      {#if !framed}<h2 class="page-title">{title}</h2>{/if}
      {#if article}
        {@render detail(article)}
      {:else if range.query}
        <div class="story-nav">
          <span>« {range.query} » · {results.length}</span><a href={go('summary')}
            >{fr ? 'Effacer' : 'Clear'} <Icon name="close" /></a
          >
        </div>
        {#each results as item (item.id)}{@render row(item)}
        {:else}<p>
            {fr ? 'Aucun résultat dans cette période.' : 'No results in this period.'}
          </p>{/each}
      {:else if section === 'summary'}
        {#if lead}{@render front(lead)}
        {:else}
          <div class="empty">
            <p>
              {fr
                ? 'Aucune édition disponible dans cette période.'
                : 'No edition available in this period.'}
            </p>
          </div>
        {/if}
      {:else if section === 'mine' || section === 'saved'}
        <Personal {book} {section} {row} {mark} />
      {:else if section === 'board'}
        <Board {book} {row} />
      {:else if section === 'archive'}
        <div class="archives">
          {#each panel.edition.issues.slice().reverse() as issue (issue.number)}
            {@const item = issueLead(entries, issue.number)}
            <a
              href={$link(editionUrl(range, issue.number))}
              aria-current={issue.number === range.chapter ? 'page' : undefined}
            >
              <small>Ch. {issue.number}</small><strong>{issue.title}</strong>
              {#if item}<span>{item.journal.heading}</span>{/if}
            </a>
          {:else}<p>{fr ? 'Aucune édition disponible.' : 'No editions available.'}</p>{/each}
        </div>
      {:else if section === 'threads'}
        {#each strands as group (group.key)}
          {@const groupRows = entries.filter((e) => e.key === group.key)}
          <details class="dossier">
            <summary
              ><img src={group.image} alt="" /><span
                ><strong>{group.thread}</strong><small>{group.journal.heading}</small></span
              ><b>{groupRows.length}</b><Icon name="down" /></summary
            >
            <button
              class="follow"
              aria-pressed={book.follows.includes(group.key)}
              onclick={() => book.follow(group.key)}
              >{book.follows.includes(group.key)
                ? fr
                  ? 'Ne plus suivre'
                  : 'Unfollow'
                : fr
                  ? 'Suivre cette intrigue'
                  : 'Follow storyline'}</button
            >
            {#each groupRows as item (item.id)}{@render row(item)}{/each}
          </details>
        {:else}<p>
            {fr ? 'Aucune intrigue dans cette période.' : 'No storylines in this period.'}
          </p>{/each}
      {:else}
        {#if section === 'crossings'}{@render intersections()}
        {:else}
          <div class="story-nav">
            <button aria-pressed={!all} onclick={() => (all = false)}
              >{fr ? 'Intrigues annotées' : 'Annotated storylines'}</button
            >
            <button aria-pressed={all} onclick={() => (all = true)}
              >{fr ? 'Tous les événements' : 'All events'}</button
            >
          </div>
          {#each entries.filter((e) => all || e.story) as item (item.id)}{@render row(item)}
          {:else}<p>
              {fr ? 'Aucune entrée pour cette sélection.' : 'No entries for this selection.'}
            </p>{/each}
        {/if}
        <a class="read" href={$link(parallelTimelinePath(range.chapter))}
          >{fr ? 'Ouvrir la chronologie parallèle' : 'Open parallel timeline'} →</a
        >
      {/if}
      {#if !book.immersive}
        <footer>
          <span>Black Whale</span><a href={go('archive')}
            >{fr ? 'Toutes les éditions' : 'All issues'} <Icon name="library" size={16} /></a
          >
        </footer>
      {/if}
    </div>
  {/if}
</div>
