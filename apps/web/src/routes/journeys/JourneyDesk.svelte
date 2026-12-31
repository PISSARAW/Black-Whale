<script lang="ts">
  import { page } from '$app/state'
  import { replaceState } from '$app/navigation'
  import { link, locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { passengerPhoto } from '$lib/photos'
  import {
    scenePhoto,
    formats,
    journeyUrl,
    matching,
    readFilters,
    selectedStage,
    type Filters,
    type Journey,
  } from './journeyReader'
  import { lastRead, remember } from './bookmark'
  import Story from './Story.svelte'
  import { roster, entryFor } from './track'
  import { foldSearch } from '@black-whale/archive/search/text'
  import './catalogue.css'
  import './desk.css'

  let { journeys, selected }: { journeys: Journey[]; selected?: string } = $props()
  let fr = $derived($locale === 'fr')
  let title = $derived(fr ? 'Parcours du Black Whale' : 'Black Whale journeys')
  let labels = $derived(
    fr
      ? { all: 'Tous', view: 'Vues manga', film: 'Films', game: 'Jeux' }
      : { all: 'All', view: 'Manga views', film: 'Films', game: 'Games' },
  )
  let available = $derived(
    formats.filter((kind) => kind === 'all' || journeys.some((j) => j.paths[kind])),
  )
  let saved = $state.raw<ReturnType<typeof lastRead>>()
  let resume = $derived(!selected && !page.url.search ? saved : undefined)
  let filters = $derived(resume?.filters ?? readFilters(page.url.searchParams, available))
  let playing = $state(false)
  let folded = $state(false)
  let keepOpen = $state(false)
  let collapsed = $derived(folded || (playing && !keepOpen))
  function fold() {
    folded = !collapsed
    keepOpen = playing && !folded
  }
  $effect(() => {
    if (!playing) keepOpen = false
  })
  let results = $derived(matching(journeys, filters))
  let target = $derived(journeys.find((j) => j.slug === selected))
  let item = $derived(target ?? resume?.item ?? results[0])
  let people = $state(false)
  let directory = $derived(
    roster(journeys).filter((p) => foldSearch(p.name).includes(foldSearch(filters.q))),
  )
  let step = $derived(
    resume?.step ?? (item ? selectedStage(item, page.url.searchParams.get('step')) : 0),
  )
  let chapter = $derived(item?.stages[step]?.chapter)
  $effect(() => {
    if (target) remember(target, step, filters)
    else saved = lastRead(journeys)
  })
  let followed = $derived(item?.stages[step]?.people.find((p) => p.id === filters.follow))
  let chapters = $derived(
    followed
      ? journeys.filter((j) => j.stages.some((s) => s.people.some((p) => p.id === followed?.id)))
      : results,
  )
  let position = $derived(item ? chapters.indexOf(item) : -1)
  let search = $derived(fr ? 'Personnage, lieu, chapitre…' : 'Character, place, chapter…')
  let input = $state<HTMLInputElement>()
  let list = $state<HTMLOListElement>()

  function change(next: Filters) {
    if (!target) {
      saved = undefined
      next = { ...next, view: undefined, follow: undefined }
    }
    filters = next
    const url = journeyUrl(target?.href ?? '/journeys', next, target ? step : 0)
    replaceState($link(url), page.state)
  }
  function reset() {
    change({ ...filters, q: '', format: 'all' })
    input?.focus()
  }
  function indexSelection(node: HTMLElement) {
    const active = node.querySelector('a[aria-current]')
    if (!active) return
    const bounds = node.getBoundingClientRect()
    const row = active.getBoundingClientRect()
    if (row.top < bounds.top || row.bottom > bounds.bottom)
      node.scrollTop += row.top - bounds.top - (bounds.height - row.height) / 2
  }
  $effect(() => {
    if (!list || !item || !results.length || people || collapsed) return
    void position
    const node = list
    const observer = new ResizeObserver(() => indexSelection(node))
    observer.observe(node)
    return () => observer.disconnect()
  })
</script>

<div class="journey-desk" class:reading={!!target} class:collapsed class:playing data-hatsu-pass>
  <header class="shelf">
    <div class="catalogue-title">
      {#if journeys.length}
        <button
          class="fold"
          aria-expanded={!collapsed}
          aria-controls="journey-catalogue"
          aria-label={collapsed
            ? fr
              ? 'Afficher le catalogue'
              : 'Show directory'
            : fr
              ? 'Masquer le catalogue'
              : 'Hide directory'}
          onclick={fold}
        >
          <svg
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            viewBox="0 0 24 24"
            aria-hidden="true"
            ><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 5v14" /><path
              d={collapsed ? 'm13 9 3 3-3 3' : 'm17 9-3 3 3 3'}
            /></svg
          >
        </button>
      {/if}
      {#if target}
        <a class="back" href={$link(journeyUrl('/journeys', { ...filters, follow: undefined }))}
          ><ShipIcon name="arrow" /><span>{title}</span></a
        >
      {:else}
        <h1><ShipIcon name="route" />{title}</h1>
      {/if}
    </div>
    <nav aria-label={fr ? 'Guides de lecture' : 'Reading guides'}>
      <a href={$link('/chapters')} aria-label={fr ? 'Guide des chapitres' : 'Chapter guide'}
        ><ShipIcon name="guide" /><span>{fr ? 'Guide des chapitres' : 'Chapter guide'}</span></a
      >
      <a href={$link('/questions')} aria-label={fr ? 'Questions par thème' : 'Questions by topic'}
        ><ShipIcon name="layers" /><span>{fr ? 'Questions par thème' : 'Questions by topic'}</span
        ></a
      >
    </nav>
  </header>
  {#if journeys.length}
    <div class="columns">
      <aside id="journey-catalogue" aria-label={fr ? 'Choisir un parcours' : 'Choose a journey'}>
        <div class="finder-bar">
          <div class="search-box">
            <ShipIcon name="search" />
            <input
              bind:this={input}
              value={filters.q}
              type="search"
              autocomplete="off"
              placeholder={people ? (fr ? 'Nom du personnage…' : 'Character name…') : search}
              aria-label={fr ? 'Rechercher un parcours' : 'Search journeys'}
              oninput={(e) => change({ ...filters, q: e.currentTarget.value })}
              onkeydown={(e) => {
                if (e.key === 'Escape') change({ ...filters, q: '' })
              }}
            />
            {#if filters.q}<button
                aria-label={fr ? 'Effacer la recherche' : 'Clear search'}
                onclick={() => {
                  change({ ...filters, q: '' })
                  input?.focus()
                }}><ShipIcon name="close" /></button
              >{/if}
          </div>
          {#if !people}
            <div
              class="formats"
              role="group"
              aria-label={fr ? 'Formats disponibles' : 'Available formats'}
            >
              {#each available as kind (kind)}
                <button
                  aria-pressed={kind === filters.format}
                  onclick={() => change({ ...filters, format: kind })}>{labels[kind]}</button
                >
              {/each}
            </div>
          {/if}
        </div>
        <div class="result-count" role="status">
          <button
            class="people-switch"
            aria-pressed={people}
            onclick={() => {
              people = !people
            }}
          >
            <ShipIcon name={people ? 'route' : 'character'} />{people
              ? fr
                ? 'Parcours'
                : 'Journeys'
              : fr
                ? 'Personnages'
                : 'Characters'}
          </button>
          {#if filters.q || filters.format !== 'all'}<button onclick={reset}
              >{fr ? 'Tout afficher' : 'Show all'}</button
            >{:else}<span
              >{people
                ? directory.length + (fr ? ' personnages' : ' characters')
                : results.length + (fr ? ' parcours' : ' journeys')}</span
            >{/if}
        </div>
        {#if !target && item && !people && !filters.q && filters.format === 'all'}
          <a
            class="preview-entry"
            class:resume={!!resume}
            href={$link(resume?.href ?? journeyUrl(item.href, filters))}
          >
            <img src={scenePhoto(item.stages[step], followed?.id)} alt="" />
            <span
              ><small
                >{resume
                  ? (fr ? 'Reprendre' : 'Resume') + ' · Ch. ' + chapter
                  : fr
                    ? 'Commencer la traversée'
                    : 'Start the voyage'}</small
              ><strong>{item.stages[step].title}</strong></span
            >
            <ShipIcon name="arrow" />
          </a>
        {/if}
        <ol class="directory" bind:this={list}>
          {#if people}
            {#each directory as person (person.id)}
              {@const src = passengerPhoto(person.id)}
              <li>
                <a
                  href={$link(
                    journeyUrl(
                      person.stops[0].item.href,
                      { ...filters, follow: person.id },
                      person.stops[0].step,
                    ),
                  )}
                  aria-current={followed?.id === person.id ? 'page' : undefined}
                >
                  {#if src}<img alt="" {src} width="46" height="46" />{:else}<ShipIcon
                      name="character"
                    />{/if}
                  <span
                    ><strong>{person.name}</strong><small
                      >{person.stops.length}
                      {fr
                        ? person.stops.length === 1
                          ? 'scène'
                          : 'scènes'
                        : person.stops.length === 1
                          ? 'scene'
                          : 'scenes'} · Ch. {person.stops[0].stage.chapter}</small
                    ></span
                  >
                  <ShipIcon name="arrow" />
                </a>
              </li>
            {:else}<li class="no-results">
                {fr ? 'Aucun personnage trouvé.' : 'No characters found.'}
              </li>{/each}
          {:else}
            {#each results as entry (entry.href)}
              {@const portrait = passengerPhoto(entry.character)}
              {@const lastChapter = entry.stages.at(-1)?.chapter}
              <li>
                <a
                  aria-current={entry === item ? (target ? 'page' : 'true') : undefined}
                  href={$link(entryFor(entry, filters))}
                >
                  {#if portrait}<img src={portrait} width="46" height="46" alt="" />{:else}<ShipIcon
                      name="character"
                    />{/if}
                  <span
                    ><small
                      >Ch. {entry.chapter}{lastChapter && lastChapter !== entry.chapter
                        ? '–' + lastChapter
                        : ''} · {entry.place}</small
                    ><strong>{entry.title}</strong></span
                  >
                  <ShipIcon name="arrow" />
                </a>
              </li>
            {:else}
              <li class="no-results">
                <strong>{fr ? 'Aucun parcours trouvé' : 'No journeys found'}</strong>
                <p>
                  {fr
                    ? 'Essayez un autre nom ou un numéro de chapitre.'
                    : 'Try another name or a chapter number.'}
                </p>
              </li>
            {/each}
          {/if}
        </ol>
      </aside>
      {#if item}
        <div class="reader">
          <div class="story-tools">
            <div class="source">
              <a href={$link('/chapters/' + chapter)}>{fr ? 'Chapitre' : 'Chapter'} {chapter}</a>
              <span>·</span>
              <a href={$link(followed ? '/characters/' + followed.id : item.paths.person)}
                >{followed?.name ?? item.person}</a
              >
            </div>
          </div>
          <Story bind:playing {item} {step} {filters} {journeys} detail={!!target}>
            {#snippet related()}
              {#if position >= 0 && chapters.length > 1}
                <nav
                  class="other-journeys"
                  aria-label={fr ? 'Changer de parcours' : 'Change journey'}
                >
                  {@render adjacent(chapters[position - 1], true)}
                  {@render adjacent(chapters[position + 1], false)}
                </nav>
              {/if}
            {/snippet}
          </Story>
        </div>
      {:else}
        <div class="blank">
          <ShipIcon name="search" />
          <p>
            {fr
              ? 'Aucun parcours ne correspond à cette recherche.'
              : 'No journeys match this search.'}
          </p>
          <button onclick={reset}
            >{fr ? 'Retrouver tous les parcours' : 'Browse all journeys'}</button
          >
        </div>
      {/if}
    </div>
  {:else}
    <section class="blank">
      <ShipIcon name="guide" />
      <h2>
        {fr
          ? 'Le premier parcours commence au chapitre 359.'
          : 'The first journey starts at chapter 359.'}
      </h2>
      <p>
        {fr
          ? 'Vous pouvez modifier votre limite de lecture dans le menu Anti-spoilers.'
          : 'You can change your chapter limit in the spoiler filter.'}
      </p>
      <a href={$link('/chapters')}
        >{fr ? 'Consulter les chapitres disponibles' : 'Browse available chapters'} →</a
      >
    </section>
  {/if}
</div>

{#snippet adjacent(to: Journey | undefined, previous: boolean)}
  {@const label = previous
    ? fr
      ? 'Parcours précédent'
      : 'Previous journey'
    : fr
      ? 'Parcours suivant'
      : 'Next journey'}
  {#if to}
    {@const destination =
      to.stages.find((s) => s.people.some((p) => p.id === followed?.id)) ?? to.stages[0]}
    <a class:previous href={$link(entryFor(to, filters))}>
      <ShipIcon name="arrow" />
      <span><small>{label} · Ch. {destination.chapter}</small>{to.title}</span>
    </a>
  {/if}
{/snippet}

<style>
  .other-journeys {
    display: flex;
    gap: 1.5rem;
    padding-block: 0.95rem;
    border-bottom: 1px solid var(--line-default);
  }
  .other-journeys a {
    flex: 0 1 50%;
    display: flex;
    align-items: center;
    gap: 0.65rem;
    font: 500 0.91rem/1.45 var(--font-sans);
  }
  .other-journeys small {
    display: block;
    margin-bottom: 0.15rem;
    color: var(--text-secondary);
    font-size: 0.8rem;
  }
  .other-journeys a:not(.previous) {
    flex-direction: row-reverse;
    text-align: right;
    margin-left: auto;
  }
  .other-journeys :global(svg) {
    color: var(--accent-gold-bright);
    width: 17px;
  }
  @media (max-width: 620px) {
    .other-journeys {
      flex-direction: column;
      gap: 0.9rem;
    }
  }
</style>
