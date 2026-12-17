<script lang="ts">
  import { onMount } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import { standing } from '$lib/arena/career'
  import { contracts, objectiveIds } from '$lib/arena/objectives'
  import { ARENA_PROFILE_KEY, freshArenaProfile, loadArenaProfile } from '$lib/arena/profile'

  let open = $state(false)
  let profile = $state(freshArenaProfile())
  const rank = $derived(standing(profile))
  const fr = $derived($locale === 'fr')
  const lang = $derived(fr ? 0 : 1)

  onMount(() => {
    function refresh() {
      try {
        profile = loadArenaProfile(localStorage)
      } catch {
        profile = freshArenaProfile()
      }
    }
    function sync(event: StorageEvent) {
      if (!event.key || event.key === ARENA_PROFILE_KEY) refresh()
    }
    refresh()
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', refresh)
    }
  })
</script>

<details class="career" bind:open>
  <summary>
    <strong>{fr ? 'Carrière solo' : 'Solo career'}</strong>
    <span>{rank.title[lang]} · {fr ? 'Niveau' : 'Level'} {rank.level}</span>
    <progress max="100" value={rank.xp % 100} aria-label={fr ? 'Niveau suivant' : 'Next level'}
    ></progress>
    <b>{rank.xp % 100}/100 XP</b>
  </summary>
  {#if open}
    <div class="stats">
      <span>{fr ? 'Combats' : 'Bouts'} <b>{profile.bouts}</b></span>
      <span>{fr ? 'Victoires' : 'Wins'} <b>{profile.wins}</b></span>
      <span>{fr ? 'Victoires de suite' : 'Win streak'} <b>{rank.streak}</b></span>
      <span>{fr ? 'Meilleure série' : 'Best streak'} <b>{rank.best}</b></span>
    </div>
    {#if rank.next}
      <p>
        {fr ? 'Prochain titre' : 'Next title'} · {rank.next[lang]} — {fr ? 'niveau' : 'level'}
        {rank.nextLevel}
      </p>
    {/if}
    <strong>{fr ? 'Médailles' : 'Medals'} · {rank.cleared.length}/{objectiveIds.length}</strong>
    <div class="trials">
      {#each objectiveIds as id (id)}
        {@const won = rank.cleared.includes(id)}
        <a class:won href={$link('/arena?objective=' + id)} data-sveltekit-reload>
          {contracts[id].title[lang]}
          <span>{won ? (fr ? '✓ Réussi' : '✓ Cleared') : fr ? 'Jouer →' : 'Play →'}</span>
        </a>
      {/each}
    </div>
    <small
      >{fr
        ? '10 XP par combat terminé, +15 par victoire et +25 par nouvelle médaille. Progression enregistrée dans ce navigateur.'
        : '10 XP per completed bout, +15 per win and +25 per new medal. Progress is saved in this browser.'}</small
    >
  {/if}
</details>

<style>
  .career {
    background: #091824;
    border: 1px solid #335164;
    border-radius: 12px;
    color: #d3e6ee;
    padding: 0 1rem;
    margin: 1rem 0;
    font-size: 0.9rem;
  }
  summary {
    cursor: pointer;
    padding: 1rem 0;
  }
  summary span,
  progress,
  summary b {
    margin-left: 1rem;
  }
  progress {
    width: clamp(5rem, 15vw, 12rem);
    height: 0.55rem;
    accent-color: #f7ce80;
    vertical-align: middle;
  }
  b,
  strong,
  .won {
    color: #ffd58b;
  }
  .stats,
  .trials {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: 0.65rem;
    margin: 0.8rem 0;
  }
  a {
    background: #132d40;
    display: flex;
    justify-content: space-between;
    color: #e5f5ff;
    padding: 0.8rem;
    border-radius: 6px;
    text-decoration: none;
  }
  a:hover,
  a:focus-visible {
    outline: 2px solid #ffc96a;
  }
  small {
    display: block;
    margin-bottom: 1rem;
    line-height: 1.55;
  }
  @media (max-width: 640px) {
    summary span {
      display: block;
      margin: 0.5rem 0;
    }
    progress {
      margin: 0;
      width: 50%;
    }
  }
</style>
