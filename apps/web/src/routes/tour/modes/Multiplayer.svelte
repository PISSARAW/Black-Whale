<script lang="ts">
  import { onMount } from 'svelte'
  import { goto } from '$app/navigation'
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import { rankingCredential } from '$lib/fighting/career/ranking'
  import type { SeasonEntry } from '$lib/server/clashSeasons'
  import { invitationPath } from './invitation'
  import Icon from './Icon.svelte'
  import GameIcon from './GameIcon.svelte'

  const duels = ['clash', 'arena'] as const

  const fr = $derived($locale === 'fr')
  const full = $derived($page.data.playable?.fighters === null)
  let invite = $state('')
  let invalid = $state(false)
  let season = $state('')
  let standings = $state<SeasonEntry[]>([])
  let identity = $state('')
  let loading = $state(true)
  let failed = $state(false)
  let expanded = $state(false)
  const controller = new AbortController()

  function join(event: SubmitEvent) {
    event.preventDefault()
    const path = invitationPath(invite, location.origin)
    invalid = !path
    if (!path) return
    invite = ''
    void goto($link(path))
  }

  async function refresh() {
    loading = true
    failed = false
    try {
      const response = await fetch($link('/fighting/profile/api'), {
        signal: controller.signal,
        cache: 'no-store',
      })
      if (!response.ok) throw new Error('Season unavailable')
      const data = await response.json()
      if (!data.available || !Array.isArray(data.entries)) throw new Error('Season unavailable')
      season = data.season
      standings = data.entries
    } catch {
      failed = true
    } finally {
      loading = false
    }
  }
  onMount(() => {
    try {
      identity = rankingCredential(localStorage)?.id ?? ''
    } catch {
      identity = ''
    }
    void refresh()
    return () => controller.abort()
  })
</script>

<section class="match">
  <GameIcon id="clash" size={60} />
  <div>
    <strong>Black Whale Clash</strong>
    <h2>{fr ? 'Trouver un adversaire' : 'Find an opponent'}</h2>
    <p>
      {fr
        ? 'Choisis ton combattant et lance une série classée ou amicale.'
        : 'Pick your fighter and queue for a ranked or casual series.'}
    </p>
  </div>
  <a class="action primary" href={$link('/fighting/pvp/online')}>
    <Icon name="online" size={18} />{fr ? 'Jouer en ligne' : 'Play online'}
  </a>
