<script lang="ts">
  import { page } from '$app/state'
  import { replaceState } from '$app/navigation'
  import { link, locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { passengerPhoto } from '$lib/photos'
  import {
    formats,
    journeyUrl,
    matching,
    readFilters,
    selectedStage,
    type Filters,
    type Journey,
  } from './journeyReader'
  import Story from './Story.svelte'
  import './desk.css'

  let { journeys, selected }: { journeys: Journey[]; selected?: string } = $props()
  let fr = $derived($locale === 'fr')
  let title = $derived(fr ? 'Parcours du Black Whale' : 'Black Whale journeys')
  let labels = $derived(
    fr
      ? { all: 'Tous', view: 'Visites 3D', film: 'Films', game: 'Jeux' }
      : { all: 'All', view: '3D tours', film: 'Films', game: 'Games' },
  )
  let available = $derived(
    formats.filter((kind) => kind === 'all' || journeys.some((j) => j.paths[kind])),
  )
  let filters = $derived(readFilters(page.url.searchParams, available))
  let results = $derived(matching(journeys, filters))
  let target = $derived(journeys.find((j) => j.slug === selected))
  let item = $derived(target ?? results[0])
  let position = $derived(item ? results.indexOf(item) : -1)
  let step = $derived(item ? selectedStage(item, page.url.searchParams.get('step')) : 0)
  let followed = $derived(item?.stages[step]?.people.find((p) => p.id === filters.follow))
  let search = $derived(fr ? 'Personnage, lieu, chapitre…' : 'Character, place, chapter…')
  let input = $state<HTMLInputElement>()
  let list = $state<HTMLOListElement>()

  function change(next: Filters) {
    filters = next
    const url = journeyUrl(target?.href ?? '/journeys', next, target ? step : 0)
    replaceState($link(url), page.state)
  }
  function reset() {
    change({ q: '', format: 'all', view: filters.view })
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
    if (!list || !item || !results.length) return
    const node = list
    const observer = new ResizeObserver(() => indexSelection(node))
    observer.observe(node)
    return () => observer.disconnect()
  })
</script>

<div class="journey-desk" class:reading={!!target} data-hatsu-pass>
  <header class="shelf">
    {#if target}
      <a class="back" href={$link(journeyUrl('/journeys', { ...filters, follow: undefined }))}
        ><ShipIcon name="arrow" /><span>{title}</span></a
      >
    {:else}
      <h1><ShipIcon name="route" />{title}</h1>
    {/if}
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
      <aside aria-label={fr ? 'Choisir un parcours' : 'Choose a journey'}>
        <div class="finder-bar">
          <div class="search-box">
            <ShipIcon name="search" />
            <input
              bind:this={input}
              value={filters.q}
              type="search"
              autocomplete="off"
              placeholder={search}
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
        </div>
        <div class="result-count" role="status">
          <span
            >{results.length}
            {fr ? 'parcours' : results.length === 1 ? 'journey' : 'journeys'}</span
          >
          {#if filters.q || filters.format !== 'all'}<button onclick={reset}
              >{fr ? 'Tout afficher' : 'Show all'}</button
            >{/if}
        </div>
        <ol class="directory" bind:this={list}>
          {#each results as entry (entry.href)}
            {@const portrait = passengerPhoto(entry.character)}
            <li>
              <a
                aria-current={entry === item ? (target ? 'page' : 'true') : undefined}
                href={$link(journeyUrl(entry.href, { ...filters, follow: undefined }))}
              >
                {#if portrait}<img src={portrait} width="46" height="46" alt="" />{:else}<ShipIcon
                    name="character"
                  />{/if}
                <span
                  ><small>Ch. {entry.chapter} · {entry.place}</small><strong>{entry.title}</strong
                  ></span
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
        </ol>
      </aside>
      {#if item}
        <div class="reader">
          <div class="story-tools">
            <div class="source">
              <a href={$link(item.paths.chapter)}>{fr ? 'Chapitre' : 'Chapter'} {item.chapter}</a>
              <span>·</span>
              <a href={$link(followed ? '/characters/' + followed.id : item.paths.person)}
                >{followed?.name ?? item.person}</a
              >
            </div>
            {#if position >= 0 && results.length > 1}
              <nav class="stepper" aria-label={fr ? 'Changer de parcours' : 'Change journey'}>
                {@render adjacent(results[position - 1], true)}
                <span>{position + 1} / {results.length}</span>
                {@render adjacent(results[position + 1], false)}
              </nav>
            {/if}
          </div>
          <Story {item} {step} {filters} {results} detail={!!target} />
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
    <a
      class:previous
      href={$link(journeyUrl(to.href, { ...filters, follow: undefined }))}
      aria-label={label}
      title={to.title}><ShipIcon name="arrow" /></a
    >
  {:else}
    <button class:previous disabled aria-label={label}><ShipIcon name="arrow" /></button>
  {/if}
{/snippet}
