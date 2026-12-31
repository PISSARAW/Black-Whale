<script lang="ts">
  import { roomPhoto } from '$lib/photos'
  import { t, link } from '$lib/i18n'
  import { foldSearch } from '@black-whale/archive/search/text'
  import {
    results,
    proofs,
    empty,
    type Library,
    type Entry,
    type Chapters,
    type Marks,
    type Filter,
  } from './indexer'
  import Icon from './Icon.svelte'
  let {
    lib,
    fr,
    entry,
    chapters,
    marks,
    select,
    close,
    chapter,
    filter = $bindable(),
    tab = $bindable(),
  }: {
    lib: Library
    fr: boolean
    entry: Entry
    chapters: Chapters
    marks: Marks
    select: (id: string) => void
    close: () => void
    chapter: (n: number) => void
    filter: Filter
    tab: 'library' | 'chapters' | 'saved'
  } = $props()
  let filters = $state(false)
  let limit = $state(40)
  const tabs = $derived([
    { id: 'library', name: fr ? 'Lieux' : 'Places' },
    { id: 'chapters', name: fr ? 'Chapitres' : 'Chapters' },
    { id: 'saved', name: fr ? 'Signets' : 'Bookmarks' },
  ] as const)
  const filtered = $derived(results(lib, filter, tab === 'saved' ? marks : undefined))
  const chaptersFound = $derived(
    lib.chapters.filter((n) =>
      foldSearch(n + ' ' + (chapters[n]?.name ?? '')).includes(
        foldSearch(filter.query).replace(/^(chapitre|chapter|ch|chap) ?/, ''),
      ),
    ),
  )
  const count = $derived(tab === 'chapters' ? chaptersFound.length : filtered.length)
  const changed = $derived(!!filter.deck || !!filter.proof || filter.kind !== 'all')
  const question = $derived(filter.query.includes('?') && tab === 'library' && filtered.length > 0)
  const searchLabel = $derived(
    tab === 'chapters'
      ? fr
        ? 'Titre ou numéro…'
        : 'Title or number…'
      : fr
        ? 'Lieu, objet ou question…'
        : 'Place, object or question…',
  )
  function reset() {
    filter = { ...empty, kind: 'all' }
    limit = 40
  }
  function run() {
    if (!count) return
    if (tab === 'chapters') chapter(chaptersFound[0])
    else select(filtered[0].id)
  }
  function summary(row: Entry) {
    const ref = row.refs[0]
    const detail = row.item ? lib.name(row.room) : lib.name(row.deck)
    return detail + (ref ? ' · Ch. ' + ref : '')
  }
</script>

