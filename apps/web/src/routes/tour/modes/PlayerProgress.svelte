<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { GameId } from '$lib/games/library'
  import type { Game } from '$lib/games/catalog'
  import type { Progress } from './progress'
  import Icon from './Icon.svelte'
  import GameIcon from './GameIcon.svelte'
  import GameList from './GameList.svelte'

  let {
    games,
    view,
    limit,
    favorites,
    toggle,
  }: {
    games: Game[]
    view: 'library' | 'achievements'
    limit: number | null
    favorites: GameId[]
    toggle: (id: GameId) => void
  } = $props()
  const fr = $derived($locale === 'fr')
  let progress = $state<Progress>()
  let failed = $state(false)

  $effect(() => {
    const cap = limit
    let cancelled = false
    async function refresh() {
      try {
        const { playerProgress } = await import('./progress')
        if (cancelled) return
        progress = playerProgress(cap)
        failed = false
      } catch {
        if (!cancelled) failed = true
      }
    }
    void refresh()
    window.addEventListener('storage', refresh)
    return () => {
      cancelled = true
      window.removeEventListener('storage', refresh)
    }
  })

  const saves = $derived(
    games.flatMap((game) => {
      const href = progress?.resume[game.id]
      return href ? [{ ...game, href }] : []
    }),
  )

  const challenges = [
    { id: 'clash', metric: 'clashWins', target: 1, fr: 'Remporter un duel', en: 'Win a duel' },
    { id: 'clash', metric: 'combo', target: 5, fr: 'Enchaîner 5 coups', en: 'Land a 5-hit combo' },
    { id: 'arena', metric: 'arenaWins', target: 3, fr: 'Gagner 3 combats', en: 'Win 3 fights' },
    {
      id: 'hunt',
      metric: 'contracts',
      target: 1,
      fr: 'Réussir un contrat',
      en: 'Complete a contract',
    },
    {
      id: 'infiltration',
      metric: 'missions',
      target: 1,
      fr: 'Réussir une extraction hors entraînement',
      en: 'Escape a mission outside training',
    },
    { id: 'island', metric: 'contests', target: 1, fr: 'Gagner un concours', en: 'Win a contest' },
    {
      id: 'island',
      metric: 'spells',
      target: 3,
      fr: 'Réunir 3 sorts différents',
      en: 'Collect 3 different spells',
    },
    {
      id: 'strategy',
      metric: 'scenarios',
      target: 1,
      fr: 'Remporter un scénario',
      en: 'Win a scenario',
    },
    {
      id: 'investigation',
      metric: 'cases',
      target: 1,
      fr: 'Résoudre une affaire',
      en: 'Solve a case',
    },
  ] as const

  function achievements(data: Progress) {
    return challenges.flatMap((challenge) => {
      const { id, metric, target } = challenge
      const value = data[metric]
      const game = games.find((game) => game.id === id)
      if (!game || value === null) return []
      return [
        {
          game,
          value: Math.min(value, target),
          target,
          title: challenge[$locale],
          completed: value >= target,
        },
      ]
    })
  }
  const goals = $derived(progress ? achievements(progress) : [])
  const completed = $derived(goals.filter((goal) => goal.completed).length)
</script>

{#if view === 'library'}
  <div class="section-head"><h2>{fr ? 'Ma bibliothèque' : 'My library'}</h2></div>
  <p class="note">
    {fr
      ? 'Les favoris, les parties et l’historique sont conservés dans ce navigateur.'
      : 'Favorites, saves and recent games are stored in this browser.'}
  </p>
{:else}
  <div class="summary">
    <div>
      <h2>{fr ? 'Mes succès' : 'My achievements'}</h2>
      {#if progress}
        <p>
          <strong>{completed} / {goals.length}</strong>
          {fr ? 'débloqués sur cet appareil' : 'unlocked on this device'}
        </p>
        <progress
          value={completed}
          max={goals.length}
          aria-label={fr ? 'Succès débloqués' : 'Achievements unlocked'}
        ></progress>
      {/if}
    </div>
  </div>
{/if}

{#if failed}
  <p role="status" class="note">
    {fr
      ? 'Impossible de lire la progression sur cet appareil.'
      : 'Unable to read progress on this device.'}
  </p>
{:else if !progress}
  <p role="status" class="note">{fr ? 'Lecture des sauvegardes…' : 'Reading saved games…'}</p>
{:else if view === 'library'}
  {#if saves.length}
    <div class="section-head"><h2>{fr ? 'Parties en cours' : 'In progress'}</h2></div>
    <GameList games={saves} {favorites} {toggle} resume />
  {/if}
{:else}
  <div class="goals">
    {#each goals as goal (goal.title)}
      <a href={$link(goal.game.href)} class:completed={goal.completed}>
        <GameIcon id={goal.game.id} size={42} />
        <div>
          <span>{goal.game.title}</span>
          <h3>{goal.title}</h3>
          <strong>{goal.value} / {goal.target}</strong>
        </div>
        <span
          class="medal"
          aria-label={goal.completed
            ? fr
              ? 'Débloqué'
              : 'Unlocked'
            : fr
              ? 'Verrouillé'
              : 'Locked'}
        >
          <Icon name={goal.completed ? 'check' : 'lock'} size={17} />
        </span>
      </a>
    {/each}
  </div>
  <p class="note">
    {fr
      ? 'Les succès reflètent tes sauvegardes locales. Si tu effaces une partie, les succès associés peuvent disparaître.'
      : 'Achievements reflect your local saves. Deleting a save may also remove its achievements.'}
  </p>
{/if}

<style>
  .summary h2 {
    font-size: clamp(1.8rem, 3vw, 2.5rem);
  }
  .summary p {
    margin: 1rem 0 0.45rem;
    font-size: 0.96rem;
    color: var(--muted);
  }
  strong {
    color: #fff;
  }
  progress {
    width: 100%;
    height: 5px;
    border: 0;
    overflow: hidden;
    background: #323d46;
    accent-color: var(--accent);
  }
  progress::-webkit-progress-bar {
    background: #323d46;
  }
  progress::-webkit-progress-value {
    background: var(--accent);
  }
  .goals {
    margin: 1.55rem 0;
  }
  .goals a {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.9rem 0;
    border-bottom: 1px solid var(--stroke);
  }
  .goals a:hover h3,
  .completed strong,
  .completed .medal {
    color: var(--accent);
  }
  .goals a div {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
  }
  .goals span,
  .goals strong {
    font-size: 0.8rem;
    color: var(--muted);
  }
  .goals strong {
    grid-area: 1/2/3/3;
    min-width: 3rem;
    padding-left: 0.5rem;
    font-variant-numeric: tabular-nums;
  }
  .medal {
    display: grid;
    place-items: center;
    flex: none;
    width: 30px;
  }
  h3 {
    font: 700 1rem/1.35 var(--font-sans);
    margin-top: 0.18rem;
    letter-spacing: -0.02em;
  }
  @media (max-width: 600px) {
    .goals a {
      gap: 0.7rem;
    }
    h3 {
      font-size: 0.9rem;
    }
    .medal {
      width: 18px;
    }
  }
</style>