</section>
<div class="columns">
  <div>
    <section class="pane">
      <h2>{fr ? 'Inviter un ami' : 'Invite a friend'}</h2>
      <p class="note">
        {fr
          ? 'Choisis un jeu pour créer un duel privé et partager son lien.'
          : 'Choose a game to create a private duel and share its link.'}
      </p>
      <a class="text-action" href={$link('/tour/modes?view=community&tab=friends')}>
        {fr ? 'Défier un ami du Club' : 'Challenge a Club friend'}
        <Icon name="arrow" size={16} />
      </a>
      {#each duels as id (id)}
        <a class="duel" href={$link(id === 'clash' ? '/fighting/pvp' : '/arena/pvp')}>
          <GameIcon {id} />
          {id === 'clash' ? 'Black Whale Clash' : fr ? 'Arène' : 'Arena'}
          <Icon name="arrow" size={18} />
        </a>
      {/each}
    </section>
    <form class="pane" onsubmit={join}>
      <h2><label for="invitation">{fr ? 'Rejoindre un duel' : 'Join a duel'}</label></h2>
      <div class="join">
        <input
          id="invitation"
          type="text"
          inputmode="url"
          autocomplete="off"
          spellcheck="false"
          maxlength="512"
          required
          placeholder={fr ? 'Coller le lien d’invitation' : 'Paste an invite link'}
          bind:value={invite}
          oninput={() => (invalid = false)}
          aria-invalid={invalid}
        />
        <button class="action ghost" type="submit">{fr ? 'Rejoindre' : 'Join'}</button>
      </div>
      {#if invalid}
        <p role="alert">
          {fr
            ? 'Colle le lien complet d’un duel Clash ou Arène de ce site.'
            : 'Paste a complete Clash or Arena duel link from this site.'}
        </p>
      {/if}
    </form>
  </div>
  <section class="pane board" aria-busy={loading}>
    <header>
      <h2>{fr ? 'Classement Clash' : 'Clash leaderboard'}</h2>
      <button
        class="round"
        type="button"
        aria-label={fr ? 'Actualiser le classement' : 'Refresh standings'}
        disabled={loading}
        onclick={refresh}><Icon name="refresh" size={17} /></button
      >
    </header>
    {#if loading}
      <p class="note" role="status">{fr ? 'Chargement du classement…' : 'Loading standings…'}</p>
    {:else if failed}
      <p class="note" role="status">
        {fr ? 'Classement momentanément indisponible.' : 'Standings are temporarily unavailable.'}
      </p>
    {:else}
      <p class="note">{fr ? 'Saison' : 'Season'} · {season}</p>
      {#if standings.length}
        <table>
          <thead
            ><tr
              ><th>#</th><th>{fr ? 'Joueur' : 'Player'}</th><th>{fr ? 'V / D' : 'W / L'}</th><th
                >Points</th
              ></tr
            ></thead
          >
          <tbody>
            {#each standings as entry, index (entry.id)}
              {#if expanded || index < 10 || entry.id === identity}
                <tr class:me={entry.id === identity}>
                  <td>{index + 1}</td>
                  <th scope="row"
                    >{entry.name} {entry.id === identity ? (fr ? '(toi)' : '(you)') : ''}</th
                  >
                  <td>{entry.wins} / {entry.losses}</td>
                  <td>{entry.rating}</td>
                </tr>
              {/if}
            {/each}
          </tbody>
        </table>
        {#if standings.length > 10}
          <button type="button" class="text-action" onclick={() => (expanded = !expanded)}
            >{expanded
              ? fr
                ? 'Réduire'
                : 'Show less'
              : fr
                ? 'Voir tout le classement'
                : 'Show all standings'}</button
          >
        {/if}
      {:else}
        <div class="first">
          <h3>{fr ? 'La saison est ouverte' : 'The season is open'}</h3>
          <p class="note">
            {fr
              ? 'Le premier duel terminé entre deux profils inscrits ouvrira le classement.'
              : 'The first completed duel between two registered profiles will open the standings.'}
          </p>
        </div>
      {/if}
    {/if}
    <a
      class="text-action profile"
      href={$link(full ? '/fighting/profile' : '/fighting/pvp/online')}
    >
      {fr ? 'Mon profil PvP' : 'My PvP profile'}
      <Icon name="arrow" size={16} />
    </a>
  </section>
</div>

<style>
  .match {
    display: flex;
    align-items: center;
    gap: 1.3rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid var(--stroke);
  }
  .match div {
    flex: 1;
  }
  strong {
    font-size: 0.84rem;
    color: var(--muted);
  }
  .match h2 {
    font-size: clamp(1.7rem, 2.8vw, 2.35rem);
    margin-block: 0.4rem;
  }
  .match p {
    font-size: 0.93rem;
    color: #cbd1d9;
    line-height: 1.55;
    text-wrap: pretty;
  }
  .columns {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(1.5rem, 5vw, 5rem);
    margin-top: 2rem;
  }
  .pane + .pane {
    margin-top: 2.4rem;
  }
  .pane h2 {
    font-size: 1.3rem;
  }
  .note {
    margin-block: 0.6rem 1rem;
  }
  .duel,
  header,
  .join {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  .duel {
    font-weight: 700;
    border-top: 1px solid var(--stroke);
    padding-block: 0.9rem;
  }
  .duel:last-child {
    padding-bottom: 0;
  }
  .duel :global(svg:last-child) {
    margin-left: auto;
  }
  .duel:hover,
  .me {
    color: var(--accent);
  }
  .join {
    margin-top: 1.25rem;
    flex-wrap: wrap;
  }
  input {
    min-width: 0;
    flex: 1 1 12rem;
    height: 44px;
    padding-inline: 1rem;
    border: 1px solid #ffffff3a;
    background: #06090f;
    border-radius: 5px;
    font-size: 0.9rem;
  }
  [role='alert'] {
    margin-top: 0.75rem;
    color: #ffb09d;
    font-size: 0.9rem;
  }
  header {
    justify-content: space-between;
  }
  header .round {
    width: 36px;
    height: 36px;
  }
  .first {
    margin: 1.6rem 0;
    border-block: 1px solid var(--stroke);
    padding: 0.5rem 0;
  }
  h3 {
    margin-top: 1rem;
    font: 700 1.1rem/1.3 var(--font-sans);
    letter-spacing: -0.02em;
  }
  .profile {
    display: flex;
    margin-top: 1rem;
  }
  table {
    width: 100%;
    font-size: 0.87rem;
    margin: 0.5rem 0 1rem;
  }
  th,
  td {
    padding: 0.8rem 0.35rem;
    text-align: left;
    border-bottom: 1px solid var(--stroke);
  }
  th[scope='row'] {
    overflow-wrap: anywhere;
  }
  thead {
    color: var(--muted);
    font-size: 0.8rem;
  }
  th:last-child,
  td:last-child {
    text-align: right;
  }
  td {
    white-space: nowrap;
  }
  @media (max-width: 830px) {
    .columns {
      grid-template-columns: minmax(0, 1fr);
      gap: 2.5rem;
    }
    .join input {
      font-size: 1rem;
    }
    .match {
      flex-wrap: wrap;
      gap: 1rem;
    }
    .match div {
      min-width: calc(100% - 80px);
    }
  }
  @media (max-width: 520px) {
    .match > :global(svg) {
      display: none;
    }
    .match div {
      min-width: 100%;
    }
  }
</style>
