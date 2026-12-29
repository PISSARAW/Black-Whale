<script lang="ts">
  import { onMount } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import type { Game } from '$lib/games/catalog'
  import type { GameId } from '$lib/games/library'
  import Reviews from './community/Reviews.svelte'
  import Favorite from './Favorite.svelte'
  import GameName from './GameName.svelte'
  import Compass from './Compass.svelte'
  import Icon from './Icon.svelte'
  import { scene, destinations } from './scenes'

  let {
    game,
    limit,
    saved,
    toggle,
  }: { game: Game; limit: number | null; saved: boolean; toggle: (id: GameId) => void } = $props()
  let ocean = $state<HTMLVideoElement>()
  let paused = $state(true)
  let unavailable = $state(false)
  const fr = $derived($locale === 'fr')
  const cover = $derived(scene(game.id, limit))
  const places = $derived(destinations(game.id, limit))
  const preview = $derived(game.id === 'free' && !unavailable)
  function play() {
    void ocean?.play().catch(() => {
      paused = true
    })
  }
  onMount(() => {
    if (ocean && !matchMedia('(prefers-reduced-motion: reduce)').matches) play()
  })
</script>

<div class="feature" data-game={game.id} tabindex="-1">
  <div class="picture">
    {#if preview}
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
    {:else}
      <img src={cover} alt="" class:combat={game.id === 'clash' && cover === '/games/duel.webp'} />
    {/if}
  </div>
  <div class="information">
    {#if game.id === 'free'}
      <div class="crest"><Compass /></div>
    {/if}
    <h2 id="game-title" aria-live="polite" aria-label={game.title}><GameName {game} /></h2>
    <div class="meta">
      {game.tag}<i></i>{game.online
        ? fr
          ? 'Solo et multijoueur'
          : 'Solo and multiplayer'
        : 'Solo'}
    </div>
    <p>{game.description}</p>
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
  {#if preview}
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
      <Icon name={paused ? 'play' : 'pause'} filled size={15} />
    </button>
  {/if}
</div>
<div class="game-extra">
  {#if places.length}
    <h3>
      {fr ? 'Points de départ' : 'Starting points'} <span aria-hidden="true">{game.title}</span>
    </h3>
    <div class="places">
      {#each places as place (place.href)}
        <a href={$link(place.href)}>
          <img src={place.image} alt="" loading="lazy" />
          <span>{place[$locale]} <Icon name="arrow" size={16} /></span>
        </a>
      {/each}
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
  .feature {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: center;
    min-height: clamp(365px, min(45vw, calc(100svh - 155px - var(--jacket-width) * 1.291)), 680px);
    padding: clamp(5.2rem, min(7.3vw, 11svh), 8rem) var(--gutter)
      clamp(2.2rem, min(4vw, 5.3svh), 4.5rem);
    scroll-margin-top: var(--header-height);
    outline: none;
    background: var(--launch);
  }
  .picture,
  .picture::after {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }
  .picture {
    z-index: -1;
    container-type: size;
  }
  .picture::after {
    content: '';
    background:
      linear-gradient(0deg, var(--launch) 0%, rgba(7, 13, 18, 0.35) 14%, transparent 42%),
      linear-gradient(
        90deg,
        rgba(6, 13, 19, 0.97),
        rgba(7, 16, 24, 0.81) 24%,
        rgba(5, 15, 23, 0.32) 50%,
        transparent 74%
      ),
      linear-gradient(180deg, rgba(4, 11, 16, 0.87), rgba(4, 11, 16, 0.35) 12%, transparent 28%);
  }
  .picture :is(video, img) {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 55% 54%;
  }
  @media (min-width: 761px) {
    .feature[data-game='free'] .picture :is(video, img) {
      width: 86%;
      margin-left: auto;
      object-position: center 55%;
      mask-image: linear-gradient(90deg, transparent, #000 29%);
    }
    .feature[data-game='clash'] .picture::after {
      background:
        linear-gradient(0deg, var(--launch), transparent 42%),
        linear-gradient(90deg, #090f14 2%, #090f14f7 25%, #090f1444 52%, transparent 77%),
        linear-gradient(#050c13a8, transparent 30%);
    }
  }
  .picture .combat {
    position: relative;
    left: 62%;
    transform: translateX(-50%);
    width: max(132%, 290cqh);
    max-width: none;
    object-position: 50% 46%;
  }
  .information {
    max-width: min(53vw, 54rem);
    color: #fffdf6;
  }
  .crest {
    color: #fcdb90;
    width: clamp(9.4rem, 14vw, 15rem);
    margin-bottom: 0.55rem;
  }
  .crest :global(svg) {
    width: 100%;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.94rem;
    font-weight: 650;
    margin-top: 1.15rem;
    color: #f2e9d8;
  }
  .meta i {
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: #c2c6c6;
  }
  .information p {
    font-size: clamp(0.97rem, 1.19vw, 1.23rem);
    font-weight: 500;
    line-height: 1.55;
    color: #e3e7e9;
    max-width: 43ch;
    margin-top: 0.5rem;
    text-wrap: pretty;
  }
  .commands {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-top: 1.65rem;
  }
  .feature .commands .action,
  .commands :global(.round) {
    height: 48px;
    border-radius: 5px;
    font-size: 1rem;
  }
  .commands :global(.round),
  .commands .action.ghost {
    background: #101a23a3;
    box-shadow: inset 0 0 0 1px #ffffff4d;
    backdrop-filter: blur(8px);
  }
  .commands :global(.round) {
    width: 48px;
  }
  .commands .action.primary {
    background: #ffda87;
    min-width: 9.75rem;
    color: #20190d;
    gap: 0.8rem;
  }
  .commands .action.primary:hover {
    background: #ffe5a7;
  }
  .commands :global(.round:hover),
  .commands .action.ghost:hover {
    background: #384249;
  }
  .motion {
    position: absolute;
    bottom: 2.9rem;
    right: var(--gutter);
    display: grid;
    place-content: center;
    width: 37px;
    height: 37px;
    background: #0a151d8a;
    border: 1px solid #ffffff45;
    border-radius: 50%;
  }
  .motion:hover {
    background: #0b1521;
  }
  .game-extra {
    order: 2;
    margin: 2.6rem var(--gutter) 0;
  }
  h3 {
    font: 700 1.22rem/1.3 var(--font-sans);
    letter-spacing: -0.03em;
    display: flex;
    align-items: baseline;
    gap: 0.9rem;
  }
  h3 span {
    font-size: 0.92rem;
    font-weight: 500;
    color: var(--muted);
    letter-spacing: 0;
  }
  .places {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--jacket-gap);
    margin-top: 1rem;
  }
  .places img {
    width: 100%;
    aspect-ratio: 2.1;
    object-fit: cover;
    border-radius: 5px;
  }
  .places span,
  .shortcuts a {
    display: flex;
    gap: 0.7rem;
    align-items: center;
    font-size: 0.92rem;
    font-weight: 600;
  }
  .places span {
    justify-content: space-between;
    margin-top: 0.7rem;
  }
  .places :global(svg) {
    color: var(--muted);
  }
  .game-extra a:hover,
  .places a:hover :global(svg) {
    color: var(--accent);
  }
  .shortcuts {
    display: flex;
    align-items: center;
    gap: 2rem;
    flex-wrap: wrap;
  }
  @media (max-width: 1000px) {
    .information {
      max-width: 59vw;
    }
    .information p {
      max-width: 36ch;
    }
  }
  @media (min-width: 761px) and (max-height: 850px) {
    .feature {
      padding-block: 4.7rem 1.75rem;
    }
    .crest {
      width: 9rem;
      margin-bottom: 0.3rem;
    }
    .meta {
      margin-top: 0.8rem;
      font-size: 0.87rem;
    }
    .information p {
      font-size: 1rem;
      margin-top: 0.35rem;
    }
    .commands {
      margin-top: 1.2rem;
    }
    .motion {
      bottom: 1.8rem;
    }
  }
  @media (max-width: 760px) {
    .feature {
      align-items: flex-end;
      min-height: clamp(395px, 52svh, 510px);
      padding: 11rem var(--gutter) 1.7rem;
    }
    .picture :is(video, img) {
      height: 77%;
      object-position: 69% 50%;
    }
    .picture::after {
      background:
        linear-gradient(0deg, var(--launch) 23%, rgba(7, 13, 18, 0.78) 41%, transparent 67%),
        linear-gradient(90deg, #06101866, transparent 85%),
        linear-gradient(180deg, #061017eb, transparent 30%);
    }
    .picture .combat {
      left: 50%;
      width: 205cqh;
    }
    .information {
      max-width: 100%;
    }
    .crest {
      display: none;
    }
    .meta {
      margin-top: 0.65rem;
      font-size: 0.8rem;
    }
    .information p {
      font-size: 0.93rem;
      margin-top: 0.4rem;
      line-height: 1.45;
      max-width: 41ch;
    }
    .commands {
      gap: 0.55rem;
      margin-top: 1.15rem;
    }
    .feature .commands .action,
    .commands :global(.round) {
      height: 43px;
      font-size: 0.91rem;
    }
    .commands .action.primary {
      min-width: min(31vw, 8rem);
    }
    .commands :global(.round) {
      width: 43px;
    }
    .commands .action.ghost {
      padding-inline: 0.65rem;
    }
    .motion {
      bottom: auto;
      top: calc(50% - 1.7rem);
      width: 35px;
      height: 35px;
    }
    .game-extra {
      margin-top: 2rem;
    }
    .places {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      row-gap: 1.3rem;
    }
    .places span {
      font-size: 0.82rem;
    }
    .places span :global(svg) {
      display: none;
    }
    .shortcuts {
      gap: 1.2rem;
    }
    h3 {
      font-size: 1.02rem;
    }
  }
</style>