<aside class="shelf" aria-label={fr ? 'Bibliothèque' : 'Library'}>
  <div class="top">
    <header>
      <Icon name="book" size={24} />
      <h1>Sources</h1>
      <button class="dismiss" aria-label={fr ? 'Fermer' : 'Close'} onclick={close}
        ><Icon name="close" /></button
      >
    </header>
    <form
      onsubmit={(e) => {
        e.preventDefault()
        run()
      }}
    >
      <label
        ><Icon name="search" size={17} /><input
          aria-label={searchLabel}
          placeholder={searchLabel}
          type="search"
          bind:value={filter.query}
          oninput={() => (limit = 40)}
        /></label
      >
      {#if tab !== 'chapters'}<button
          class:chosen={changed || filters}
          aria-label={fr ? 'Filtres' : 'Filters'}
          aria-expanded={filters}
          type="button"
          onclick={() => (filters = !filters)}><Icon name="filter" /></button
        >{/if}
    </form>
    <nav>
      {#each tabs as item (item.id)}
        <button
          aria-pressed={tab === item.id}
          onclick={() => {
            tab = item.id
            reset()
            filters = false
          }}>{item.name}</button
        >
      {/each}
    </nav>
    {#if filters && tab !== 'chapters'}
      <div class="filters">
        <select aria-label={fr ? 'Type' : 'Kind'} bind:value={filter.kind}>
          <option value="all">{fr ? 'Lieux et objets' : 'Places and objects'}</option>
          <option value="room">{fr ? 'Lieux' : 'Places'}</option>
          <option value="item">{fr ? 'Objets' : 'Objects'}</option>
        </select>
        <select aria-label={fr ? 'Pont' : 'Deck'} bind:value={filter.deck}>
          <option value="">{fr ? 'Tous les ponts' : 'All decks'}</option>
          {#each lib.ship.decks as d (d.id)}<option value={d.id}>{lib.name(d)}</option>{/each}
        </select>
        <select aria-label={fr ? 'Provenance' : 'Evidence'} bind:value={filter.proof}>
          <option value="">{fr ? 'Toutes les provenances' : 'All evidence'}</option>
          {#each proofs as p (p)}<option value={p}>{$t.tour.provenance[p]}</option>{/each}
        </select>
      </div>
    {/if}
    {#if filter.chapter}
      <div class="chapter">
        <button onclick={reset}
          >{fr ? 'Chapitre' : 'Chapter'} {filter.chapter}<Icon name="close" size={14} /></button
        >
        {#if chapters[filter.chapter]?.readable}
          <a href={$link('/chapters/' + filter.chapter)}
            >{fr ? 'Lire la fiche' : 'Read guide'} <Icon name="external" size={13} /></a
          >
        {/if}
      </div>
    {/if}
    <div class="stats">
      <span aria-live="polite"
        >{count.toLocaleString(fr ? 'fr-FR' : 'en-US')}
        {tab === 'chapters'
          ? fr
            ? 'chapitres'
            : 'chapters'
          : fr
            ? 'références'
            : 'references'}</span
      >
      {#if changed || filter.query}<button onclick={reset}>{fr ? 'Effacer' : 'Clear'}</button>{/if}
    </div>
  </div>
  {#key tab + JSON.stringify(filter)}
    <div class="scroll">
      {#if question}
        {@const first = filtered[0]}
        <button class="extract" onclick={() => select(first.id)}>
          <strong>{fr ? 'Extrait de la source' : 'Source excerpt'} · {first.title}</strong>
          <span>{first.source}</span>
          {#if first.refs.length}<small>Ch. {first.refs.join(' · ')}</small>{/if}
        </button>
      {/if}
      {#if !count}
        <p>
          {tab === 'saved' && !Object.keys(marks).length
            ? fr
              ? 'Pose un signet, surligne un passage ou ajoute une note pour retrouver la fiche ici.'
              : 'Bookmark, highlight or annotate an entry to save it here.'
            : fr
              ? 'Aucun résultat avec ces critères.'
              : 'No results for this search.'}
        </p>
      {:else if tab === 'chapters'}
        {#each chaptersFound as n (n)}
          <button class="row" onclick={() => chapter(n)}>
            <b>{n}</b><span
              ><strong>{chapters[n]?.name ?? (fr ? 'Chapitre ' + n : 'Chapter ' + n)}</strong>
              <small>{lib.byChapter.get(n)?.length} {fr ? 'références' : 'references'}</small></span
            ><Icon name="next" size={15} />
          </button>
        {/each}
      {:else}
        {#each filtered.slice(0, limit) as row (row.id)}
          {@const image = roomPhoto(row.room.id) ?? roomPhoto(row.room.id + '-living')}
          <button
            class="row"
            class:current={row.id === entry.id}
            aria-current={row.id === entry.id}
            onclick={() => select(row.id)}
          >
            {#if image}<img src={image} alt="" loading="lazy" width="56" height="46" />{:else}<b
                ><Icon name={row.item ? 'room' : 'deck'} /></b
              >{/if}
            <span><strong>{row.title}</strong><small>{summary(row)}</small></span>
            {#if marks[row.id]}<Icon
                name="save"
                size={14}
                filled
              />{:else if row.id === entry.id}<Icon name="next" size={15} />{/if}
          </button>
        {/each}
        {#if count > limit}<button class="more" onclick={() => (limit += 40)}
            >{fr ? 'Afficher plus' : 'Show more'}</button
          >{/if}
      {/if}
    </div>
  {/key}
  <footer>
    <a href="#register" onclick={close}
      ><Icon name="shelf" size={16} />{fr ? 'Registre complet' : 'Full register'}<Icon
        name="arrow"
        size={14}
      /></a
    >
  </footer>
</aside>

<style>
  .shelf {
    background: #101820;
    border-right: 1px solid #ffffff16;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: auto;
  }
  .top {
    padding: 21px 17px 0;
  }
  header,
  form,
  label,
  nav,
  .stats,
  .row,
  .chapter,
  footer a,
  .chapter button,
  .chapter a {
    display: flex;
    align-items: center;
  }
  header {
    gap: 11px;
    color: var(--gold);
    margin: 0 2px 18px;
  }
  h1 {
    font:
      500 32px/1.1 Georgia,
      serif;
    color: #f8f2e7;
    letter-spacing: -0.7px;
    margin: 0 auto 0 0;
  }
  .dismiss {
    display: none;
  }
  form {
    gap: 7px;
  }
  label,
  form button,
  select {
    border: 1px solid #ffffff20;
    background: #ffffff07;
    color: #bbcad5;
    border-radius: 9px;
    height: 38px;
  }
  label {
    flex: 1;
    min-width: 0;
    gap: 8px;
    padding: 0 10px;
  }
  label:focus-within {
    border-color: var(--gold);
  }
  input {
    display: block;
    color: white;
    min-width: 0;
    flex: 1;
    outline: none;
    font-size: 13px;
    border: 0;
    background: transparent;
  }
  input::placeholder {
    color: #92a1ae;
  }
  form button {
    width: 37px;
    display: grid;
    place-items: center;
  }
  nav {
    justify-content: space-between;
    margin-top: 12px;
    border-bottom: 1px solid #ffffff16;
  }
  nav button {
    border-bottom: 2px solid transparent;
    padding: 8px 3px 11px;
    font-size: 13px;
    color: #aab8c5;
    font-weight: 550;
  }
  nav button[aria-pressed='true'],
  .chosen {
    color: var(--gold);
    border-color: var(--gold);
  }
  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: 10px;
  }
  select {
    min-width: 0;
    flex: auto;
    width: 45%;
    font-size: 12px;
    height: 32px;
    background: #1a2530;
    padding: 0 5px;
  }
  .chapter {
    justify-content: space-between;
    margin-top: 12px;
    font-size: 12px;
  }
  .chapter button,
  .chapter a {
    gap: 4px;
    color: var(--gold);
  }
  .chapter button {
    background: #fbd18117;
    border-radius: 6px;
    padding: 5px 7px;
  }
  .stats {
    justify-content: space-between;
    color: #91a4b4;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1.35px;
    padding: 17px 2px 10px;
  }
  .stats button {
    font-size: 12px;
    color: var(--gold);
    letter-spacing: 0;
  }
  .scroll {
    overflow: auto;
    scrollbar-width: thin;
    scrollbar-color: #45515b transparent;
    padding: 0 9px 10px;
    flex: 1;
    min-height: 100px;
  }
  .extract {
    width: 100%;
    border: 1px solid #eac48444;
    background: #eac48409;
    padding: 11px;
    text-align: left;
    border-radius: 9px;
    margin-bottom: 8px;
  }
  .extract strong,
  .extract small {
    color: var(--gold);
  }
  .extract span {
    display: block;
    color: #edece6;
    font:
      15px/1.48 Georgia,
      serif;
    margin: 7px 0;
  }
  .row {
    width: 100%;
    text-align: left;
    gap: 11px;
    padding: 10px;
    border-radius: 10px;
    color: var(--gold);
    border: 1px solid transparent;
  }
  .row:hover {
    background: #ffffff09;
  }
  .row.current {
    background: #eebd6916;
    border-color: #eebd6957;
  }
  .row img,
  b {
    height: 47px;
    width: 55px;
    object-fit: cover;
    border-radius: 5px;
    background: #243342;
    flex: none;
  }
  b {
    display: grid;
    place-items: center;
    font:
      20px Georgia,
      serif;
  }
  .row span {
    flex: 1;
    min-width: 0;
  }
  strong {
    display: -webkit-box;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-size: 13px;
    line-height: 1.35;
    font-weight: 550;
    color: #edf0f3;
  }
  .current strong {
    color: #fad796;
  }
  small {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 11px;
    color: #a5b4c0;
    margin-top: 4px;
  }
  footer {
    border-top: 1px solid #ffffff17;
    padding: 15px 20px;
    font-size: 13px;
    color: #c5d0da;
  }
  footer a {
    gap: 9px;
  }
  footer a :global(svg:last-child) {
    margin-left: auto;
  }
  .more,
  p {
    padding: 20px 10px;
    font-size: 13px;
    color: #becdd7;
  }
  a:hover,
  button:hover {
    color: var(--gold);
  }
  @media (max-width: 950px) {
    .dismiss {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
    }
    input {
      font-size: 16px;
    }
  }
</style>
