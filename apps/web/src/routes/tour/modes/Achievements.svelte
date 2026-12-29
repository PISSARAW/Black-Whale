<script lang="ts">
  import { page } from '$app/stores'
  import { link, locale } from '$lib/i18n'
  import type { Game } from '$lib/games/catalog'
  import Icon from './Icon.svelte'
  import Masthead from './Masthead.svelte'
  import Medal from './Medal.svelte'
  type Goal = {
    game: Game
    title: string
    metric: string
    earned?: string
    rarity: number | null
    key: string
    ordinal: number
    target: number
    value: number
    completed: boolean
  }
  let {
    goals: all,
    ready,
    connected,
    signed,
    saving,
    offline,
    associate,
  }: {
    goals: Goal[]
    ready: boolean
    connected: boolean
    signed: boolean
    saving: boolean
    offline: boolean
    associate: () => void
  } = $props()
  const fr = $derived($locale === 'fr')
  let pick = $state('')
  const requested = $derived($page.url.searchParams.get('game'))
  $effect(() => {
    if (requested && titles.some((g) => g.id === requested)) pick = requested
  })
  const titles = $derived([...new Map(all.map(({ game }) => [game.id, game])).values()])
  const goals = $derived(all.filter((item) => !pick || item.game.id === pick))
  const completed = $derived(goals.filter((goal) => goal.completed).length)
  const tabs = $derived([
    fr ? 'Tous' : 'All',
    fr ? 'À débloquer' : 'Locked',
    fr ? 'Débloqués' : 'Unlocked',
  ])
  let filter = $state(0)
  const visible = $derived(
    goals
      .filter((goal) => filter === 0 || goal.completed === (filter === 2))
      .sort(
        (a, b) =>
          Number(b.completed) - Number(a.completed) ||
          (b.earned ?? '').localeCompare(a.earned ?? '') ||
          b.value / b.target - a.value / a.target ||
          a.ordinal - b.ordinal,
      ),
  )
</script>

