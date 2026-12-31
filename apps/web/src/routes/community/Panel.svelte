<script lang="ts">
  import { untrack } from 'svelte'
  import { page } from '$app/state'
  import { link, locale, t } from '$lib/i18n'
  import { SOCIAL_PROFILES } from '$lib/seo/social'
  import { catalogue } from '$lib/games/catalog'
  import { foldSearch } from '@black-whale/archive/search/text'
  import { favorites } from '../theories/favorites'
  import type { PageData } from './$types'
  import type { Write } from './types'
  import { place, type Room } from './rooms'
  import Icon from './Icon.svelte'
  import People from './People.svelte'
  import Story from './Story.svelte'
  import FilmCard from './FilmCard.svelte'
  import Board from './Board.svelte'
  let {
    data,
    room,
    travel,
    write,
  }: { data: PageData; room: Room; travel: (r: Room) => void; write: Write } = $props()
  let query = $state('')
  let search = $state(false)
  let tab = $state<'feed' | 'following' | 'saved'>('feed')
  let extra = $state<'networks' | 'calendar' | 'forum' | null>(
    untrack(() =>
      room === 'home' && page.url.searchParams.get('salon') === 'networks' ? 'networks' : null,
    ),
  )
  let count = $state(12)
  const fr = $derived($locale === 'fr')
  const buttons = $derived([
    { id: 'feed', label: fr ? 'À la une' : 'Featured' },
    { id: 'following', label: fr ? 'Abonnements' : 'Following' },
    { id: 'saved', label: fr ? 'Favoris' : 'Saved' },
  ] as const)
  const actions = $derived([
    { id: 'calendar', label: fr ? 'Événements' : 'Events' },
    { id: 'networks', label: fr ? 'Réseaux et RSS' : 'Social and RSS' },
  ] as const)
  const title = $derived(
    actions.find((a) => a.id === extra)?.label ??
      (extra === 'forum' || room === 'forum'
        ? place('forum')[$locale]
        : room === 'home'
          ? fr
            ? 'Fil de bord'
            : 'On board'
          : place(room)[$locale]),
  )
  const filtering = $derived(foldSearch(query))
  const screening = $derived(data.films.filter((f) => matches([f.title, f.genre, f.synopsis])))
  const accounts = $derived(new Set(data.creators.filter((c) => c.following).map((c) => c.id)))
  const articles = $derived(
    data.theories.filter((item) => {
      if (tab === 'following' && !item.following && !accounts.has(item.creator)) return false
      if (tab === 'saved' && !$favorites.includes(item.id)) return false
      return matches([item.title, item.author, item.summary, item.topic, String(item.chapter)])
    }),
  )
  const games = $derived(
    catalogue($t.tour.modes, $locale, data.chapter).filter((g) =>
      matches([g.title, g.description]),
    ),
  )
  const subject = $derived(room === 'home' || room === 'theories')
  const offline = $derived(data.offline)
  const suffix = $derived(data.suffix)
  const home = $derived(room === 'home' && tab === 'feed')
  const searchLabel = $derived(fr ? 'Rechercher' : 'Search')
  const chatLabel = $derived(fr ? 'Discuter' : 'Discuss')
  function matches(parts: string[]) {
    return foldSearch(parts.join(' ')).includes(filtering)
  }
  export function reset() {
    view(null)
    tab = 'feed'
    count = 12
  }
  function view(id: typeof extra) {
    extra = id === extra ? null : id
    query = ''
    search = false
  }
</script>

