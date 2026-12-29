<script lang="ts">
  import { onMount } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import type { Game } from '$lib/games/catalog'
  import type { GameId } from '$lib/games/library'
  import Reviews from './community/Reviews.svelte'
  import Favorite from './Favorite.svelte'
  import Icon from './Icon.svelte'
  import { scene, destinations } from './scenes'

  let {
    game,
    limit,
    saved,
    toggle,
  }: {
    game: Game
    limit: number | null
    saved: boolean
    toggle: (id: GameId) => void
  } = $props()
  let ocean = $state<HTMLVideoElement>()
  let paused = $state(true)
  let unavailable = $state(false)
  const fr = $derived($locale === 'fr')
  const cover = $derived(scene(game.id, limit))
  const places = $derived(destinations(game.id, limit))

  function play() {
    void ocean?.play().catch(() => {
      paused = true
    })
  }
  onMount(() => {
    if (ocean && !matchMedia('(prefers-reduced-motion: reduce)').matches) play()
  })
</script>

<div class="picture">
  {#if game.id === 'free' && !unavailable}
    <video
      bind:this={ocean}
      muted
      loop
      playsinline
      aria-hidden="true"
      poster={cover}
      preload="none"
      src="/voyage/la-traversee-boucle.mp4"
      onerror={() => (unavailable = true)}
      onpause={() => (paused = true)}
      onplay={() => (paused = false)}
    ></video>
    <button
      class="motion"
      type="button"
      aria-label={paused
        ? fr
          ? 'Lire l’aperçu'
          : 'Play preview'
        : fr
          ? 'Suspendre l’aperçu'
          : 'Pause preview'}
      onclick={() => (paused ? play() : ocean?.pause())}
    >
      <Icon name={paused ? 'play' : 'pause'} size={15} filled />
    </button>
  {:else}
    <img src={cover} alt="" class:combat={game.id === 'clash'} />
  {/if}
</div>
<div class="information">
  <div class="title-row">
    <div>
      <h2 id="game-title" aria-live="polite">{game.title}</h2>
      <p class="meta">
        {game.tag} <span>·</span>
        {game.online ? (fr ? 'Solo et multijoueur' : 'Solo and multiplayer') : 'Solo'}
      </p>
    </div>
    <div class="commands">
      <a class="action primary" href={$link(game.href)}
        ><Icon name="play" filled size={16} />{fr ? 'Jouer' : 'Play'}</a
      >
      {#if game.online}
        <a class="action ghost" href={$link(game.href + '/pvp')}
          >{fr ? 'Duel privé' : 'Private duel'}</a
        >
      {/if}
      <Favorite {game} {saved} {toggle} />
    </div>
  </div>
  <p class="description">{game.description}</p>
  {#if places.length}
    <div class="destinations">
      <h3>{fr ? 'Choisir un point de départ' : 'Choose a starting point'}</h3>
      <div class="places">
        {#each places as place (place.href)}
          <a href={$link(place.href)}>
            <img src={place.image} alt="" loading="lazy" />
            <span>{place[$locale]}</span>
          </a>
        {/each}
      </div>
    </div>
  {:else if game.online}
    <div class="shortcuts">
      {#if game.id === 'clash'}
        <a href={$link('/fighting/pvp/online')}
          >{fr ? 'Trouver un adversaire' : 'Find an opponent'} <Icon name="arrow" size={16} /></a
        >
        <a href={$link('/clash')}
          >{fr ? 'Combattants et techniques' : 'Fighters and moves'}
          <Icon name="arrow" size={16} /></a
        >
      {/if}
      <a href={$link('/tour/modes?view=online')}
        >{fr ? 'Rejoindre un duel' : 'Join a duel'} <Icon name="arrow" size={16} /></a
      >
    </div>
  {/if}
  {#key limit}<Reviews game={game.id} {limit} />{/key}
</div>

<style>
  .picture {
    position: relative;
    background: #141a21;
    overflow: hidden;
    container-type: size;
    height: clamp(280px, min(36vw, 50svh), 620px);
  }
  .picture :is(video, img) {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .picture .combat {
    /* Keep the fight in view without fragments of the surrounding replay UI. */
    position: relative;
    left: 50%;
    transform: translateX(-50%);
    width: max(100%, 272cqh);
    max-width: none;
    object-position: 50% 46%;
  }
  .motion {
    position: absolute;
    bottom: 1rem;
    right: 1rem;
    width: 36px;
    height: 36px;
    border-radius: 5px;
    display: grid;
    place-items: center;
    color: #fff;
    background: #050b13a6;
  }
  .motion:hover {
    background: #080b0f;
  }
  .information {
    padding: clamp(1.45rem, 2.4vw, 2.6rem) clamp(1.6rem, 3.2vw, 3.6rem) 2.4rem;
  }
  .title-row,
  .commands {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-wrap: wrap;
  }
  .title-row {
    justify-content: space-between;
    gap: 1.2rem;
  }
  .information h2 {
    font: 700 clamp(2rem, 3vw, 3rem)/1.12 var(--font-sans);
    letter-spacing: -0.05em;
    text-wrap: balance;
  }
  .commands .primary {
    min-width: 8.7rem;
  }
  .meta {
    font-size: 0.87rem;
    font-weight: 500;
    color: var(--muted);
    margin-top: 0.55rem;
  }
  .meta span {
    margin-inline: 0.35rem;
  }
  .description {
    max-width: 65ch;
    color: #d4d7dc;
    font-size: clamp(0.92rem, 1.12vw, 1.04rem);
    line-height: 1.6;
    margin-top: 1.3rem;
    text-wrap: pretty;
  }
  .destinations,
  .shortcuts {
    margin-top: 1.9rem;
    border-top: 1px solid var(--stroke);
    padding-top: 1.55rem;
  }
  .destinations h3 {
    font: 700 1.07rem/1.35 var(--font-sans);
    letter-spacing: -0.02em;
    margin-bottom: 1rem;
  }
  .places {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1rem;
  }
  .places img {
    width: 100%;
    aspect-ratio: 1.95;
    object-fit: cover;
    border-radius: 5px;
    margin-bottom: 0.6rem;
  }
  .places span {
    font: 600 0.85rem/1.35 var(--font-sans);
    color: #e2e4e6;
  }
  .places a:hover span {
    color: var(--accent);
  }
  .places a:hover img {
    outline: 2px solid #fff;
    outline-offset: 2px;
  }
  .shortcuts {
    display: flex;
    gap: 1rem 2rem;
    flex-wrap: wrap;
  }
  .shortcuts a {
    display: flex;
    gap: 0.65rem;
    align-items: center;
    font-size: 0.9rem;
    font-weight: 600;
  }
  .shortcuts a:hover {
    color: var(--accent);
  }
  @media (max-width: 980px) {
    .places {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 760px) {
    .picture {
      height: auto;
      aspect-ratio: 2.1;
    }
    .information {
      padding: 1.05rem 1rem 1.25rem;
    }
    .information h2 {
      font-size: clamp(1.45rem, 5.3vw, 2rem);
    }
    .title-row {
      gap: 0.8rem;
    }
    .commands {
      gap: 0.4rem;
    }
    .commands .primary {
      min-width: 0;
      padding-inline: 0.96rem;
    }
    .meta {
      font-size: 0.77rem;
      margin-top: 0.25rem;
    }
    .description {
      font-size: 0.85rem;
      margin-top: 0.85rem;
      line-height: 1.55;
    }
    .destinations,
    .shortcuts {
      margin-top: 1rem;
      padding-top: 1rem;
    }
    .destinations h3 {
      font-size: 0.91rem;
      margin-bottom: 0.6rem;
    }
    .places {
      display: flex;
      gap: 0.75rem;
      overflow: auto;
      scrollbar-width: none;
      margin-inline: -1rem;
      padding-inline: 1rem;
      scroll-snap-type: x proximity;
      scroll-padding: 1rem;
    }
    .places a {
      flex: 0 0 38%;
      scroll-snap-align: start;
    }
    .places span {
      font-size: 0.76rem;
    }
    .places img {
      margin-bottom: 0.22rem;
    }
    .shortcuts a {
      font-size: 0.8rem;
    }
    .motion {
      right: 0.6rem;
      bottom: 0.6rem;
    }
  }
</style>
