<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { page } from '$app/stores'
  import { onMount } from 'svelte'
  import { club } from '$lib/games/client.svelte'
  import { level, weekAt } from '$lib/games/platform'
  import type { Game } from '$lib/games/catalog'
  import PlayerCard from './PlayerCard.svelte'
  import Activity from './Activity.svelte'
  import Profile from './Profile.svelte'
  import Friends from './Friends.svelte'
  import Chat from './Chat.svelte'
  import Boards from './Boards.svelte'
  import Masthead from '../Masthead.svelte'
  import Icon from '../Icon.svelte'
  import GameList from '../GameList.svelte'
  let { games }: { games: Game[] } = $props()
  const fr = $derived($locale === 'fr')
  const model = club()
  const data = $derived(model.dashboard)
  let week = $state<ReturnType<typeof weekAt>>()
  onMount(() => {
    week = weekAt(new Date())
  })
  const selection = $derived(
    week?.targets.flatMap((id) => games.filter((game) => game.id === id)) ?? [],
  )
  const tabs = $derived({
    profile: data ? ['Profil', 'Profile'] : ['Cette semaine', 'This week'],
    friends: ['Amis', 'Friends'],
    chat: ['Messages', 'Messages'],
    activity: ['Activité', 'Activity'],
    boards: ['Classements', 'Leaderboards'],
  })
  let chosen = $state('')
  let peer = $state('')
  const query = $derived($page.url.searchParams.get('tab') ?? '')
  $effect(() => {
    if (query) chosen = ''
  })
  const tab = $derived(chosen || (Object.hasOwn(tabs, query) ? query : 'profile'))
  const guestTitles = $derived({
    profile: fr ? 'Rejoins le Club' : 'Join the Club',
    friends: fr ? 'Retrouve tes amis' : 'Find your friends',
    chat: fr ? 'Tes messages' : 'Your messages',
    activity: fr ? 'Activité des amis' : 'Friend activity',
    boards: fr ? 'Le Club' : 'The Club',
  })
  const guestCopy = $derived({
    profile: fr
      ? 'Défie tes amis, partage ta progression et joue pour le trophée de la semaine.'
      : 'Challenge friends, share your progress and play for this week’s trophy.',
    friends: fr
      ? 'Connecte-toi pour échanger ton code ami et inviter un joueur à un duel privé.'
      : 'Sign in to share your friend code and invite someone to a private duel.',
    chat: fr
      ? 'Connecte-toi pour retrouver tes conversations privées et tes groupes.'
      : 'Sign in to open your private conversations and groups.',
    activity: fr
      ? 'Connecte-toi pour comparer tes succès avec ceux de tes amis.'
      : 'Sign in to compare your achievements with friends.',
    boards: fr
      ? 'Retrouve les joueurs les plus actifs du Club ce mois-ci et depuis le début.'
      : 'Meet the most active Club players this month and across all seasons.',
  })
  const guestTab = $derived(tab as keyof typeof guestCopy)
  function chat(code: string) {
    chosen = 'chat'
    peer = code
  }
</script>

