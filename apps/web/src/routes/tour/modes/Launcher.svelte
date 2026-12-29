<script lang="ts">
  import { tick } from 'svelte'
  import { link, locale, t } from '$lib/i18n'
  import { filters, matches, type Game, type Genre } from '$lib/games/catalog'
  import type { GameId } from '$lib/games/library'
  import GameIcon from './GameIcon.svelte'
  import GameDetails from './GameDetails.svelte'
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
  const ordered = $derived(
    [...games].sort((a, b) => {
      if (a.id === b.id) return 0
      if (a.id === 'free') return -1
      if (b.id === 'free') return 1
      return a.title.localeCompare(b.title, $locale)
    }),
  )
  const results = $derived(ordered.filter((game) => matches(game, query, genre)))
  const current = $derived(
    results.find((game) => game.id === (selected ?? recent[0]?.id)) ?? results[0],
  )

  function reset() {
    genre = 'all'
    query = ''
  }
  async function select(id: GameId) {
    selected = id
    await tick()
    if (panel && matchMedia('(max-width: 760px)').matches) {
      panel.scrollIntoView({ block: 'start' })
      panel.focus({ preventScroll: true })
    }
  }
  function navigate(event: KeyboardEvent, index: number) {
    const delta = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (!delta) return
    event.preventDefault()
    const next = (index + delta + results.length) % results.length
    const list = (event.currentTarget as HTMLElement).closest('ul')
    list?.querySelectorAll<HTMLButtonElement>('.select-game')[next]?.focus()
    selected = results[next].id
  }
</script>

<div class="launcher">
  <aside aria-label={fr ? 'Catalogue de jeux' : 'Game catalogue'}>
    <div class="tools">
      <label class="find-game">
        <Icon name="search" size={16} />
        <input
          type="search"
          placeholder={fr ? 'Rechercher un jeu' : 'Search games'}
          aria-label={fr ? 'Rechercher un jeu' : 'Search games'}
          bind:value={query}
        />
      </label>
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
        <span aria-live="polite">{results.length}</span>
      </div>
    </div>

    {#if results.length}
      <ul>
        {#each results as game, index (game.id)}
          <li class:active={current.id === game.id}>
            <button
              type="button"
              class="select-game"
              aria-pressed={current.id === game.id}
              aria-controls="game-panel"
              onclick={() => select(game.id)}
              onkeydown={(event) => navigate(event, index)}
            >
              <GameIcon id={game.id} />
              <span>{game.title}</span>
              {#if favorites.includes(game.id)}
                <Icon name="heart" size={13} filled />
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
    {/if}
  </aside>
  {#if current}
    <section
      class="details"
      id="game-panel"
      tabindex="-1"
      bind:this={panel}
      aria-labelledby="game-title"
    >
      {#key current.id}
        <GameDetails game={current} {toggle} saved={favorites.includes(current.id)} {limit} />
      {/key}
    </section>
  {:else}
    <div class="empty no-results">
      <p role="status">{fr ? 'Aucun jeu trouvé.' : 'No games found.'}</p>
      <button type="button" class="text-action" onclick={reset}>{$t.common.resetFilters}</button>
    </div>
  {/if}
</div>

<style>
  .launcher {
    display: grid;
    grid-template-columns: clamp(16.5rem, 22.4vw, 21rem) minmax(0, 1fr);
    min-height: calc(100svh - 119px);
    border-bottom: 1px solid var(--stroke);
  }
  aside {
    border-right: 1px solid var(--stroke);
    background: var(--panel);
    padding: 1.15rem 0.75rem 1.65rem;
  }
  .tools {
    margin-inline: 0.55rem;
  }
  .find-game {
    display: flex;
    gap: 0.6rem;
    align-items: center;
    padding: 0 0.7rem;
    color: var(--muted);
    background: #080b0f;
    border: 1px solid var(--stroke);
    border-radius: 6px;
  }
  .find-game:focus-within {
    border-color: var(--accent);
  }
  .find-game input {
    min-width: 0;
    width: 100%;
    height: 37px;
    background: none;
    color: #fff;
    font: 500 0.84rem var(--font-sans);
    outline: none;
  }
  .find-game input::placeholder {
    color: var(--muted);
  }
  .filter {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.8rem;
    margin: 0.6rem 0 0.35rem;
    color: var(--muted);
  }
  select {
    border: none;
    font: 600 0.85rem var(--font-sans);
    color: #dddfe3;
    background: var(--panel);
    cursor: pointer;
    padding: 0.45rem 0;
  }
  .filter span {
    padding-right: 0.3rem;
    font-variant-numeric: tabular-nums;
  }
  ul {
    padding: 0;
    list-style: none;
    margin: 0;
  }
  li {
    display: flex;
    align-items: center;
    border-radius: 6px;
    margin: 2px 0;
  }
  li:hover {
    background: #ffffff0b;
  }
  li.active {
    background: #29323d;
    color: white;
  }
  .select-game {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    min-height: clamp(49px, 6.45vh, 60px);
    flex: 1;
    text-align: left;
    padding: 0.32rem 0 0.32rem 0.55rem;
    border-radius: inherit;
    font: 600 clamp(0.83rem, 1.04vw, 0.94rem)/1.3 var(--font-sans);
    letter-spacing: -0.012em;
    color: #d5d9de;
  }
  .select-game :global(svg + span + svg) {
    color: var(--accent);
    flex: none;
  }
  li:hover .select-game,
  .active .select-game {
    color: white;
  }
  li a {
    flex: none;
    height: 44px;
    width: 36px;
    display: grid;
    place-items: center;
    color: #aeb8c5;
  }
  li a:hover {
    color: #fff;
  }
  @media (hover: hover) {
    li:not(:hover, :focus-within, .active) a {
      opacity: 0;
    }
  }
  .launcher .no-results {
    flex-direction: column;
    justify-content: center;
    border: 0;
    align-self: center;
  }
  .details {
    min-width: 0;
    outline: none;
    scroll-margin-top: 114px;
  }
  @media (max-width: 760px) {
    .launcher {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .launcher .no-results {
      order: 2;
      padding: 3rem 1rem;
    }
    aside {
      order: 1;
      padding: 0.8rem 0.5rem 1.5rem;
      border: 0;
      border-top: 1px solid var(--stroke);
    }
    .tools {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      margin-bottom: 0.6rem;
    }
    .filter {
      margin: 0;
      flex: none;
    }
    .filter span {
      display: none;
    }
    .find-game {
      min-width: 0;
      flex: 1;
    }
    .find-game input:focus {
      font-size: 1rem;
    }
    .select-game {
      font-size: 0.92rem;
      min-height: 54px;
    }
    li a {
      width: 44px;
      opacity: 1 !important;
    }
    select {
      font-size: 0.8rem;
    }
    .details {
      scroll-margin-top: calc(var(--header-height) + 49px);
    }
  }
</style>
