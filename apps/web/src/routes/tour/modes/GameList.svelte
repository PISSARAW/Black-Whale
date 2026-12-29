<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { GameId } from '$lib/games/library'
  import type { Game } from '$lib/games/catalog'
  import Favorite from './Favorite.svelte'
  import GameName from './GameName.svelte'
  import Icon from './Icon.svelte'

  let {
    games,
    favorites,
    toggle,
    resume = false,
    done = [],
  }: {
    games: Game[]
    favorites?: GameId[]
    toggle?: (id: GameId) => void
    resume?: boolean
    done?: GameId[]
  } = $props()
  const fr = $derived($locale === 'fr')
  const play = $derived(resume ? (fr ? 'Reprendre' : 'Resume') : fr ? 'Jouer' : 'Play')
  let shelf = $state<HTMLUListElement>()
  let previous = $state(false)
  let more = $state(false)
  function measure() {
    if (!shelf) return
    previous = shelf.scrollLeft > 2
    more = shelf.scrollWidth - shelf.clientWidth - shelf.scrollLeft > 2
  }
  $effect(() => {
    if (!shelf || !toggle || !games.length) return
    const resize = new ResizeObserver(measure)
    resize.observe(shelf)
    for (const child of shelf.children) resize.observe(child)
    return () => resize.disconnect()
  })
  function move(direction: number) {
    if (!shelf) return
    shelf.scrollBy({
      left: direction * shelf.clientWidth * 0.78,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
</script>

{#if toggle && (more || previous)}
  <div class="scroll-buttons">
    <button
      type="button"
      disabled={!previous}
      aria-label={fr ? 'Jeux précédents' : 'Previous games'}
      onclick={() => move(-1)}><Icon name="back" /></button
    >
    <button
      type="button"
      disabled={!more}
      aria-label={fr ? 'Jeux suivants' : 'Next games'}
      onclick={() => move(1)}><Icon name="next" /></button
    >
  </div>
{/if}
<ul bind:this={shelf} onscroll={measure}>
  {#each games as game (game.id)}
    <li>
      <a href={$link(game.href)} aria-label={play + ' · ' + game.title}>
        <div class="poster">
          <img src={'/games/art/' + game.id + '.svg'} alt="" width="220" height="284" />
          <span class="cover-name"><GameName {game} compact /></span>
        </div>
        {#if resume || !toggle}
          <strong class:earned={done.includes(game.id)}>
            {#if done.includes(game.id)}
              <Icon name="check" size={16} />{fr ? 'Terminé' : 'Done'}
            {:else}
              <Icon name="play" filled size={12} />{play}
            {/if}
          </strong>
        {/if}
      </a>
      {#if toggle && favorites}
        <Favorite {game} saved={favorites.includes(game.id)} {toggle} />
      {/if}
    </li>
  {/each}
</ul>

<style>
  .scroll-buttons {
    display: flex;
    justify-content: end;
    gap: 0.22rem;
    height: 0;
    position: relative;
    bottom: 2.9rem;
  }
  .scroll-buttons button {
    width: 37px;
    height: 37px;
    display: grid;
    place-items: center;
    border-radius: 4px;
  }
  .scroll-buttons button:disabled {
    opacity: 0.34;
    cursor: default;
  }
  .scroll-buttons button:hover:not(:disabled) {
    background: #ffffff1a;
  }
  @media (max-width: 760px) {
    .scroll-buttons {
      display: none;
    }
  }
  ul {
    display: flex;
    gap: clamp(13px, 1.4vw, 25px);
    margin-inline: calc(-1 * var(--gutter));
    padding: 0.35rem var(--gutter) 0.65rem;
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x proximity;
    scroll-padding-inline: var(--gutter);
    scrollbar-width: none;
    scrollbar-color: #39434a transparent;
  }
  li {
    position: relative;
    flex: 0 0 clamp(143px, 13.3vw, 239px);
    scroll-snap-align: start;
  }
  a {
    display: block;
    border-radius: 6px;
  }
  .poster {
    position: relative;
    aspect-ratio: 220/284;
    border-radius: 6px;
    overflow: hidden;
    box-shadow: 0 6px 12px #02050873;
  }
  img {
    width: 100%;
    height: 100%;
  }
  .poster::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 1px #ffffff25;
    border-radius: inherit;
  }
  .cover-name {
    position: absolute;
    inset: 68% 3% 3%;
    container-type: inline-size;
    display: flex;
    align-items: center;
  }
  a:hover .poster {
    outline: 2px solid #fff9e8;
    outline-offset: 3px;
  }
  strong {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    margin-top: 0.7rem;
    font-size: 0.86rem;
  }
  .earned {
    color: var(--accent);
  }
  li :global(.round.favorite) {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    background: #061018bf;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    backdrop-filter: blur(4px);
  }
  li :global(.round.favorite:hover) {
    background: #141c25;
    color: var(--accent);
  }
  @media (max-width: 760px) {
    ul {
      scrollbar-width: none;
    }
    li {
      flex-basis: clamp(121px, 35vw, 165px);
    }
  }
</style>
