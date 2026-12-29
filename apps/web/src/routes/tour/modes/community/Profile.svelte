<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { club } from '$lib/games/client.svelte'
  import { type Dashboard } from '$lib/games/platform'
  import type { Game } from '$lib/games/catalog'
  import GameIcon from '../GameIcon.svelte'
  import Cloud from './Cloud.svelte'
  import GameList from '../GameList.svelte'
  let { data, games }: { data: Dashboard; games: Game[] } = $props()
  const model = club()
  const fr = $derived($locale === 'fr')
  const me = $derived(data.me)
  const week = $derived(data.week)
  function duration(seconds: number) {
    const minutes = Math.floor(seconds / 60)
    if (minutes < 1) return seconds + ' s'
    return minutes < 60
      ? minutes + ' min'
      : Math.floor(minutes / 60) + ' h ' + String(minutes % 60).padStart(2, '0')
  }
  async function toggle(key: 'presence' | 'listed') {
    await model.run({
      action: 'privacy',
      presence: me.presence,
      listed: me.listed,
      [key]: !me[key],
    })
    await model.loadBoards().catch((e) => model.fail(e))
  }
</script>

<div class="columns">
  <div>
    <h2>{fr ? 'Mon activité' : 'My activity'}</h2>
    <dl>
      <div>
        <dt>{fr ? 'Temps de jeu' : 'Play time'}</dt>
        <dd>{duration(me.seconds)}</dd>
      </div>
      <div>
        <dt>{fr ? 'Jeux lancés' : 'Games played'}</dt>
        <dd>{data.activity.length}</dd>
      </div>
      <div>
        <dt>{fr ? 'Trophées' : 'Trophies'}</dt>
        <dd>{data.trophies}</dd>
      </div>
    </dl>
    <a class="text-action" href={$link('/tour/modes?view=achievements')}
      >{fr ? 'Voir mes succès par jeu' : 'View achievements by game'} →</a
    >
    <section>
      <h3>{fr ? 'Confidentialité' : 'Privacy'}</h3>
      <label
        ><input
          type="checkbox"
          checked={me.presence}
          disabled={model.busy}
          onchange={() => toggle('presence')}
        />{fr
          ? 'Mes amis voient ma présence et mon jeu en cours'
          : 'Share online status and current game with friends'}</label
      >
      <label
        ><input
          type="checkbox"
          checked={me.listed}
          disabled={model.busy}
          onchange={() => toggle('listed')}
        />{fr
          ? 'Afficher mon pseudo et mon XP aux classements publics'
          : 'Show my name and XP on public leaderboards'}</label
      >
      <a href={$link('/hunter')} class="text-action"
        >{fr ? 'Gérer mon Hunter ID' : 'Manage Hunter ID'}</a
      >
    </section>
    <Cloud />
  </div>
  <div>
    <div class="line">
      <h3>{fr ? 'Défi de la semaine' : 'Weekly challenge'}</h3>
      <span class="reward">+100 XP</span>
    </div>
    <p class="note">
      {fr
        ? 'Joue une minute à chaque jeu pour gagner le trophée de la semaine.'
        : 'Play each game for a minute to earn this week’s trophy.'}
    </p>
    <div class="weekly">
      <GameList
        games={week.targets.flatMap((id) => games.filter((game) => game.id === id))}
        done={week.done}
      />
    </div>
    <div class="line">
      <strong>{week.done.length}/3</strong><small
        >{fr ? 'Fin le' : 'Ends'}
        {new Date(week.end).toLocaleDateString($locale, {
          day: 'numeric',
          month: 'long',
          timeZone: 'UTC',
        })} · 00:00 UTC</small
      >
    </div>
    <section>
      <h3>{fr ? 'Objectif collectif' : 'Community goal'}</h3>
      <p class="note">
        {fr
          ? 'À nous de réunir 25 trophées cette semaine.'
          : 'Let’s earn 25 trophies together this week.'}
      </p>
      <progress
        max="25"
        value={Math.min(25, week.completed)}
        aria-label={fr ? 'Trophées collectifs' : 'Community trophies'}
      ></progress>
      <div class="line">
        <strong>{week.completed} / 25</strong><small
          >{week.participants} {fr ? 'participants' : 'participants'}</small
        >
      </div>
    </section>
    <section>
      <h3>{fr ? 'Activité par jeu' : 'Game activity'}</h3>
      {#each data.activity as row (row.game)}
        {@const game = games.find((g) => g.id === row.game)}
        {#if game}<a class="record" href={$link(game.href)}
            ><GameIcon id={row.game} size={28} /><strong>{game.title}</strong><small
              >{duration(row.seconds)}</small
            ><span>{row.xp} XP</span></a
          >{/if}
      {/each}
      <p class="note">
        {fr
          ? 'Chaque minute active vaut 10 XP, jusqu’à 50 XP par jeu et par jour.'
          : 'Each active minute earns 10 XP, up to 50 XP per game per day.'}
      </p>
    </section>
  </div>
</div>

<style>
  .weekly :global(ul) {
    margin: 0;
    padding-inline: 0.25rem;
  }
  .weekly :global(li) {
    flex-basis: calc((100% - 2 * clamp(13px, 1.4vw, 25px)) / 3);
  }
  progress {
    display: block;
    width: 100%;
    height: 6px;
    accent-color: var(--accent);
    margin-bottom: 0.6rem;
  }
  dl {
    display: flex;
    gap: 1.2rem;
    justify-content: space-between;
    margin: 1.65rem 0 1rem;
  }
  dt {
    font-size: 0.81rem;
    color: var(--muted);
  }
  dd {
    font-weight: 650;
    font-size: 1.3rem;
    margin-top: 0.25rem;
  }
  .reward {
    color: #e8c582;
    font-weight: 650;
    font-size: 0.95rem;
  }
</style>
