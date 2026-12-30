<script lang="ts">
  import { online, problem } from './online'
  import type { Cloud } from './cloud.svelte'
  let { cloud, fr }: { cloud: Cloud; fr: boolean } = $props()
  type Grant = { id: string; alias: string; editor: boolean }
  type Revision = { revision: number; created: string; author?: string; chapter: number }
  const map = $derived(cloud.map!)
  let grants = $state.raw<Grant[]>([])
  let versions = $state.raw<Revision[]>([])
  let busy = $state(false)
  let error = $state('')
  let person = $state('')
  let role = $state('view')
  async function load(action: 'members' | 'history') {
    error = ''
    try {
      const body = { action, id: map.id, key: map.key }
      if (action === 'members') grants = await online<Grant[]>(body)
      else versions = await online<Revision[]>(body)
    } catch (e) {
      error = problem(e, fr)
    }
  }
  async function run(patch: Record<string, unknown>) {
    const current = map
    busy = true
    error = ''
    try {
      const { revision } = await online<{ revision: number }>({
        ...patch,
        id: current.id,
        revision: current.revision,
      })
      if (current !== cloud.map) return
      if (patch.action === 'restore') {
        await cloud.open(current.id)
        return
      }
      cloud.map = {
        ...current,
        revision,
        ...(patch.action === 'restrict' && {
          restricted: !!patch.enabled,
          listed: false,
          editKey: null,
        }),
      }
      if (patch.action === 'grant') {
        person = ''
        await load('members')
      }
    } catch (e) {
      error = problem(e, fr)
    } finally {
      busy = false
    }
  }
  function visibility() {
    if (
      !map.restricted &&
      !confirm(
        fr
          ? 'Retirer la carte de la galerie et couper les liens publics ? Seuls les comptes invités garderont accès.'
          : 'Remove this map from the gallery and disable public links? Only invited accounts will retain access.',
      )
    )
      return
    void run({ action: 'restrict', enabled: !map.restricted })
  }
  function restore(version: number) {
    if (
      confirm(
        fr
          ? 'Restaurer cette version pour tous les lecteurs ? La version actuelle restera dans l’historique.'
          : 'Restore for everyone? The current version will remain in history.',
      )
    )
      void run({ action: 'restore', version })
  }
  const blocked = $derived(busy || cloud.saving || cloud.unsaved)
</script>

{#if map.owner}
  <details
    ontoggle={(e) => {
      if (e.currentTarget.open) void load('members')
    }}
  >
    <summary>{fr ? 'Accès par compte Hunter' : 'Hunter account access'}</summary>
    <button
      class="private"
      disabled={blocked || (map.partial && map.restricted)}
      onclick={visibility}
      >{map.restricted
        ? fr
          ? 'Autoriser la lecture par lien'
          : 'Allow reading by link'
        : fr
          ? 'Limiter aux comptes invités'
          : 'Restrict to invited accounts'}</button
    >
    <p>
      {fr
        ? 'Les invités retrouvent la carte dans « Mes cartes › En ligne ».'
        : 'Invitees will find the map in My maps › Online.'}
    </p>
    {#if map.editKey}<p>
        {fr
          ? 'Le lien de modification reste prioritaire tant qu’il est actif.'
          : 'The edit link still grants edit access until revoked.'}
      </p>{/if}
    {#each grants as grant (grant.id)}
      <div>
        <span>{grant.alias}<small>{grant.id.slice(0, 8)}</small></span>
        <select
          aria-label={(fr ? 'Rôle de ' : 'Role for ') + grant.alias}
          disabled={blocked || map.partial}
          value={grant.editor ? 'edit' : 'view'}
          onchange={(e) =>
            run({ action: 'grant', recipient: grant.id, role: e.currentTarget.value })}
        >
          <option value="view">{fr ? 'Lecture' : 'View'}</option><option value="edit"
            >{fr ? 'Modification' : 'Edit'}</option
          >
        </select>
        <button
          disabled={blocked}
          aria-label={(fr ? 'Retirer ' : 'Remove ') + grant.alias}
          onclick={() => run({ action: 'grant', recipient: grant.id, role: 'remove' })}>×</button
        >
      </div>
    {/each}
    <form
      onsubmit={(e) => {
        e.preventDefault()
        void run({ action: 'grant', recipient: person, role })
      }}
    >
      <input
        bind:value={person}
        aria-label={fr ? 'Compte Hunter' : 'Hunter account'}
        placeholder={fr ? 'Pseudo ou identifiant Hunter' : 'Alias or Hunter ID'}
        maxlength="64"
      />
      <select aria-label={fr ? 'Autorisation' : 'Permission'} bind:value={role}
        ><option value="view">{fr ? 'Lecture' : 'View'}</option><option value="edit"
          >{fr ? 'Modification' : 'Edit'}</option
        ></select
      >
      <button disabled={blocked || map.partial || !person.trim()}
        >{fr ? 'Inviter' : 'Invite'}</button
      >
    </form>
  </details>
{/if}
<details
  ontoggle={(e) => {
    if (e.currentTarget.open) void load('history')
  }}
>
  <summary>{fr ? 'Historique en ligne' : 'Online history'}</summary>
  <p>
    {fr
      ? 'Les 20 dernières versions accessibles sont conservées.'
      : 'Up to 20 recent versions are kept.'}
  </p>
  {#each versions as entry (entry.revision)}
    <div>
      <span
        >v{entry.revision} · {entry.author ?? '—'}<small
          >{new Date(entry.created).toLocaleString(fr ? 'fr-FR' : 'en-GB')} · Ch. {entry.chapter}</small
        ></span
      >
      {#if map.owner}<button
          disabled={blocked || map.partial}
          onclick={() => restore(entry.revision)}>{fr ? 'Restaurer' : 'Restore'}</button
        >{/if}
    </div>
  {:else}<p>
      {fr ? 'Aucune version antérieure accessible.' : 'No accessible earlier versions.'}
    </p>{/each}
</details>
{#if error}<p role="alert">{error}</p>{/if}

<style>
  details {
    border-block-start: 1px solid var(--rule);
    font-size: 0.84rem;
  }
  summary {
    justify-content: flex-start;
    padding: 0;
    gap: 6px;
    min-height: 42px;
  }
  summary:before {
    content: '›';
    font-size: 1.2rem;
  }
  details[open] summary:before {
    transform: rotate(90deg);
  }
  div,
  form {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-block: 7px;
    flex-wrap: wrap;
  }
  span,
  input {
    flex: 1;
    min-width: 118px;
    overflow-wrap: anywhere;
  }
  p,
  small {
    display: block;
    color: var(--quiet);
    font-size: 0.79rem;
    line-height: 1.5;
  }
  button {
    color: var(--gold);
    padding: 4px 8px;
    min-height: 38px;
  }
  input,
  select {
    background: #091b23;
    border: 1px solid #385360;
    border-radius: 4px;
    padding: 8px;
    color: white;
    font: inherit;
  }
  p[role='alert'] {
    color: #ffb1ad;
  }
</style>
