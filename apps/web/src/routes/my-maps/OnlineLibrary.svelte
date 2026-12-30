<script lang="ts">
  import { link } from '$lib/i18n'
  import { online, problem, type Lists } from './online'
  import ToolIcon from './ToolIcon.svelte'
  let { fr, mine, visit }: { fr: boolean; mine: boolean; visit: (id: string) => void } = $props()
  let lists = $state.raw<Lists>()
  let error = $state('')
  let search = $state('')
  let offset = $state(0)
  let trash = $state(false)
  let serial = 0
  const rows = $derived(
    (mine
      ? trash
        ? lists?.trash
        : [...(lists?.mine ?? []), ...(lists?.shared ?? [])]
      : lists?.gallery
    )?.filter((r) => !mine || r.title.toLowerCase().includes(search.trim().toLowerCase())),
  )
  async function load(query: string, offset: number) {
    const id = ++serial
    try {
      const data = await online<Lists>({ action: 'list', query, offset })
      if (id === serial) {
        lists = data
        error = ''
      }
    } catch (e) {
      if (id === serial) error = problem(e, fr)
    }
  }
  async function purge(id: string, revision: number) {
    if (
      !confirm(
        fr
          ? 'Supprimer définitivement cette carte et toutes ses versions ?'
          : 'Permanently delete this map and all versions?',
      )
    )
      return
    try {
      await online({ action: 'purge', id, revision })
      await load('', 0)
    } catch (e) {
      error = problem(e, fr)
    }
  }
  async function recover(id: string, revision: number) {
    try {
      await online({ action: 'recover', id, revision })
      visit(id)
    } catch (e) {
      error = problem(e, fr)
    }
  }
  $effect(() => {
    const term = mine ? '' : search,
      start = mine ? 0 : offset
    const timer = setTimeout(() => load(term, start), 150)
    return () => clearTimeout(timer)
  })
</script>

{#if error}<p role="alert">{error}</p>
{:else if !lists}<p>{fr ? 'Ouverture des cartes…' : 'Loading maps…'}</p>
{:else if mine && !lists.connected}<a href={$link('/hunter')}
    >{fr ? 'Se connecter avec son compte Hunter' : 'Sign in to your Hunter account'} ↗</a
  >
{:else}
  {#if mine}
    <details>
      <summary>{fr ? 'Mon identifiant Hunter' : 'My Hunter ID'}</summary><input
        aria-label={fr ? 'Mon identifiant Hunter' : 'My Hunter ID'}
        readonly
        value={lists.myId}
        onfocus={(e) => e.currentTarget.select()}
      />
    </details>
    <button onclick={() => (trash = !trash)}
      >{trash
        ? fr
          ? 'Retour aux cartes'
          : 'Back to maps'
        : (fr ? 'Corbeille' : 'Trash') + ' · ' + lists.trash.length}</button
    >
  {/if}
  <input
    oninput={() => (offset = 0)}
    type="search"
    bind:value={search}
    placeholder={fr ? 'Rechercher une carte' : 'Search maps'}
    aria-label={fr ? 'Rechercher une carte en ligne' : 'Find online map'}
  />
  {#each rows ?? [] as row (row.id)}
    <button onclick={() => (mine && trash ? recover(row.id, row.revision) : visit(row.id))}
      ><ToolIcon name="layers" /><span
        ><b>{row.title || (fr ? 'Carte sans titre' : 'Untitled map')}</b><small
          >{mine && trash
            ? fr
              ? 'Restaurer'
              : 'Recover'
            : row.restricted && !row.owner
              ? fr
                ? 'Sur invitation'
                : 'Invited only'
              : (row.owner?.alias ??
                (row.listed ? (fr ? 'Publique' : 'Public') : fr ? 'Par lien' : 'Link only'))} · Ch. {row.chapter}
          · {new Date(row.updated).toLocaleDateString(fr ? 'fr-FR' : 'en-GB')}</small
        ></span
      ><ToolIcon name="arrow" /></button
    >
    {#if mine && trash}<button class="purge" onclick={() => purge(row.id, row.revision)}
        ><ToolIcon name="delete" />{fr ? 'Supprimer définitivement' : 'Delete permanently'}</button
      >{/if}
  {:else}<p>
      {fr
        ? 'Aucune carte disponible à ton niveau de lecture.'
        : 'No maps available at your reading level.'}
    </p>{/each}
  {#if !mine}
    {#if offset}<button onclick={() => (offset -= 24)}>← {fr ? 'Précédent' : 'Previous'}</button
      >{/if}
    {#if lists.more}<button onclick={() => (offset += 24)}>{fr ? 'Suivant' : 'Next'} →</button>{/if}
  {/if}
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
