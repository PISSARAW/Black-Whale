<script lang="ts">
  import { onMount } from 'svelte'
  import { ARENA_CAMPAIGN, arenaMissionSearch, missionStatus } from '$lib/arena/campaign'
  import { ARENA_CHALLENGES } from '$lib/arena/challenges/catalogue'
  import { freshArenaProfile, loadArenaProfile } from '$lib/arena/profile'
  import { requirements } from '$lib/arena/solo'
  import { arenaObjective } from '$lib/arena/challenges/label'
  import { link, locale, t } from '$lib/i18n'

  let { panel }: { panel: 'challenges' | 'campaign' } = $props()
  let profile = $state(freshArenaProfile())
  const fr = $derived($locale === 'fr')

  const completed = $derived(
    ARENA_CAMPAIGN.filter((m) => missionStatus(m, profile) === 'complete').length,
  )
  onMount(() => {
    profile = loadArenaProfile(localStorage)
  })
</script>

{#if panel === 'campaign'}
  <p>{fr ? 'Missions terminées' : 'Missions complete'} · {completed}/{ARENA_CAMPAIGN.length}</p>
  <progress value={completed} max={ARENA_CAMPAIGN.length} aria-label={fr ? 'Campagne' : 'Campaign'}
  ></progress>
{/if}
<ul>
  {#if panel === 'campaign'}
    {#each ARENA_CAMPAIGN as mission (mission.id)}
      {@const status = missionStatus(mission, profile)}
      {@const title = fr ? mission.titleFr : mission.titleEn}
      {@const trial = ARENA_CHALLENGES.find((c) => c.id === mission.challengeId)}
      <li>
        {#snippet missionTitle()}
          <strong>{title}</strong>
          <small
            >{fr ? 'Chapitre' : 'Chapter'} {mission.chapter} {mission.boss ? '· BOSS' : ''}</small
          >
          {#if status === 'locked'}<em>{requirements(mission, profile, fr)}</em>
          {:else if trial}<em
              >{trial.objectives
                .map((o) => arenaObjective(o, $t.arena.ui.objective))
                .join(' · ')}</em
            >{/if}
        {/snippet}
        {#if status === 'locked'}
          <div class="mode-option locked">
            <span>{@render missionTitle()}</span>
            <span>{fr ? 'Verrouillée' : 'Locked'}</span>
          </div>
        {:else}
          <a class="mode-option" href={$link(`/arena?${arenaMissionSearch(mission)}`)}>
            <span>{@render missionTitle()}</span>
            {#if status === 'complete'}
              <span>{fr ? 'Terminée' : 'Complete'}</span>
            {:else}
              <span aria-hidden="true">→</span>
            {/if}
          </a>
        {/if}
      </li>
    {/each}
  {:else}
    {#each ARENA_CHALLENGES as challenge (challenge.id)}
      <li>
        <a class="mode-option" href={$link(`/arena?challenge=${challenge.id}`)}>
          <strong>{fr ? challenge.titleFr : challenge.titleEn}</strong>
          <span aria-hidden="true">→</span>
        </a>
      </li>
    {/each}
  {/if}
</ul>

<style>
  progress {
    width: 100%;
    margin-bottom: 1rem;
    accent-color: var(--arena-gold);
  }
  em {
    display: block;
    color: #b1ccda;
    font-size: 0.78rem;
    font-style: normal;
    margin-top: 0.4rem;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .mode-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    min-height: 3.25rem;
    padding: 0.65rem 0.85rem;
    border: 1px solid #35505a;
    color: var(--arena-cyan);
    font-size: 0.8rem;
    text-decoration: none;
  }

  .mode-option strong {
    color: #f6f3e9;
    font-size: 0.95rem;
  }

  .mode-option small {
    display: block;
    margin-top: 0.2rem;
    font-family: var(--font-mono, monospace);
    font-size: 0.62rem;
    letter-spacing: 0.11em;
    text-transform: uppercase;
  }

  a.mode-option:focus-visible {
    outline: 2px solid var(--arena-gold);
    outline-offset: 3px;
  }

  a.mode-option:hover {
    border-color: var(--arena-cyan);
  }

  .mode-option.locked,
  .mode-option.locked strong {
    color: #9eafb3;
  }

  @media (max-width: 600px) {
    ul {
      grid-template-columns: 1fr;
      gap: 0.65rem;
    }
  }
</style>
