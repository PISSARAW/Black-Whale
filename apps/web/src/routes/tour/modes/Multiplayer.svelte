<script lang="ts">
  import { onMount } from 'svelte'
  import { goto } from '$app/navigation'
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import { rankingCredential } from '$lib/fighting/career/ranking'
  import type { SeasonEntry } from '$lib/server/clashSeasons'
  import { invitationPath } from './invitation'
  import Competition from './Competition.svelte'
  import Icon from './Icon.svelte'
  import Masthead from './Masthead.svelte'
  import GameName from './GameName.svelte'
  import type { Game } from '$lib/games/catalog'
  let { games }: { games: Game[] } = $props()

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

<Masthead art="online">
  <h2 class="match" aria-label="Black Whale Clash"><span>Black Whale</span>Clash</h2>
  <p>
    {fr
      ? 'Choisis ton combattant et trouve un adversaire pour une série classée ou amicale.'
      : 'Pick your fighter and find an opponent for a ranked or casual series.'}
  </p>
  <a class="action primary" href={$link('/fighting/pvp/online')}>
    <Icon name="online" size={19} />{fr ? 'Jouer en ligne' : 'Play online'}
  </a>
</Masthead>
<Competition />
<div class="columns deck">
  <div>
    <section class="pane">
      <header>
        <h2>{fr ? 'Duels privés' : 'Private duels'}</h2>
        <a class="text-action" href={$link('/tour/modes?view=community&tab=friends')}>
          {fr ? 'Défier un ami du Club' : 'Challenge a Club friend'}
          <Icon name="arrow" size={16} />
        </a>
      </header>
      <p class="note">
        {fr
          ? 'Choisis un jeu pour créer une invitation à partager.'
          : 'Choose a game to create an invite link.'}
      </p>
      <div class="duels">
        {#each duels as id (id)}
          {@const game = games.find((item) => item.id === id)}
          {#if game}
            <a class="duel" href={$link(game.href + '/pvp')} aria-label={game.title}>
              <img src={'/games/art/' + id + '.svg'} alt="" />
              <span><GameName {game} compact /></span>
              <Icon name="arrow" size={18} />
            </a>
          {/if}
        {/each}
      </div>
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
    font: 700 clamp(5.5rem, 8vw, 9rem)/0.87 var(--font-condensed);
    transform: skewX(-11deg);
    width: fit-content;
    text-transform: uppercase;
    transform-origin: bottom left;
    letter-spacing: -0.045em;
    color: #ffdc6b;
    text-shadow: 0.035em 0.035em #a73d7e;
  }
  .match span {
    display: block;
    color: white;
    text-shadow: none;
    text-align: center;
    letter-spacing: 0.13em;
    font-size: 0.23em;
    line-height: 1.35;
  }
  .columns {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(2rem, 6.6vw, 8rem);
    padding-top: 1.15rem;
  }
  .pane + .pane {
    margin-top: 2rem;
  }
  .pane h2 {
    font-size: clamp(1.33rem, 1.76vw, 2rem);
  }
  .note {
    margin-block: 0.55rem 1rem;
  }
  header,
  .join {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-wrap: wrap;
  }
  header {
    min-height: 36px;
  }
  .duels {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  .duel {
    position: relative;
    display: flex;
    align-items: center;
    overflow: hidden;
    border-radius: 6px;
    isolation: isolate;
    aspect-ratio: 2.32;
    background: #130b26;
    padding-left: 4%;
  }
  .duel:nth-child(2) {
    background: #300e19;
  }
  .duel img {
    position: absolute;
    width: 69%;
    right: -6%;
    top: -4%;
    z-index: -1;
    mask-image: linear-gradient(90deg, transparent 1%, #000 46%);
  }
  .duel span {
    display: block;
    container-type: inline-size;
    width: 49%;
    text-shadow: 1px 2px 3px #020508;
  }
  .duel :global(svg) {
    position: absolute;
    bottom: 0.4rem;
    right: 0.55rem;
    filter: drop-shadow(0 1px 3px black);
  }
  .duel:hover {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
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
  td:first-child {
    font: 600 0.94rem var(--font-mono);
  }
  tr:nth-child(-n + 3) td:first-child {
    color: var(--accent);
  }
  td:last-child {
    font-weight: 700;
  }
  @media (max-width: 885px) {
    .columns {
      grid-template-columns: minmax(0, 1fr);
      gap: 2.5rem;
    }
    .join input {
      font-size: 1rem;
    }
  }
  @media (max-width: 760px) {
    .match {
      font-size: clamp(4rem, 16vw, 5rem);
    }
    .columns {
      padding-top: 0.6rem;
    }
    .duels {
      gap: 0.65rem;
    }
    .duel {
      aspect-ratio: 1.85;
    }
    .duel img {
      width: 77%;
      right: -14%;
    }
    .duel span {
      width: 52%;
    }
    .join input {
      flex: 1 1 8rem;
      padding-inline: 0.65rem;
    }
    .join input::placeholder {
      font-size: 0.82rem;
    }
    .duel :global(svg) {
      bottom: 0.13rem;
      right: 0.22rem;
    }
    .pane header .text-action {
      font-size: 0.78rem;
    }
  }
</style>