<Masthead art="achievements" title={fr ? 'Mes succès' : 'My achievements'}>
  <div class="score">
    {#if ready}
      <p>
        <b>{completed} / {goals.length}</b>
        {fr ? 'débloqués' : 'unlocked'}
      </p>
      <progress
        value={completed}
        max={goals.length}
        aria-label={fr ? 'Succès débloqués' : 'Achievements unlocked'}
      ></progress>
    {/if}
  </div>
</Masthead>
<div class="deck">
  <div class="filters">
    <nav aria-label={fr ? 'Filtrer les succès' : 'Filter achievements'}>
      {#each tabs as tab, index (tab)}
        <button onclick={() => (filter = index)} aria-pressed={filter === index}
          >{tab}
          <small>{[goals.length, goals.length - completed, completed][index]}</small>
        </button>
      {/each}
    </nav>
    <select aria-label={fr ? 'Filtrer par jeu' : 'Filter by game'} bind:value={pick}>
      <option value="">{fr ? 'Tous les jeux' : 'All games'}</option>
      {#each titles as game (game.id)}
        {@const entries = all.filter((item) => item.game.id === game.id)}
        <option value={game.id}
          >{game.title} · {entries.filter((item) => item.completed).length}/{entries.length}</option
        >
      {/each}
    </select>
  </div>
  {#if signed}
    <div class="account">
      <span role="status"
        >{offline
          ? fr
            ? 'Synchronisation interrompue'
            : 'Sync interrupted'
          : saving
            ? fr
              ? 'Synchronisation…'
              : 'Syncing…'
            : connected
              ? fr
                ? 'Succès synchronisés avec ton Hunter ID'
                : 'Achievements synced to your Hunter ID'
              : fr
                ? 'Ajoute les succès de jeu de ce navigateur à ton compte. Le temps de jeu est vérifié séparément.'
                : 'Add gameplay achievements from this browser to your account. Playtime is verified separately.'}</span
      >
      <button class="text-action" disabled={saving} onclick={associate}>
        {connected
          ? fr
            ? 'Suspendre'
            : 'Pause'
          : fr
            ? 'Synchroniser mes succès'
            : 'Sync my achievements'}
      </button>
    </div>
  {/if}
  <div class="goals">
    {#each visible as goal (goal.key)}
      <a href={$link(goal.game.href)} class:completed={goal.completed}>
        <Medal metric={goal.metric} earned={goal.completed} />
        <div>
          <span>{goal.game.title} · {String(goal.ordinal).padStart(2, '0')}</span>
          <h3>{goal.title}</h3>
          <div class="level">
            <i><i style:width={(100 * goal.value) / goal.target + '%'}></i></i>
            <strong>{goal.value} / {goal.target}</strong>
          </div>
          {#if goal.earned || goal.rarity !== null}
            <div class="detail">
              {#if goal.earned}<time datetime={goal.earned}
                  >{new Date(goal.earned).toLocaleDateString($locale, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}</time
                >{/if}
              {#if goal.rarity !== null}<span class:rare={goal.rarity < 10}
                  >{goal.rarity.toLocaleString($locale)} % {fr ? 'des joueurs' : 'of players'}</span
                >{/if}
            </div>
          {/if}
        </div>
        <span
          class="status"
          role="img"
          aria-label={goal.completed
            ? fr
              ? 'Débloqué'
              : 'Unlocked'
            : fr
              ? 'Verrouillé'
              : 'Locked'}
        >
          <Icon name={goal.completed ? 'check' : 'lock'} size={16} />
        </span>
      </a>
    {/each}
  </div>
  {#if !visible.length && ready}
    <div class="empty">
      {filter === 2
        ? fr
          ? 'Aucun succès débloqué pour le moment.'
          : 'No achievements unlocked yet.'
        : fr
          ? 'Tu as débloqué tous les succès disponibles.'
          : 'All available achievements unlocked.'}
      <button class="text-action" onclick={() => (filter = 0)}
        >{fr ? 'Voir tous les succès' : 'View all achievements'}</button
      >
    </div>
  {/if}
  <p class="note">
    {fr
      ? 'La rareté correspond à la part des joueurs du jeu qui ont débloqué ce succès avec leur Hunter ID. Les dates indiquent le premier enregistrement.'
      : 'Rarity is the share of players of this game who unlocked the achievement with their Hunter ID. Dates show when it was first recorded.'}
  </p>
</div>

<style>
  .detail,
  .filters,
  .account {
    display: flex;
    align-items: center;
    gap: 0.45rem 1rem;
    flex-wrap: wrap;
  }
  .detail {
    font-size: 0.77rem;
    color: var(--muted);
    margin-top: 0.45rem;
  }
  .rare {
    color: var(--accent);
  }
  .filters,
  .account {
    justify-content: space-between;
  }
  .filters {
    border-bottom: 1px solid var(--stroke);
    padding: 0.4rem 0 0;
  }
  .filters nav {
    margin: 0;
    border: 0;
  }
  select {
    max-width: 100%;
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--stroke);
    background: #15232f;
    border-radius: 4px;
    color: #eff3f9;
    font-size: 0.88rem;
  }
  .account {
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--stroke);
  }
  .account button {
    padding: 0;
    font-size: 0.85rem;
  }
  @media (max-width: 760px) {
    .filters {
      padding-bottom: 0.8rem;
    }
    select {
      width: 100%;
    }
  }
  .score {
    min-height: 4rem;
    max-width: min(100%, 26rem);
  }
  .score b {
    font-size: 1.32rem;
    color: var(--accent);
    margin-right: 0.45rem;
    font-variant-numeric: tabular-nums;
  }
  progress {
    display: block;
    height: 8px;
    width: 100%;
    margin-top: 0.8rem;
    border: 0;
    border-radius: 4px;
    overflow: hidden;
    background: #34444b;
    accent-color: var(--accent);
  }
  progress::-webkit-progress-bar {
    background: #34444b;
  }
  progress::-webkit-progress-value {
    background: var(--accent);
  }
  nav {
    display: flex;
    gap: clamp(1.3rem, 3vw, 3rem);
    border-bottom: 1px solid var(--stroke);
    margin-bottom: 0.55rem;
  }
  button {
    font-weight: 650;
    font-size: 1rem;
    padding: 0.85rem 0;
    color: var(--muted);
    border-bottom: 2px solid transparent;
  }
  [aria-pressed='true'] {
    color: white;
    border-color: var(--accent);
  }
  button:hover {
    color: white;
  }
  small {
    font-size: 0.8rem;
    margin-left: 0.45rem;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  .goals {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    column-gap: clamp(1.6rem, 3.8vw, 5rem);
    margin-bottom: 1.5rem;
  }
  .goals a {
    display: flex;
    align-items: center;
    gap: clamp(0.65rem, 1.3vw, 1.4rem);
    padding: 1.4rem 0;
    border-bottom: 1px solid var(--stroke);
  }
  .goals a > div {
    flex: 1;
  }
  h3 {
    font: 650 clamp(0.96rem, 1.17vw, 1.3rem)/1.3 var(--font-sans);
    letter-spacing: -0.02em;
    margin: 0.2rem 0 0.45rem;
    text-wrap: pretty;
  }
  .goals a:hover h3,
  .completed .status,
  .completed strong {
    color: var(--accent);
  }
  .level {
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }
  .level i {
    display: block;
    height: 4px;
    border-radius: 2px;
  }
  .level > i {
    background: #2b3843;
    width: min(60%, 11rem);
  }
  .level i i {
    background: var(--accent);
  }
  span,
  strong {
    color: var(--muted);
    font-size: 0.8rem;
    font-weight: 550;
  }
  .status {
    color: #8192a1;
  }
  @media (max-width: 1100px) {
    .goals {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 760px) {
    .goals {
      grid-template-columns: minmax(0, 1fr);
    }
    .goals a {
      padding: 1.05rem 0;
      gap: 1rem;
    }
    nav {
      gap: 1.1rem;
    }
    button {
      font-size: 0.875rem;
    }
    small {
      margin-left: 0.15rem;
    }
    .score {
      min-height: 3rem;
    }
    .score b {
      font-size: 1.1rem;
    }
  }
  @media (max-width: 370px) {
    small {
      display: none;
    }
    nav {
      justify-content: space-between;
      gap: 0.4rem;
    }
  }
</style>
