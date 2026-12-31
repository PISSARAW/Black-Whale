<script lang="ts">
  import { tick } from 'svelte'
  import { link, locale, t } from '$lib/i18n'
  import { filters, matches, type Game, type Genre } from '$lib/games/catalog'
  import type { GameId } from '$lib/games/library'
  import GameDetails from './GameDetails.svelte'
  import GameName from './GameName.svelte'
  import Icon from './Icon.svelte'

  let {
    games,
    recent,
    limit,
    favorites,
    toggle,
  }: {
    games: Game[]
    recent: Game[]
    limit: number | null
    favorites: GameId[]
    toggle: (id: GameId) => void
  } = $props()
  const fr = $derived($locale === 'fr')
  const genres = Object.keys(filters) as Genre[]
  let genre = $state<Genre>('all')
  let query = $state('')
  let selected = $state<GameId>()
  let panel = $state<HTMLElement>()
  let shelf = $state<HTMLUListElement>()
  let expanded = $state(false)
  let left = $state(false)
  let right = $state(true)
  const ordered = $derived(
    [...games].sort((a, b) => {
      if (a.id === b.id) return 0
      if (a.id === 'free') return -1
      if (b.id === 'free') return 1
      return a.title.localeCompare(b.title, $locale)
    }),
  )
  const results = $derived(ordered.filter((game) => matches(game, query, genre)))
  const chosen = $derived(selected ?? recent[0]?.id)
  const current = $derived(
    results.find((game) => game.id === chosen) ??
      results[0] ??
      ordered.find((game) => game.id === chosen) ??
      ordered[0],
  )
  const layoutLabel = $derived(
    expanded
      ? fr
        ? 'Afficher en rangée'
        : 'Show as row'
      : fr
        ? 'Afficher en grille'
        : 'Show as grid',
  )
  function reset() {
    query = ''
    genre = 'all'
  }
  async function toggleLayout() {
    expanded = !expanded
    if (expanded) return
    await tick()
    shelf?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }
  function measure() {
    if (!shelf) return
    left = shelf.scrollLeft > 2
    right = shelf.scrollWidth - shelf.clientWidth - shelf.scrollLeft > 3
  }
  function move(direction: number) {
    if (!shelf) return
    const gap = parseFloat(getComputedStyle(shelf).columnGap)
    const pitch = (shelf.firstElementChild?.getBoundingClientRect().width ?? 0) + gap
    const count = Math.max(1, Math.floor(shelf.clientWidth / pitch) - 1)
    shelf.scrollBy({
      left: direction * count * pitch,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  function reveal(id: GameId) {
    const button = shelf?.querySelector<HTMLButtonElement>('[data-cover="' + id + '"]')
    if (!button || !shelf || expanded) return
    const outer = shelf.getBoundingClientRect()
    const item = button.getBoundingClientRect()
    const gutter = parseFloat(getComputedStyle(shelf).paddingLeft)
    if (item.left < outer.left + gutter - 1) shelf.scrollLeft += item.left - outer.left - gutter
    else if (item.right > outer.right - gutter + 1)
      shelf.scrollLeft += item.right - outer.right + gutter
  }
  $effect(() => {
    const id = current?.id
    const list = shelf
    if (!list || !id) return
    const observer = new ResizeObserver(() => {
      reveal(id)
      measure()
    })
    observer.observe(list)
    for (const item of list.children) observer.observe(item)
    return () => observer.disconnect()
  })
  async function select(id: GameId) {
    selected = id
    await tick()
    reveal(id)
    const feature = panel?.querySelector<HTMLElement>('.feature')
    if (feature && feature.getBoundingClientRect().top < 0) {
      feature.scrollIntoView({ block: 'start', behavior: 'instant' })
      feature.focus({ preventScroll: true })
    }
  }
  const offsets: Record<string, number> = {
    ArrowDown: 1,
    ArrowRight: 1,
    ArrowUp: -1,
    ArrowLeft: -1,
  }
  function navigate(event: KeyboardEvent, index: number) {
    const delta = offsets[event.key]
    if (!delta) return
    event.preventDefault()
    const vertical = event.key === 'ArrowDown' || event.key === 'ArrowUp'
    const step =
      expanded && vertical && shelf
        ? Math.min(results.length, getComputedStyle(shelf).gridTemplateColumns.split(' ').length)
        : 1
    const next = (index + delta * step + results.length) % results.length
    const button = shelf?.querySelectorAll<HTMLButtonElement>('.select-game')[next]
    button?.focus({ preventScroll: true })
    if (expanded) button?.scrollIntoView({ block: 'nearest' })
    selected = results[next].id
    reveal(selected)
  }
</script>

<svelte:window onresize={measure} />
<div class="launcher">
  {#if current}
    <section class="details" id="game-panel" bind:this={panel} aria-labelledby="game-title">
      {#key current.id}
        <GameDetails game={current} {toggle} saved={favorites.includes(current.id)} {limit} />
      {/key}
    </section>
  {/if}
  <aside aria-label={fr ? 'Catalogue de jeux' : 'Game catalogue'}>
    <div class="tools">
      <div class="filter">
        <select aria-label={fr ? 'Genre de jeu' : 'Game genre'} bind:value={genre}>
          {#each genres as key (key)}
            <option value={key}
              >{key === 'all'
                ? fr
                  ? 'Tous les jeux'
                  : 'All games'
                : filters[key][$locale]}</option
            >
          {/each}
        </select>
        <Icon name="down" size={16} />
      </div>
      <span class="total" aria-live="polite">{results.length}</span>
      <label class="find-game">
        <Icon name="search" size={17} />
        <input
          type="search"
          aria-label={fr ? 'Rechercher un jeu' : 'Search games'}
          placeholder={fr ? 'Rechercher' : 'Search'}
          bind:value={query}
        />
      </label>
      <button
        type="button"
        class="view"
        aria-label={layoutLabel}
        title={layoutLabel}
        onclick={toggleLayout}
      >
        <Icon name={expanded ? 'row' : 'grid'} size={18} />
      </button>
      {#if !expanded}
        <div class="arrows">
          <button
            type="button"
            aria-label={fr ? 'Jeux précédents' : 'Previous games'}
            disabled={!left}
            onclick={() => move(-1)}><Icon name="back" size={20} /></button
          >
          <button
            type="button"
            aria-label={fr ? 'Jeux suivants' : 'Next games'}
            disabled={!right}
            onclick={() => move(1)}><Icon name="next" size={20} /></button
          >
        </div>
      {/if}
    </div>
    {#if results.length}
      <ul class:expanded bind:this={shelf} onscroll={measure}>
        {#each results as game, index (game.id)}
          <li class:active={current.id === game.id}>
            <button
              type="button"
              class="select-game"
              data-cover={game.id}
              aria-label={game.title}
              aria-pressed={current.id === game.id}
              aria-controls="game-panel"
              onclick={() => select(game.id)}
              onkeydown={(e) => navigate(e, index)}
            >
              <img src={'/games/art/' + game.id + '.svg'} alt="" width="220" height="284" />
              <span class="cover-name"><GameName {game} compact /></span>
              {#if favorites.includes(game.id)}
                <span class="saved"><Icon name="heart" size={14} filled /></span>
              {/if}
            </button>
            <a
              href={$link(game.href)}
              aria-label={(fr ? 'Jouer' : 'Play') + ' · ' + game.title}
              title={fr ? 'Jouer' : 'Play'}><Icon name="play" filled size={13} /></a
            >
          </li>
        {/each}
      </ul>
    {:else}
      <div class="empty no-results">
        <p role="status">{fr ? 'Aucun jeu trouvé.' : 'No games found.'}</p>
        <button type="button" class="text-action" onclick={reset}>{$t.common.resetFilters}</button>
      </div>
    {/if}
  </aside>
</div>

<style>
  .launcher {
    display: flex;
    flex-direction: column;
    --jacket-gap: clamp(14px, 1.3vw, 24px);
    --jacket-width: clamp(146px, min(13.3vw, 21.5svh), 253px);
    background: var(--launch);
  }
  .details {
    display: contents;
  }
  aside {
    min-width: 0;
    margin-top: 0.7rem;
    order: 1;
  }
  .tools,
  .find-game,
  .filter,
  .arrows,
  .tools button {
    display: flex;
    align-items: center;
  }
  .tools {
    margin-inline: var(--gutter);
    gap: 0.8rem;
    margin-bottom: 0.62rem;
  }
  .tools button {
    width: 37px;
    height: 37px;
    justify-content: center;
    color: #e4e6e8;
    border-radius: 4px;
  }
  .tools button:hover:not(:disabled) {
    background: #ffffff1a;
  }
  .tools button:disabled {
    opacity: 0.33;
    cursor: default;
  }
  .filter {
    position: relative;
  }
  .filter :global(svg) {
    position: absolute;
    right: 0;
    pointer-events: none;
  }
  select {
    appearance: none;
    field-sizing: content;
    color: #f6f7f8;
    font: 700 clamp(1.12rem, 1.56vw, 1.65rem)/1.4 var(--font-sans);
    letter-spacing: -0.032em;
    padding: 4px 1.55rem 4px 0;
    background: none;
    cursor: pointer;
  }
  option {
    font-size: 1rem;
    background: #10181f;
  }
  .total {
    color: var(--muted);
    font: 500 0.9rem var(--font-mono);
  }
  .find-game {
    margin-left: auto;
    position: relative;
    gap: 0.55rem;
    color: #c3cdd5;
    min-width: 0;
    padding: 0 0.25rem 0 0.45rem;
    border-bottom: 1px solid #ffffff36;
  }
  .find-game:focus-within {
    color: white;
    border-color: var(--accent);
  }
  input {
    font-size: 0.875rem;
    line-height: 2.4;
    background: none;
    outline: none;
    width: 9.75rem;
    min-width: 0;
    color: white;
  }
  input::placeholder {
    color: #aab3ba;
  }
  .arrows {
    gap: 0.15rem;
    border-left: 1px solid var(--stroke);
    padding-left: 0.8rem;
  }
  ul {
    display: flex;
    align-items: flex-start;
    gap: var(--jacket-gap);
    margin: 0;
    list-style: none;
    padding: 0.55rem var(--gutter) 0.7rem;
    scroll-padding-inline: var(--gutter);
    scroll-margin-top: var(--header-height);
    overflow-x: auto;
    scrollbar-width: none;
    scroll-snap-type: x proximity;
    overscroll-behavior-x: contain;
  }
  ul::-webkit-scrollbar {
    display: none;
  }
  ul.expanded {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--jacket-width)), 1fr));
    row-gap: 1.75rem;
  }
  li {
    flex: 0 0 var(--jacket-width);
    position: relative;
    scroll-snap-align: start;
  }
  .select-game {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 220/284;
    border-radius: 6px;
    outline-offset: 4px;
    box-shadow: 0 5px 12px #02050873;
    container-type: inline-size;
  }
  .select-game::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 1px #ffffff20;
    border-radius: inherit;
  }
  .active .select-game {
    outline: 2px solid #ffdc8a;
    outline-offset: 4px;
  }
  .select-game:hover:not(:focus-visible, :active) {
    outline: 2px solid #fff9e8;
    outline-offset: 4px;
  }
  .select-game img {
    width: 100%;
    height: 100%;
    border-radius: inherit;
  }
  .cover-name {
    position: absolute;
    inset: 68% 3% 3%;
    display: flex;
    align-items: center;
    justify-content: center;
    container-type: inline-size;
  }
  .saved,
  li a {
    display: grid;
    place-items: center;
    position: absolute;
    top: 0.52rem;
    border-radius: 50%;
    background: #080f17cc;
  }
  .saved {
    left: 0.52rem;
    width: 29px;
    height: 29px;
    color: var(--accent);
  }
  li a {
    right: 0.52rem;
    width: 34px;
    height: 34px;
    color: #fff;
  }
  li a:hover {
    color: #141d27;
    background: #ffdd91;
  }
  @media (hover: hover) {
    li:not(:hover, :focus-within) a {
      opacity: 0;
    }
  }
  .no-results {
    margin: 0 var(--gutter);
    justify-content: flex-start;
    gap: 1.25rem;
  }
  @media (max-width: 760px) {
    .launcher {
      --jacket-width: clamp(128px, 36vw, 168px);
      --jacket-gap: 13px;
    }
    aside {
      margin-top: 0;
    }
    .tools {
      gap: 0.5rem;
      margin-bottom: 0.55rem;
    }
    .tools .view {
      flex: none;
    }
    .arrows {
      display: none;
    }
    .find-game {
      padding: 0 0.2rem;
      gap: 0.3rem;
      max-width: 7.6rem;
    }
    .find-game :global(svg) {
      flex: none;
    }
    input {
      width: 100%;
      font-size: 1rem;
    }
    input::placeholder {
      font-size: 0.78rem;
    }
    select {
      font-size: 1.02rem;
      max-width: 42vw;
      padding-right: 1.22rem;
    }
    .total {
      display: none;
    }
    ul.expanded {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    li a {
      width: 34px;
      height: 34px;
    }
  }
  @media (max-width: 360px) {
    .tools {
      gap: 0.22rem;
    }
    .find-game {
      max-width: 7rem;
    }
    input::placeholder {
      font-size: 0.72rem;
    }
  }
</style>