<Masthead art="club" title={data?.me.alias ?? guestTitles[guestTab]}>
  {#if data}
    <p>{fr ? 'Niveau' : 'Level'} {level(data.me.xp)} · <b>{data.me.xp} XP</b></p>
    <progress max="250" value={data.me.xp % 250} aria-label={fr ? 'Niveau suivant' : 'Next level'}
    ></progress>
    <small
      >{250 - (data.me.xp % 250)} XP {fr
        ? 'avant le prochain niveau'
        : 'until the next level'}</small
    >
  {:else}
    <p>{guestCopy[guestTab]}</p>
    {#if !model.user && !model.pending}
      <a class="action primary" href={$link('/hunter')}
        ><Icon name="user" size={18} />{fr
          ? 'Se connecter avec Hunter ID'
          : 'Sign in with Hunter ID'}</a
      >
    {:else if model.pending}
      <p class="note" role="status">{fr ? 'Connexion au Club…' : 'Connecting to Club…'}</p>
    {/if}
  {/if}
</Masthead>
<div class="deck club-ui">
  <nav class="switch" aria-label={fr ? 'Communauté' : 'Community'}>
    {#each Object.entries(tabs) as [key, title] (key)}
      <button aria-pressed={tab === key} onclick={() => (chosen = key)}
        >{title[fr ? 0 : 1]}
        {#if key === 'friends' && data?.friends.some((f) => f.state === 'received')}<i></i>{/if}
        {#if key === 'chat' && data?.friends.some((f) => f.unread)}<i></i>{/if}
      </button>
    {/each}
  </nav>
  {#if tab === 'boards'}<Boards />
  {:else if data}
    {#if tab === 'friends'}<Friends {data} {games} {chat} />
    {:else if tab === 'chat'}<Chat {data} initial={peer} />
    {:else if tab === 'activity'}<Activity {data} {games} />
    {:else}<PlayerCard me={data.me} {games} /><Profile {data} {games} />{/if}
  {:else if week}
    <div class="challenge">
      <div>
        <h2>{fr ? 'Défi de la semaine' : 'Weekly challenge'}</h2>
        <p class="note">
          {fr
            ? 'Avec ton Hunter ID, joue une minute à chacun de ces trois jeux pour remporter le trophée.'
            : 'Sign in with Hunter ID and play each of these three games for one minute to earn the trophy.'}
        </p>
        <strong>+100 XP</strong>
        <small
          >{fr ? 'Fin le' : 'Ends'}
          {new Date(week.end).toLocaleDateString($locale, {
            day: 'numeric',
            month: 'long',
            timeZone: 'UTC',
          })} · 00:00 UTC</small
        >
      </div>
      <GameList games={selection} />
    </div>
  {/if}
</div>

<style>
  nav.switch {
    margin-bottom: 1.75rem;
    border-bottom: 1px solid var(--stroke);
    font-size: 1rem;
  }
  i {
    display: inline-block;
    width: 6px;
    height: 6px;
    background: var(--accent);
    border-radius: 50%;
    vertical-align: middle;
  }
  .challenge {
    display: flex;
    align-items: center;
    gap: clamp(2rem, 7vw, 10rem);
  }
  .challenge > div {
    max-width: min(35%, 28rem);
  }
  .challenge :global(ul) {
    margin: 0;
    padding-inline: 0.25rem;
    flex: 1;
  }
  .challenge :global(li) {
    flex-basis: min(clamp(143px, 13.3vw, 239px), calc((100% - 2 * clamp(13px, 1.4vw, 25px)) / 3));
  }
  .challenge strong,
  b {
    color: var(--accent);
  }
  .challenge strong {
    margin-right: 1rem;
  }
  .challenge small {
    display: inline-block;
  }
  progress {
    display: block;
    width: min(100%, 24rem);
    height: 7px;
    background: #34444b;
    border: 0;
    border-radius: 4px;
    overflow: hidden;
    accent-color: var(--accent);
    margin: 0.65rem 0;
  }
  progress::-webkit-progress-bar {
    background: #34444b;
  }
  progress::-webkit-progress-value {
    background: var(--accent);
  }
  @media (max-width: 760px) {
    .deck.club-ui nav.switch {
      gap: 0.65rem;
      overflow-x: auto;
      flex-wrap: nowrap;
      white-space: nowrap;
      scrollbar-width: none;
      margin-bottom: 1.2rem;
    }
    .challenge {
      display: block;
    }
    .challenge > div {
      max-width: 100%;
      margin-bottom: 1rem;
    }
    .challenge :global(ul) {
      margin-inline: calc(-1 * var(--gutter));
      padding-inline: var(--gutter);
    }
    .challenge :global(li) {
      flex-basis: calc((100% - 26px) / 3);
    }
  }
  @media (max-width: 360px) {
    .deck.club-ui nav.switch {
      font-size: 0.73rem;
      gap: 0.45rem;
    }
  }
</style>
