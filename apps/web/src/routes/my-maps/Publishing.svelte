<script lang="ts">
  import Access from './Access.svelte'
  import { link } from '$lib/i18n'
  import type { Cloud } from './cloud.svelte'
  import type { Plan } from './atlas'
  import { online, onlineHash, problem, type Remote } from './online'
  import ToolIcon from './ToolIcon.svelte'
  let {
    fr,
    cloud,
    plan,
    published,
    deleted,
  }: {
    fr: boolean
    cloud: Cloud
    plan: Plan
    published: (plan: Plan, info: Remote) => void
    deleted: () => void
  } = $props()
  let map = $derived(cloud.map)
  let busy = $state(false)
  let result = $state('')
  let login = $state(false)
  const base = $derived(location.origin + $link('/my-maps'))
  function cancelled(action: string, enabled: boolean) {
    if (
      action === 'delete' &&
      !confirm(
        fr
          ? 'Placer la carte dans la corbeille et désactiver ses liens ?'
          : 'Delete the online map and disable its links?',
      )
    )
      return true
    if (
      action === 'listMap' &&
      enabled &&
      !confirm(
        fr
          ? 'Publier la carte complète, les calques masqués et ton pseudo dans la galerie ?'
          : 'Publish the entire map, hidden layers and your alias in the gallery?',
      )
    )
      return true
    return false
  }
  async function manage(action: 'invite' | 'listMap' | 'delete' | 'create', enabled = false) {
    if (cancelled(action, enabled)) return
    busy = true
    result = ''
    try {
      if (action === 'create') {
        const document = plan
        const info = await online<Remote>({ action: 'create', plan: document })
        published(document, info)
        return
      }
      await cloud.manage(action, enabled)
      if (action === 'delete') deleted()
    } catch (e) {
      login = e === 401
      result = problem(e, fr)
    } finally {
      busy = false
    }
  }
  async function copy(el: HTMLInputElement) {
    el.select()
    try {
      await navigator.clipboard.writeText(el.value)
      result = fr ? 'Lien copié.' : 'Link copied.'
    } catch {
      result = fr ? 'Copie le lien sélectionné.' : 'Copy the selected link.'
    }
  }
</script>

{#snippet address(label: string, url: string)}
  <label
    >{label}<span
      ><input
        aria-label={label}
        value={url}
        readonly
        onfocus={(e) => e.currentTarget.select()}
      /><button
        aria-label={(fr ? 'Copier · ' : 'Copy · ') + label}
        onclick={(e) => copy(e.currentTarget.previousElementSibling as HTMLInputElement)}
        ><ToolIcon name="copy" /></button
      ></span
    ></label
  >
{/snippet}
{#if map}
  {#if map.restricted}<p>
      {fr
        ? 'Accès réservé au propriétaire et aux invités.'
        : 'Only the owner and invited accounts can open this map.'}
    </p>
  {:else}<p>
      {fr
        ? 'Ce lien affiche la dernière version de tous les calques en ligne, y compris les calques masqués.'
        : 'This link shows the latest version of all online layers, including hidden ones.'}
    </p>
  {/if}
  {@render address(fr ? 'Lien de lecture' : 'View link', base + onlineHash(map.id))}
  {#if map.writable || map.owner}<Access {cloud} {fr} />{/if}
  {#if map.owner}
    {#if !map.restricted}<button
        disabled={busy || cloud.saving || (map.partial && !map.editKey)}
        onclick={() => manage('invite', !map.editKey)}
        ><ToolIcon name="edit" />{map.editKey
          ? fr
            ? 'Révoquer le lien de modification'
            : 'Revoke edit link'
          : fr
            ? 'Autoriser la modification par lien'
            : 'Allow editing via link'}</button
      >
      {#if map.editKey}
        <p>
          {fr
            ? 'Tout Hunter connecté disposant de ce lien peut modifier la carte.'
            : 'Any signed-in Hunter with this link can edit this map.'}
        </p>
        {@render address(
          fr ? 'Lien de modification' : 'Edit link',
          base + onlineHash(map.id, map.editKey),
        )}
      {/if}
      <button
        disabled={busy || cloud.saving || (map.partial && !map.listed)}
        onclick={() => manage('listMap', !map.listed)}
        ><ToolIcon name="globe" />{map.listed
          ? fr
            ? 'Retirer de la galerie'
            : 'Remove from gallery'
          : fr
            ? 'Publier dans la galerie'
            : 'Publish to gallery'}</button
      >
    {/if}<button class="danger" disabled={busy || cloud.saving} onclick={() => manage('delete')}
      ><ToolIcon name="delete" />{fr ? 'Supprimer la carte en ligne' : 'Delete online map'}</button
    >
  {:else if !map.connected && map.key}
    <a href={$link('/hunter')} target="_blank" rel="noopener"
      >{fr
        ? 'Connecte-toi puis rouvre le lien pour modifier.'
        : 'Sign in and reopen this link to edit.'}</a
    >
  {/if}
{:else}
  <p>
    {fr
      ? 'La carte en ligne reprendra les calques cochés. Elle sera accessible par lien, hors galerie. La copie locale restera indépendante.'
      : 'Create an unlisted online map from the checked layers. The local copy stays independent.'}
  </p>
  <button class="publish" disabled={busy || !plan.layers.length} onclick={() => manage('create')}
    ><ToolIcon name="cloud" />{fr ? 'Créer une carte en ligne' : 'Create online map'}</button
  >
{/if}
{#if result}<p role="status">{result}</p>{/if}
{#if login}<a target="_blank" rel="noopener" href={$link('/hunter')}
    >{fr ? 'Ouvrir mon compte Hunter' : 'Open my Hunter account'} ↗</a
  >{/if}

<style>
  p,
  label {
    display: block;
    font-size: 0.84rem;
    margin: 10px 0;
    color: #bdd1d6;
  }
  button {
    justify-content: flex-start;
    gap: 10px;
    font-size: 0.86rem;
    min-height: 42px;
    width: 100%;
    padding: 6px 8px;
    border-radius: 6px;
  }
  .publish,
  a {
    color: var(--gold);
  }
  .danger {
    color: #ffacaa;
    margin-top: 8px;
  }
  span {
    display: flex;
    border: 1px solid #39535e;
    background: #081921;
    border-radius: 6px;
    margin-top: 5px;
  }
  span button {
    width: 44px;
    justify-content: center;
  }
  input {
    min-width: 0;
    flex: 1;
    color: #eef6f4;
    background: none;
    border: 0;
    padding: 8px;
  }
</style>
