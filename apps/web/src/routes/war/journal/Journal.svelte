<script lang="ts">
  import { base } from '$app/paths'
  import { page } from '$app/state'
  import { afterNavigate } from '$app/navigation'
  import { onMount, tick, type Snippet } from 'svelte'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { link, locale } from '$lib/i18n'
  import { parallelTimelinePath, recapPath } from '$lib/reading/storylines'
  import { journalEntries, matches, type Panel, type Entry } from './entries'
  import type { PageData } from '../$types'
  import Masthead from './Masthead.svelte'
  import Icon from '../../theories/workspace/Icon.svelte'
  import References from './References.svelte'
  import '../../theories/workspace/workspace.css'
  import './journal.css'

  type Section = 'summary' | 'timeline' | 'saved' | 'crossings'
  let {
    panel,
    range,
    fr,
    children,
  }: {
    panel: Panel
    range: Pick<PageData, 'since' | 'chapter' | 'max' | 'query'>
    fr: boolean
    children: Snippet
  } = $props()

  const entries = $derived(journalEntries(panel, $locale))
  const section = $derived.by((): Section => {
    const value = page.url.searchParams.get('section')
    return value === 'timeline' || value === 'saved' || value === 'crossings' ? value : 'summary'
  })
  const article = $derived(
    entries.find((entry) => entry.href === '/events/' + page.url.searchParams.get('entry')),
  )
  const related = $derived(
    entries.filter((entry) => entry.story === article?.story && entry.href !== article.href),
  )
  const crossings = $derived(
    panel.crossings.filter(
      (pair) => !article || pair.from.href === article.href || pair.to.href === article.href,
    ),
  )
  const titles = $derived({
    summary: fr ? 'Journal de bord' : 'Ship’s log',
    timeline: fr ? 'Chronologie' : 'Timeline',
    saved: fr ? 'Favoris' : 'Bookmarks',
    crossings: fr ? 'Croisements' : 'Intersections',
  })
  const searchLabel = $derived(fr ? 'Rechercher dans le journal' : 'Search the log')
  const resultsLabel = $derived(fr ? 'Résultats' : 'Results')
  const title = $derived(range.query ? resultsLabel : titles[section])
  let saved = $state<string[]>([])
  let earth = $state(false)
  let night = $state(false)
  let folded = $state(false)
  let hidden = $state(false)
  let temporary = $state(false)
  const sceneLabel = $derived(earth ? 'La Traversée' : 'Hunter Earth')
  const themeLabel = $derived(
    night ? (fr ? 'Mode jour' : 'Light mode') : fr ? 'Mode nuit' : 'Dark mode',
  )
  const eyeLabel = $derived(
    hidden
      ? fr
        ? 'Afficher les panneaux'
        : 'Show panels'
      : fr
        ? 'Masquer les panneaux'
        : 'Hide panels',
  )

  const key = 'black-whale.journal.v1'
  let ready = $state(false)
  onMount(() => {
    ready = true
    try {
      const prefs = JSON.parse(localStorage.getItem(key) ?? '{}')
      if (Array.isArray(prefs.saved))
        saved = prefs.saved.filter((id: unknown) => typeof id === 'string')
      earth = prefs.earth === true
      night = prefs.night === true
      folded = prefs.folded === true
    } catch {
      temporary = true
    }
  })
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify({ saved, earth, night, folded }))
      temporary = false
    } catch {
      temporary = true
    }
  }
  function bookmark(href: string) {
    saved = saved.includes(href) ? saved.filter((link) => link !== href) : [...saved, href]
    persist()
  }
  function url(view: Section, item?: Entry, query = '') {
    const params = new SvelteURLSearchParams({
      since: String(range.since),
      chapter: String(range.chapter),
    })
    if (view !== 'summary') params.set('section', view)
    if (item) params.set('entry', item.href.slice('/events/'.length))
    if (query) params.set('q', query)
    return $link('/war?' + params)
  }
  const stories = $derived.by(() => {
    if (range.query) return matches(entries, range.query)
    if (section === 'saved') return entries.filter((entry) => saved.includes(entry.href))
    if (section === 'timeline') return entries
    return entries.filter(
      (item, index) => entries.findIndex((entry) => entry.story === item.story) === index,
    )
  })
  const focus = $derived(article ?? (section === 'crossings' ? undefined : stories[0]))
  const previous = $derived(
    focus && entries.find((item) => item.story === focus.story && item.number < focus.number),
  )
  let term = $derived(range.query)
  let search = $state<HTMLInputElement>()
  let opener = $state<HTMLButtonElement>()
  let searching = $state(false)
  let showing = $state(false)
  const suggestions = $derived(showing && term.trim() ? matches(entries, term).slice(0, 5) : [])
  async function mobileSearch(open: boolean) {
    searching = open
    if (!open) showing = false
    await tick()
    if (open) search?.focus()
    else opener?.focus()
  }
  function escape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    if (searching) void mobileSearch(false)
    else if (showing) search?.blur()
    else hidden = false
    showing = false
  }
  function outside(event: Event) {
    if (event.target instanceof Element && !event.target.closest('[data-journal-popup]'))
      showing = false
  }
  afterNavigate(() => {
    searching = false
    showing = false
    hidden = false
  })
