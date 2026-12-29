<script lang="ts">
  import { locale } from '$lib/i18n'
  import { club } from '$lib/games/client.svelte'
  import { level } from '$lib/games/platform'
  import { onMount } from 'svelte'
  const model = club()
  const fr = $derived($locale === 'fr')
  let monthly = $state(true)
  const rows = $derived(monthly ? model.boards?.monthly : model.boards?.global)
  onMount(() => {
    void model.loadBoards().catch((e) => model.fail(e))
  })
</script>

<div class="line">
  <h2>{fr ? 'Classements' : 'Leaderboards'}</h2>
  <div class="switch">
    <button aria-pressed={monthly} onclick={() => (monthly = true)}
      >{fr ? 'Saison' : 'Season'} {model.boards?.season}</button
    >
    <button aria-pressed={!monthly} onclick={() => (monthly = false)}
      >{fr ? 'Général' : 'All time'}</button
    >
  </div>
</div>
<p class="note">
  {fr
    ? 'Les 50 meilleurs scores d’activité des joueurs inscrits. La saison recommence le premier de chaque mois à minuit UTC.'
    : 'Top 50 activity scores among participating players. Seasons reset at midnight UTC on the first day of each month.'}
</p>
{#if rows}
  {#each rows as row, i (row.code)}
    <div class="record" class:mine={row.code === model.dashboard?.me.code}>
      <small>#{i + 1}</small><strong>{row.alias}</strong>
      {#if !monthly}<small>{fr ? 'Niveau' : 'Level'} {level(row.xp)}</small>{/if}
      <span>{row.xp} XP</span>
    </div>
  {:else}
    <p class="empty">
      {fr
        ? 'Aucun score publié pour le moment. Active le classement dans ton profil et joue une minute pour apparaître ici.'
        : 'No published scores yet. Opt in from your profile and play for one minute to appear here.'}
    </p>
  {/each}
{/if}
