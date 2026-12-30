<script lang="ts">
  import { tick } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import { chapterTime } from '$lib/cinema/youtube'
  import Icon from '$lib/cinema/Icon.svelte'
  import Tool from '../community/Icon.svelte'
  import {
    seasons,
    lineup,
    searchShows,
    numberLabel,
    type Show,
    type Library,
    type Filter,
  } from './programme'

  let {
    shows,
    library,
    save,
    play,
    focus,
    limit,
    channel,
  }: {
    shows: Show[]
    library: Library
    save: (s: Show) => void
    play: (s: Show, order: Show[]) => void
    focus: (index: number) => void
    limit: number | null
    channel: string
  } = $props()
  let dialog: HTMLDialogElement
  let panel = $state(false)
  let mode = $state<Filter>('all'),
    text = $state('')
  const fr = $derived($locale === 'fr')
  const rows = $derived(searchShows(lineup(shows, mode, library), text))
  const available = $derived([...new Set(shows.map((s) => s.season))])
  let results: HTMLDivElement
  export function isOpen() {
    return panel
  }
  export function show(filter: Filter) {
    panel = true
    text = ''
    mode = filter
    dialog.showModal()
    void tick().then(() => (results.scrollTop = 0))
  }
  function filter(value: Filter) {
    mode = value
    results.scrollTop = 0
  }
  function select(show: Show, start: boolean) {
    dialog.close()
    if (start) play(show, rows)
    else focus(show.index)
  }
  function range(show: Show) {
    if (!show.range) return ''
    return 'Ch. ' + [...new Set(show.range)].join('–')
  }
</script>

<dialog
  class="list-panel"
  bind:this={dialog}
  onclose={() => (panel = false)}
  aria-label={fr ? 'Programme des Shorts' : 'Shorts programme'}
>
  <div class="list-layout">
    <header>
      <h2>{mode === 'saved' ? (fr ? 'Ma liste' : 'My list') : fr ? 'Programme' : 'Browse'}</h2>
      <button
        class="circle"
        aria-label={fr ? 'Fermer le programme' : 'Close programme'}
        onclick={() => dialog.close()}><Icon name="close" /></button
      >
    </header>
    <label class="find">
      <Icon name="search" size={18} />
      <input
        type="search"
        bind:value={text}
        placeholder={fr ? 'Titre, personnage, arc ou chapitre' : 'Title, character, arc or chapter'}
        aria-label={fr ? 'Rechercher un Short' : 'Search Shorts'}
      />
    </label>
    <nav aria-label={fr ? 'Collections' : 'Collections'}>
      <button aria-pressed={mode === 'all'} onclick={() => filter('all')}
        >{fr ? 'Tous' : 'All'}</button
      >
      <button aria-pressed={mode === 'suggested'} onclick={() => filter('suggested')}
        >{fr ? 'Pour toi' : 'For you'}</button
      >
      <button aria-pressed={mode === 'saved'} onclick={() => filter('saved')}
        >{fr ? 'Ma liste' : 'My list'}</button
      >
      {#each available as season (season)}
        <button aria-pressed={mode === season} onclick={() => filter(season)}
          >{seasons[season][$locale]}</button
        >
      {/each}
    </nav>
    <div class="results" bind:this={results}>
      {#if mode === 'suggested'}
        <p>
          {fr
            ? 'Les personnages et les arcs que tu regardes ou enregistres sur cet appareil passent en premier.'
            : 'Characters and arcs you watch or save on this device come first.'}
        </p>
      {/if}
      {#each rows as show (show.id)}
        {@const marked = library.saved.includes(show.id)}
        <article class="ticket">
          <button
            class="image"
            onclick={() => select(show, true)}
            aria-label={(fr ? 'Regarder ' : 'Watch ') + show.title}
          >
            <img src={show.poster} alt="" loading="lazy" /><Icon name="play" fill />
          </button>
          <div>
            <small
              >{show.category} · {chapterTime(show.seconds)}
              {range(show) ? ' · ' + range(show) : ''}</small
            >
            <button class="title" onclick={() => select(show, true)}>{show.title}</button>
            <div class="ticket-links">
              <button onclick={() => select(show, false)}
                ><Tool name="compass" size={14} />{fr ? 'Écran' : 'Screen'}
                {numberLabel(show.index)}</button
              >
              {#if show.link}<a href={$link(show.link)}>{fr ? 'Fiche' : 'Details'}</a>{/if}
              <a href={show.url} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
            </div>
          </div>
          <button
            class="circle"
            aria-pressed={marked}
            aria-label={(marked ? (fr ? 'Retirer ' : 'Remove ') : fr ? 'Ajouter ' : 'Save ') +
              show.title}
            onclick={() => save(show)}><Tool name="save" fill={marked} /></button
          >
        </article>
      {:else}
        <p role="status">
          {mode === 'saved' && !text
            ? fr
              ? 'Ta liste est vide. Enregistre un Short avec le marque-page.'
              : 'Your list is empty. Bookmark a Short to save it here.'
            : fr
              ? 'Aucun Short pour cette recherche.'
              : 'No Shorts match this search.'}
        </p>
        <button
          class="show-all"
          onclick={() => {
            text = ''
            filter('all')
          }}>{fr ? 'Tout afficher' : 'Show all'}</button
        >
      {/each}
    </div>
    <footer>
      <span>{rows.length} Short{rows.length === 1 ? '' : 's'}</span>
      {#if limit !== null}<span
          >{fr ? 'Lecture limitée au chapitre ' : 'Reading through chapter '}{limit}</span
        >
      {:else}<a href={channel} target="_blank" rel="noopener noreferrer"
          >{fr ? 'Toute la chaîne' : 'Visit channel'} ↗</a
        >{/if}
    </footer>
  </div>
</dialog>