</script>

<svelte:window onkeydown={escape} onpointerdown={outside} onfocusin={outside} />

{#snippet mark(entry: Entry)}
  {@const active = saved.includes(entry.href)}
  {@const label = active
    ? fr
      ? 'Retirer des favoris'
      : 'Remove bookmark'
    : fr
      ? 'Ajouter aux favoris'
      : 'Bookmark'}
  <button
    class="pin bw-small"
    aria-pressed={active}
    title={label}
    aria-label={label + ' · ' + entry.journal.heading}
    onclick={() => bookmark(entry.href)}
  >
    <Icon name="bookmark" filled={active} size={16} />
  </button>
{/snippet}

{#snippet metadata(entry: Entry, group = false, pair = false)}
  <div class="kicker">
    <strong>{group ? (fr ? 'Ponts inférieurs' : 'Lower tiers') : entry.journal.topic}</strong>
    <span aria-hidden="true">·</span>
    {#if pair && entry.journal.first < entry.number}
      {fr ? 'Chapitres' : 'Chapters'} {entry.journal.first} {fr ? 'et' : 'and'} {entry.number}
    {:else}
      {fr ? 'Chapitre' : 'Chapter'} {entry.number}
    {/if}
  </div>
{/snippet}

{#snippet moment(item: Entry)}
  <a class="moment" href={url(section, item, range.query)}>
    <span>Ch. {item.number}</span>
    <span><strong>{item.journal.heading}</strong><small>{item.thread}</small></span>
    <Icon name="right" size={16} />
  </a>
{/snippet}

{#snippet intersections()}
  {#each crossings as pair (pair.key)}
    <div class="crossing">
      <small>Ch. {pair.chapter}</small>
      <a href={$link(pair.from.href)}>{pair.from.title}</a>
      <span aria-hidden="true"> ↔ </span>
      <a href={$link(pair.to.href)}>{pair.to.title}</a>
    </div>
  {:else}
    <p>{fr ? 'Aucun croisement pour ces chapitres.' : 'No intersections in these chapters.'}</p>
  {/each}
{/snippet}

{#snippet eye(compact = false)}
  <button
    class="bw-eye"
    class:bw-pill={!compact || hidden}
    aria-label={eyeLabel}
    title={eyeLabel}
    onclick={() => {
      hidden = !hidden
      showing = false
    }}><Icon name={hidden ? 'show' : 'hide'} size={20} /></button
  >
{/snippet}

<div
  class="bw-workspace journal"
  class:night
  class:earth
  class:scenic={hidden}
  data-ready={ready}
  data-hatsu-pass
>
  <div class="bw-landscape" aria-hidden="true">
    <img
      src={base + (earth ? '/earth/globe-preview.webp' : '/voyage/la-traversee-affiche.webp')}
      alt=""
    />
  </div>
  <div class="bw-width">
    <div class="bw-tools" class:searching>
      <div class="bw-pill mobile-actions">
        <button
          class="search-open"
          bind:this={opener}
          aria-label={searchLabel}
          onclick={() => mobileSearch(true)}><Icon name="search" /></button
        >
        {@render eye(true)}
      </div>
      <form
        class="bw-pill bw-search"
        method="GET"
        action={$link('/war')}
        role="search"
        data-journal-popup
      >
        <button
          type="button"
          class="search-close"
          aria-label={fr ? 'Fermer' : 'Close'}
          onclick={() => mobileSearch(false)}><Icon name="back" /></button
        >
        <input type="hidden" name="since" value={range.since} />
        <input type="hidden" name="chapter" value={range.chapter} />
        <input
          type="search"
          name="q"
          bind:this={search}
          bind:value={term}
          maxlength="120"
          autocomplete="off"
          placeholder={searchLabel}
          aria-label={searchLabel}
          onfocus={() => (showing = true)}
          oninput={() => (showing = true)}
        />
        <button aria-label={fr ? 'Rechercher' : 'Search'}><Icon name="search" size={20} /></button>
        {#if showing && term.trim()}
          <div class="bw-suggestions">
            {#each suggestions as item (item.href)}
              <a href={url('summary', item, term.trim())}
                ><span>{item.journal.heading}<small>Ch. {item.number} · {item.thread}</small></span
                ></a
              >
            {:else}
              <div class="bw-empty-search">
                {fr ? 'Aucun résultat dans cette période.' : 'No results in this period.'}
              </div>
            {/each}
          </div>
        {/if}
      </form>
      <nav class="bw-pill bw-tabs" aria-label={fr ? 'Présentation des événements' : 'Event views'}>
        <a
          href={url('summary')}
          aria-current={section === 'summary' && !range.query ? 'page' : undefined}
          ><Icon name="newspaper" />{fr ? 'Résumé' : 'Summary'}</a
        >
        <a href={url('timeline')} aria-current={section === 'timeline' ? 'page' : undefined}
          ><Icon name="history" />{titles.timeline}</a
        >
      </nav>
      <div class="bw-pill bw-options">
        <button
          title={sceneLabel}
          aria-label={sceneLabel}
          onclick={() => {
            earth = !earth
            persist()
          }}><Icon name={earth ? 'ship' : 'globe'} /></button
        >
        <button
          title={themeLabel}
          aria-label={themeLabel}
          onclick={() => {
            night = !night
            persist()
          }}><Icon name={night ? 'sun' : 'moon'} /></button
        >
      </div>
    </div>
    {#if !hidden}
      <div class="sheets">
        <section class="bw-panel paper" aria-label={fr ? 'Guerre de succession' : 'Succession War'}>
          <Masthead
            {fr}
            {range}
            {title}
            {section}
            {folded}
            back={article ? url(section, undefined, range.query) : undefined}
            bookmarks={url(section === 'saved' ? 'summary' : 'saved')}
            reveal={() => {
              folded = false
              persist()
            }}
          />
          {#if temporary}<p class="notice">
              {fr
                ? 'Le stockage local est indisponible. Les favoris restent temporaires.'
                : 'Local storage unavailable. Bookmarks are temporary.'}
            </p>{/if}
          {#if article}
            <article class="story lead detail">
              {@render metadata(article, false, true)}
              {@render mark(article)}
              <h1>{article.journal.heading}</h1>
              {#if previous && previous.number === article.journal.first}
                <p>{previous.recap}</p>
              {/if}
              <p>{article.recap}</p>
              <div class="sources">
                <a href={$link(article.href)}>{fr ? 'Événement source' : 'Source event'} ↗</a>
                <a href={$link(recapPath(article.story, range.chapter))}>{article.storyTitle} ↗</a>
              </div>
            </article>
            {#if crossings.length}<h2 class="subhead">{titles.crossings}</h2>
              {@render intersections()}{/if}
            {#if related.length}
              <h2 class="subhead">{fr ? 'Dans la même intrigue' : 'In this storyline'}</h2>
              {#each related as item (item.href)}{@render moment(item)}{/each}
            {/if}
          {:else if section === 'crossings'}
            {@render intersections()}
          {:else if !stories.length}
            <div class="bw-blank">
              {#if range.query}
                <p>
                  {fr
                    ? 'Aucun résultat pour cette recherche dans les chapitres sélectionnés.'
                    : 'No matches in the selected chapters.'}
                </p>
              {:else if section === 'saved'}
                <p>{fr ? 'Aucun favori pour ces chapitres.' : 'No bookmarks in these chapters.'}</p>
              {:else}
                <p>
                  {fr
                    ? 'Aucun événement pour cette sélection de chapitres.'
                    : 'No events in these chapters.'}
                </p>
              {/if}
              {#if section === 'saved' || range.query}
                <a class="bw-soft" href={url('summary')}
                  >{fr ? 'Parcourir le journal' : 'Browse the log'}</a
                >
              {:else if range.max !== range.chapter || range.since > 340}
                <a class="bw-soft" href={$link('/war')}
                  >{fr ? 'Voir tous les chapitres disponibles' : 'Show all available chapters'}</a
                >
              {/if}
            </div>
          {:else if section === 'timeline' || range.query}
            {#each stories as item (item.href)}{@render moment(item)}{/each}
          {:else}
            {#each stories as item, index (item.href)}
              {@const lead = index === 0 && section === 'summary'}
              {@const brief =
                !!item.journal.brief &&
                index > 1 &&
                stories[index - 1].number === item.number &&
                stories[index - 1].story === 'morena-borksen'}
              {@const group =
                index > 0 &&
                item.story === 'morena-borksen' &&
                stories[index + 1]?.number === item.number &&
                !!stories[index + 1]?.journal.brief}
              <article class="story" class:lead class:brief>
                {#if !brief}{@render metadata(item, group, lead)}{/if}
                <h2>
                  <a href={url(section, item)} aria-label={item.journal.heading}>
                    {#if brief}<strong>{item.journal.topic}</strong> — {item.journal
                        .brief}{:else}{item.journal.heading}{/if}
                  </a>
                </h2>
                {#if !brief}<p>{item.journal.summary}</p>{/if}
                {@render mark(item)}
              </article>
            {/each}
          {/if}
          {#if section === 'timeline' || section === 'crossings'}
            <div class="sources">
              <a href={$link(parallelTimelinePath(range.chapter))}
                >{fr ? 'Ouvrir la chronologie parallèle' : 'Open parallel timeline'} →</a
              >
            </div>
          {/if}
        </section>

        {#if !folded}
          <References
            {fr}
            chapter={range.chapter}
            {focus}
            {previous}
            previousUrl={previous && url(section, previous, range.query)}
            collapse={() => {
              folded = true
              persist()
            }}
          >
            <a href={url('crossings')}>{titles.crossings}</a>
            <a href={$link(parallelTimelinePath(range.chapter))}
              >{fr ? 'Chronologie parallèle' : 'Parallel timeline'}</a
            >
            {@render children()}
          </References>
        {/if}
      </div>
    {/if}
    <div class="bw-actions">
      {@render eye()}
    </div>
  </div>
</div>
