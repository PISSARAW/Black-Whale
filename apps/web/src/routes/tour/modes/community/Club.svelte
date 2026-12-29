<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { page } from '$app/stores'
  import { club } from '$lib/games/client.svelte'
  import type { Game } from '$lib/games/catalog'
  import Profile from './Profile.svelte'
  import Friends from './Friends.svelte'
  import Chat from './Chat.svelte'
  import Boards from './Boards.svelte'
  let { games }: { games: Game[] } = $props()
  const fr = $derived($locale === 'fr')
  const model = club()
  const data = $derived(model.dashboard)
  const tabs = {
    profile: ['Profil', 'Profile'],
    friends: ['Amis', 'Friends'],
    chat: ['Messages', 'Messages'],
    boards: ['Classements', 'Leaderboards'],
  }
  let chosen = $state('')
  let peer = $state('')
  const tab = $derived(
    chosen || ($page.url.searchParams.get('tab') === 'friends' ? 'friends' : 'profile'),
  )
  function chat(code: string) {
    chosen = 'chat'
    peer = code
  }
</script>

<div class="club-ui">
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
    {:else}<Profile {data} {games} />{/if}
  {:else if model.pending}
    <p class="note">{fr ? 'Connexion au Club…' : 'Connecting to Club…'}</p>
  {:else if !model.user}
    <div class="guest">
      <div>
        <h2>{fr ? 'Rejoins le Club' : 'Join the Club'}</h2>
        <p class="note">
          {fr
            ? 'Retrouve tes parties sur un autre appareil, défie tes amis et participe au classement avec ton Hunter ID.'
            : 'Continue on another device, challenge friends and enter the leaderboards with Hunter ID.'}
        </p>
        <a class="action primary" href={$link('/hunter')}
          >{fr ? 'Se connecter avec Hunter ID' : 'Sign in with Hunter ID'}</a
        >
      </div>
      <img src="/voyage/la-traversee-affiche.webp" alt="" />
    </div>
  {/if}
</div>

<style>
  nav {
    margin-bottom: 2.1rem;
    border-bottom: 1px solid var(--stroke);
  }
  i {
    display: inline-block;
    width: 6px;
    height: 6px;
    background: var(--accent);
    border-radius: 50%;
    vertical-align: middle;
  }
  .guest {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 2rem;
  }
  .guest img {
    width: 100%;
    max-height: 300px;
    object-fit: cover;
    border-radius: 6px;
  }
  .guest .note {
    max-width: 42ch;
    margin: 1rem 0 1.5rem;
  }
  @media (max-width: 640px) {
    .guest {
      grid-template-columns: 1fr;
    }
    .guest img {
      grid-row: 1;
    }
  }
</style>
