<script lang="ts">
  import { onMount } from 'svelte'
  import { link } from '$lib/i18n'
  import { online, problem, type Lists } from './online'
  import ToolIcon from './ToolIcon.svelte'
  let { fr, mine, visit }: { fr: boolean; mine: boolean; visit: (id: string) => void } = $props()
  let lists = $state.raw<Lists>()
  let error = $state('')
  let search = $state('')
  let rows = $derived(
    (mine ? lists?.mine : lists?.gallery)?.filter((r) =>
      r.title.toLowerCase().includes(search.trim().toLowerCase()),
    ),
  )
  onMount(() => {
    void online<Lists>({ action: 'list' })
      .then((data) => (lists = data))
      .catch((e) => (error = problem(e, fr)))
  })
</script>

{#if error}<p role="alert">{error}</p>
{:else if !lists}<p>{fr ? 'Ouverture des cartes…' : 'Loading maps…'}</p>
{:else if mine && !lists.connected}<a href={$link('/hunter')}
    >{fr ? 'Se connecter avec son compte Hunter' : 'Sign in to your Hunter account'} ↗</a
  >
{:else}
  <input
    type="search"
    bind:value={search}
    placeholder={fr ? 'Rechercher une carte' : 'Search maps'}
    aria-label={fr ? 'Rechercher une carte en ligne' : 'Find online map'}
  />
  {#each rows ?? [] as row (row.id)}
    <button onclick={() => visit(row.id)}
      ><ToolIcon name="layers" /><span
        ><b>{row.title || (fr ? 'Carte sans titre' : 'Untitled map')}</b><small
          >{row.owner?.alias ??
            (row.listed ? (fr ? 'Publique' : 'Public') : fr ? 'Par lien' : 'Link only')} · Ch. {row.chapter}
          · {new Date(row.updated).toLocaleDateString(fr ? 'fr-FR' : 'en-GB')}</small
        ></span
      ><ToolIcon name="arrow" /></button
    >
  {:else}<p>
      {fr
        ? 'Aucune carte disponible à ton niveau de lecture.'
        : 'No maps available at your reading level.'}
    </p>{/each}
{/if}

<style>
  input {
    background: #091b23;
    border: 1px solid #385360;
    color: white;
    padding: 10px;
    width: 100%;
    border-radius: 6px;
    margin-bottom: 8px;
    font: inherit;
  }
  a {
    color: var(--gold);
    display: block;
    padding: 18px 0;
  }
  button {
    display: flex;
    gap: 14px;
    width: 100%;
    border-bottom: 1px solid var(--rule);
    padding: 14px 4px;
    text-align: left;
  }
  span {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  small {
    display: block;
    color: var(--quiet);
    margin-top: 4px;
  }
  p {
    color: var(--quiet);
    padding: 20px 0;
  }
</style>
