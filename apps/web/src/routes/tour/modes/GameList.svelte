<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { GameId } from '$lib/games/library'
  import type { Game } from '$lib/games/catalog'
  import Favorite from './Favorite.svelte'
  import GameIcon from './GameIcon.svelte'
  import Icon from './Icon.svelte'

  let {
    games,
    favorites,
    toggle,
    resume = false,
  }: {
    games: Game[]
    favorites: GameId[]
    toggle: (id: GameId) => void
    resume?: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  const play = $derived(resume ? (fr ? 'Reprendre' : 'Resume') : fr ? 'Jouer' : 'Play')
</script>

<ul>
  {#each games as game (game.id)}
    <li>
      <a href={$link(game.href)} aria-label={play + ' · ' + game.title}>
        <GameIcon id={game.id} size={44} />
        <div>
          <h3>{game.title}</h3>
          <span>{game.tag}</span>
        </div>
        <strong><Icon name="play" filled size={13} />{play}</strong>
      </a>
      <Favorite {game} saved={favorites.includes(game.id)} {toggle} />
    </li>
  {/each}
</ul>

<style>
  ul {
    padding: 0;
    list-style: none;
  }
  li,
  a,
  strong {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  li {
    border-top: 1px solid var(--stroke);
  }
  a {
    flex: 1;
    padding: 0.9rem 0;
  }
  h3 {
    font: 700 1rem/1.35 var(--font-sans);
    letter-spacing: -0.02em;
  }
  span,
  strong {
    font-size: 0.82rem;
    color: var(--muted);
  }
  strong {
    margin-left: auto;
    gap: 0.45rem;
    color: inherit;
  }
  a:hover strong {
    color: var(--accent);
  }
  @media (max-width: 600px) {
    li,
    a {
      gap: 0.7rem;
    }
    h3 {
      font-size: 0.93rem;
    }
    strong {
      font-size: 0;
      gap: 0;
    }
    span {
      font-size: 0.75rem;
    }
  }
</style>