<aside>
  <header>
    {#if extra}<button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => view(null)}
        ><Icon name="close" /></button
      >{/if}
    <h2>{title}</h2>
    {#if !extra && room !== 'forum'}<button
        aria-label={searchLabel}
        title={searchLabel}
        aria-pressed={search}
        onclick={() => {
          search = !search
          query = ''
        }}><Icon name="search" /></button
      >{/if}
    {#each actions as action (action.id)}
      <button
        title={action.label}
        aria-label={action.label}
        aria-pressed={extra === action.id}
        onclick={() => view(action.id)}><Icon name={action.id} /></button
      >
    {/each}
  </header>
  {#if search}<input
      type="search"
      aria-label={searchLabel}
      placeholder={searchLabel + '…'}
      bind:value={query}
    />{/if}
  {#if subject && !extra}
    <nav>
      {#each buttons as b (b.id)}
        <button
          aria-pressed={tab === b.id}
          onclick={() => {
            tab = b.id
            count = 12
          }}>{b.label}</button
        >
      {/each}
    </nav>
  {/if}
  {#key extra + ':' + tab + query}
    <div class="scroll">
      {#if extra === 'networks'}
        <p>
          {fr
            ? 'Ta limite de lecture ne s’applique pas aux réseaux externes.'
            : 'Your chapter limit does not apply on external platforms.'}
        </p>
        {#each SOCIAL_PROFILES as channel (channel.network)}
          <a class="row" href={channel.url} rel="me external"
            ><strong>{channel.network}</strong>{channel.handle} <Icon name="external" /></a
          >
        {/each}
        <a class="row" href={$link('/tiktok')}
          >{fr ? 'Vidéos TikTok' : 'TikTok videos'}<Icon name="arrow" /></a
        >
        <a class="row" href={$link('/shorts')}>Shorts <Icon name="arrow" /></a>
        <a class="row" data-sveltekit-reload href={$link('/cinema.rss')}
          >RSS · {place('cinema')[$locale]}<Icon name="arrow" /></a
        >
        <a class="row" data-sveltekit-reload href={$link('/theories/feed.xml')}
          >RSS · {place('theories')[$locale]}<Icon name="arrow" /></a
        >
      {:else if room === 'forum' || extra}
        <Board {data} {room} {write} events={extra === 'calendar'} />
      {:else if room === 'creators'}
        <a class="row" href={$link('/theories/community' + suffix)}
          >{fr ? 'Visiter la galerie 3D' : 'Visit the 3D gallery'} <Icon name="arrow" /></a
        >
        <People creators={data.creators} {write} {query} {suffix} {offline} />
      {:else if room === 'games'}
        <a class="row" href={$link('/tour/modes?view=community&tab=friends')}
          >{fr ? 'Mes amis et groupes' : 'Friends and groups'} <Icon name="creators" /></a
        >
        {#each games as game (game.id)}
          <a class="game" href={$link(game.href)}
            ><strong>{game.title}</strong>
            <p>{game.description}</p></a
          >
        {:else}<p>{fr ? 'Aucun jeu trouvé.' : 'No games found.'}</p>{/each}
      {:else if room === 'cinema'}
        <a class="row" href={$link('/cinema')}
          >{fr ? 'Tout le cinéma' : 'Cinema library'} <Icon name="arrow" /></a
        >
        {#each screening as film, i (film.id)}<FilmCard {film} feature={i === 0} />{:else}<p>
            {fr
              ? 'Aucun film disponible pour cette recherche et ce chapitre.'
              : 'No films available for this search and chapter.'}
          </p>{/each}
        <a class="row" href={$link('/shorts')}>Shorts <Icon name="arrow" /></a>
      {:else}
        {#if home && screening.length}
          <div class="kicker">
            <Icon name="cinema" size={15} />{fr ? 'À l’affiche' : 'Now showing'}<button
              onclick={() => travel('cinema')}
              >{fr ? 'Tout voir' : 'See all'} <Icon name="arrow" size={13} /></button
            >
          </div>
          <FilmCard film={screening[0]} feature />
        {/if}
        {#if home && !filtering && data.posts[0]}
          {@const post = data.posts[0]}
          <button class="recent" onclick={() => travel('forum')}
            ><Icon name="forum" /><span><strong>{post.author}</strong> · {post.body}</span></button
          >
        {/if}
        {#if offline}<p>
            {fr
              ? 'Votes et abonnements momentanément indisponibles.'
              : 'Votes and follows are temporarily unavailable.'}
          </p>{/if}
        {#if articles.length}
          <div class="kicker">
            <Icon name="theories" size={16} />{fr ? 'Théories de fans' : 'Fan theories'}
            {#if home}<button onclick={() => travel('theories')}
                >{fr ? 'Tout voir' : 'See all'} <Icon name="arrow" size={13} /></button
              >{/if}
          </div>
        {/if}
        {#each articles.slice(0, count) as item, i (item.edition)}
          <Story {item} {write} {suffix} {offline} />
          {#if home && i === 0 && !filtering}
            <div class="kicker">
              <Icon name="creators" size={16} />{fr
                ? 'Créateurs à suivre'
                : 'Featured creators'}<button onclick={() => travel('creators')}
                >{fr ? 'Tout voir' : 'See all'} <Icon name="arrow" size={13} /></button
              >
            </div>
            <People creators={data.creators} short {write} {query} {suffix} {offline} />
          {/if}
          {#if home && i > 0 && i % 3 === 0 && screening[i / 3]}<FilmCard
              film={screening[i / 3]}
            />{/if}
        {:else}
          {#if !filtering && tab === 'following'}
            <p>
              {fr
                ? 'Suis un créateur ou une théorie pour retrouver ses publications ici.'
                : 'Follow a creator or theory to see their posts here.'}
            </p>
            <People creators={data.creators} short {write} {query} {suffix} {offline} />
          {:else if !filtering && tab === 'saved'}
            <p>
              {fr
                ? 'Utilise le signet sur une théorie pour la retrouver ici.'
                : 'Bookmark a theory to find it here.'}
            </p>
          {:else}<p>
              {fr ? 'Aucune théorie pour cette sélection.' : 'No theories match this selection.'}
            </p>{/if}
        {/each}
        {#if articles.length > count}<button class="row" onclick={() => (count += 12)}
            >{fr ? 'Voir plus' : 'Show more'} <Icon name="plus" /></button
          >{/if}
        <a class="row" href={$link('/theories' + suffix)}
          >{fr ? 'Toutes les théories' : 'All theories'} <Icon name="arrow" /></a
        >
      {/if}
    </div>
  {/key}
  {#if !extra && room !== 'forum'}<footer>
      <button onclick={() => view('forum')}
        ><Icon name="forum" />{chatLabel} · {room === 'home'
          ? fr
            ? 'Grand salon'
            : 'Grand lounge'
          : place(room)[$locale]}</button
      >
      <small>Ch. {data.chapter}</small>
    </footer>{/if}
</aside>

<style>
  aside {
    --hair: #152f361c;
    --muted: #667579;
    --teal: #165f5c;
    --pad: clamp(18px, 1.8vw, 30px);
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
    background: #f8f6f0;
    color: #142e36;
    position: relative;
  }
  header,
  nav,
  header button,
  .kicker,
  .kicker button,
  .row,
  footer,
  footer button,
  .recent {
    display: flex;
    align-items: center;
  }
  header {
    gap: 4px;
    padding: 20px calc(var(--pad) - 5px) 13px var(--pad);
  }
  h2 {
    flex: 1;
    font:
      500 29px/1.2 Georgia,
      serif;
    letter-spacing: -0.7px;
  }
  header button {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    justify-content: center;
  }
  header button:hover,
  header button[aria-pressed='true'] {
    background: #e2e8e2;
    color: var(--teal);
  }
  input {
    margin: 0 var(--pad) 8px;
    padding: 9px 13px;
    background: #fff9;
    border: 1px solid var(--hair);
    border-radius: 8px;
    font-size: 15px;
  }
  nav {
    margin: 0 var(--pad);
    border-bottom: 1px solid var(--hair);
    gap: 22px;
  }
  nav button {
    border-bottom: 2px solid transparent;
    padding: 8px 0 12px;
    color: var(--muted);
    font-size: 13px;
    font-weight: 580;
  }
  nav button[aria-pressed='true'] {
    border-color: var(--teal);
    color: var(--teal);
  }
  .scroll {
    overflow: auto;
    scrollbar-width: thin;
    scrollbar-color: #2338493b transparent;
    flex: 1;
    padding: 0 var(--pad) 24px;
  }
  .kicker {
    gap: 7px;
    letter-spacing: 1.55px;
    color: #667073;
    font-weight: 650;
    font-size: 10px;
    text-transform: uppercase;
    margin-top: 19px;
  }
  .kicker:first-child {
    margin-bottom: 11px;
  }
  .kicker button {
    margin-left: auto;
    gap: 4px;
    text-transform: none;
    font-weight: 550;
    letter-spacing: 0;
    font-size: 12px;
    color: var(--teal);
  }
  .row,
  .game,
  .recent {
    width: 100%;
    border-bottom: 1px solid var(--hair);
    padding: 16px 0;
    font-size: 14px;
    justify-content: space-between;
  }
  .game {
    display: block;
  }
  .game:hover strong,
  .row:hover,
  .kicker button:hover {
    text-decoration: underline;
  }
  .recent {
    gap: 8px;
    color: var(--teal);
    text-align: left;
  }
  .recent span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  p {
    margin: 13px 0;
    color: var(--muted);
    font-size: 14px;
    line-height: 1.5;
  }
  footer {
    justify-content: space-between;
    gap: 10px;
    padding: 13px var(--pad);
    border-top: 1px solid var(--hair);
    background: #f8f6f0;
  }
  footer button {
    background: #155a58;
    color: white;
    border-radius: 10px;
    padding: 12px 16px;
    justify-content: center;
    gap: 9px;
    font-size: 14px;
    font-weight: 550;
    flex: 1;
  }
  footer button:hover {
    background: #104744;
  }
  footer small {
    font-size: 11px;
    color: var(--muted);
  }
  aside :global(.avatar) {
    display: grid;
    place-items: center;
    flex: none;
    width: 39px;
    height: 39px;
    background: #d7e6e2;
    color: #1b625b;
    border: 1px solid #18514e20;
    border-radius: 50%;
    font:
      600 13px Georgia,
      serif;
    letter-spacing: 0.3px;
  }
  aside :global(section:nth-child(even) .avatar) {
    background: #f2dfcd;
    color: #8e5032;
  }
  @media (max-width: 950px) {
    header {
      padding-top: 14px;
      padding-bottom: 7px;
    }
    h2 {
      font-size: 26px;
    }
    input {
      font-size: 16px;
    }
    .scroll {
      overflow: visible;
    }
    footer {
      position: sticky;
      bottom: 0;
      padding-block: 9px;
      z-index: 1;
      order: 1;
    }
    nav {
      gap: 20px;
    }
    .scroll {
      order: 2;
    }
    footer button {
      padding: 9px 14px;
    }
    footer {
      position: static;
      border-top: none;
      padding-bottom: 0;
    }
  }
</style>
