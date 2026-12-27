<script lang="ts">
  import Notebook from '$lib/earth/bridge/Notebook.svelte'
  import License from './License.svelte'
  import { onMount } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import { favorites, mergeFavorites, temporary } from '../theories/favorites'
  import type { PageData } from './$types'
  export let data: PageData
  type Profile = {
    id: string
    alias: string
    diploma?: boolean
    revision: number
    favorites: string[]
    chapter: number | null
  }
  let profile: Profile | null = null
  let alias = '',
    key = '',
    issued = '',
    message = ''
  let busy = false,
    ready = false
  $: fr = $locale === 'fr'
  $: limit = data.spoilerFilter.limit
  $: full = fr ? 'Sans limite' : 'No limit'
  onMount(() => {
    void run('read')
  })

  function failure(status: number) {
    if (status === 409)
      return fr
        ? 'Compte modifié. Actualise avant de continuer.'
        : 'Account changed. Refresh before continuing.'
    if (status === 401)
      return fr ? 'Clé incorrecte ou session expirée.' : 'Invalid key or expired session.'
    if (status === 429) return fr ? 'Réessaie dans une minute.' : 'Try again in one minute.'
    return fr
      ? 'Opération impossible. Vérifie les informations et réessaie.'
      : 'Could not complete this action. Check the details and retry.'
  }
  function payload(action: string) {
    const version = { id: profile?.id, revision: profile?.revision }
    if (action === 'save') return { action, ...version, favorites: $favorites }
    if (action === 'create') return { action, alias }
    return { action, ...version, key }
  }
  async function run(action: string) {
    if (busy) return
    busy = true
    message = ''
    try {
      const response = await fetch(
        '/hunter/session',
        action === 'read'
          ? { cache: 'no-store' }
          : {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(payload(action)),
            },
      )
      if (!response.ok) {
        message = failure(response.status)
        return
      }
      const result = await response.json()
      profile = result.profile
      issued = result.key ?? ''
      key = alias = ''
      ready = true
      if (action === 'save') message = fr ? 'Sauvegarde effectuée.' : 'Backup saved.'
    } catch {
      message = failure(0)
    } finally {
      busy = false
    }
  }
  function restore() {
    if (!profile) return
    mergeFavorites(profile.favorites)
    message = $temporary ? failure(0) : fr ? 'Favoris fusionnés.' : 'Favorites merged.'
  }
</script>

<svelte:head
  ><title>Hunter ID · Explore Black Whale</title><meta
    name="robots"
    content="noindex,nofollow"
  /></svelte:head
>
<main>
  <small>BLACK WHALE 01 / {fr ? 'PASSAGER' : 'PASSENGER'}</small>
  <h1>Hunter ID</h1>
  {#key data.earthLabels}<Notebook {fr} labels={data.earthLabels} />{/key}
  <p>
    {fr
      ? 'Retrouve tes favoris et ta limite de lecture sur un autre appareil.'
      : 'Take your theory favorites and reading limit to another device.'}
  </p>
  <p>
    <a href={$link('/clash')}>Black Whale Clash</a>
    {#if data.playable.fighters === null}
      · <a href={$link('/fighting/profile')}
        >{fr ? 'Maîtrise et saisons de Clash' : 'Clash mastery and seasons'}</a
      >{/if}
  </p>
  <p role="status">{message}</p>
  <fieldset disabled={busy}>
    {#if !ready}
      <button on:click={() => run('read')}>{busy ? '…' : fr ? 'Réessayer' : 'Retry'}</button>
    {:else if !profile}
      <form on:submit|preventDefault={() => run('create')}>
        <h2>{fr ? 'Créer mon compte' : 'Create account'}</h2>
        <label
          >{fr ? 'Pseudo privé' : 'Private alias'}<input
            required
            maxlength="32"
            bind:value={alias}
            autocomplete="nickname"
          /></label
        >
        <p>
          {fr
            ? 'Sans e-mail. Ta clé secrète sera ton seul moyen de connexion. La limite de lecture actuelle sera enregistrée.'
            : 'No email. Your secret key will be your only way to sign in. Your current reading limit will be saved.'}
        </p>
        <button class="primary">{fr ? 'Créer mon Hunter ID' : 'Create Hunter ID'}</button>
      </form>
      <form on:submit|preventDefault={() => run('login')}>
        <h2>{fr ? 'Connexion' : 'Sign in'}</h2>
        <label
          >{fr ? 'Clé secrète' : 'Secret key'}<input
            type="password"
            required
            bind:value={key}
            autocomplete="current-password"
          /></label
        >
        <button>{fr ? 'Me connecter' : 'Sign in'}</button>
      </form>
    {:else}
      <section>
        <small>{profile.id.slice(0, 8).toUpperCase()}</small>
        <h2>{profile.alias}</h2>
        <a href={$link('/nen-academy')}
          >{profile.diploma
            ? $locale === 'fr'
              ? 'Diplôme · Nen Academy'
              : 'Nen Academy · Graduate'
            : 'Nen Academy'}</a
        >
        {#if !issued}{#key profile.id}<License
              id={profile.id}
              alias={profile.alias}
              {fr}
            />{/key}{/if}
        {#if issued}
          <p>
            {fr
              ? 'Enregistre cette clé dans ton gestionnaire de mots de passe. Elle ne sera affichée qu’une fois. Ne la partage jamais.'
              : 'Save this key in your password manager. It appears only once. Never share it.'}
          </p>
          <code>{issued}</code>
          <button on:click={() => (issued = '')}
            >{fr ? 'J’ai sauvegardé ma clé' : 'I saved my key'}</button
          >
        {:else}
          <p>
            {fr
              ? 'Les données locales restent sur cet appareil après déconnexion.'
              : 'Local data stays on this device after sign-out.'}
          </p>
          <button on:click={() => run('logout')}>{fr ? 'Déconnexion' : 'Sign out'}</button>
        {/if}
      </section>
      {#if !issued}
        <section>
          <h2>{fr ? 'Synchronisation manuelle' : 'Manual sync'}</h2>
          <table>
            <thead><tr><th></th><th>{fr ? 'Appareil' : 'Device'}</th><th>Hunter ID</th></tr></thead>
            <tbody>
              <tr
                ><th>{fr ? 'Chapitre' : 'Chapter'}</th><td>{limit ?? full}</td><td
                  >{profile.chapter ?? full}</td
                ></tr
              >
              <tr
                ><th><a href={$link('/theories/community')}>{fr ? 'Favoris' : 'Favorites'}</a></th
                ><td>{$favorites.length}</td><td>{profile.favorites.length}</td></tr
              >
            </tbody>
          </table>
          <button disabled={!profile.favorites.length} on:click={restore}
            >{fr
              ? 'Ajouter les favoris du compte à cet appareil'
              : 'Merge account favorites into this device'}</button
          >
          {#if profile.chapter !== limit}
            <form method="POST" action="/spoiler-limit">
              <input type="hidden" name="redirectTo" value={$link('/hunter')} />
              <input type="hidden" name="chapter" value={profile.chapter ?? ''} />
              <button
                >{fr ? 'Appliquer sur cet appareil' : 'Apply on this device'} · {profile.chapter ??
                  full}</button
              >
            </form>
          {/if}
          <p>
            {fr
              ? 'La sauvegarde remplace les favoris et le chapitre du compte par ceux de cet appareil. Fusionne d’abord les favoris pour conserver les deux listes.'
              : 'Saving replaces account favorites and chapter with this device’s data. Merge favorites first to keep both lists.'}
          </p>
          {#if $temporary}<p>
              {fr ? 'Stockage local indisponible.' : 'Local storage unavailable.'}
            </p>{/if}
          <button class="primary" disabled={$temporary} on:click={() => run('save')}
            >{fr ? 'Remplacer la sauvegarde' : 'Replace backup'}</button
          >
        </section>
        <details>
          <summary>{fr ? 'Supprimer mon compte' : 'Delete account'}</summary>
          <form on:submit|preventDefault={() => run('delete')}>
            <label
              >{fr
                ? 'Confirme avec ta clé secrète pour effacer le compte et fermer toutes les sessions.'
                : 'Enter your secret key to erase this account and end all sessions.'}<input
                type="password"
                required
                bind:value={key}
                autocomplete="off"
              /></label
            >
            <button>{fr ? 'Supprimer définitivement' : 'Permanently delete'}</button>
          </form>
        </details>
      {/if}
    {/if}
  </fieldset>
</main>

<style>
  main {
    max-width: 38rem;
    margin: 3rem auto;
    padding: 1rem;
  }
  h1,
  h2 {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  h1 {
    font-size: clamp(2rem, 7vw, 3.8rem);
    letter-spacing: -0.04em;
  }
  h2 {
    font-size: 1.45rem;
    margin-bottom: 0.75rem;
  }
  small,
  summary,
  a {
    color: var(--accent-gold-bright);
  }
  small {
    letter-spacing: 0.18em;
  }
  p {
    color: var(--text-secondary);
    margin: 0.7rem 0;
  }
  section,
  fieldset > form {
    padding: 1.4rem;
    margin-bottom: 1rem;
    border: 1px solid var(--line-default);
    border-radius: 1rem;
    background: var(--surface-panel);
  }
  section:first-child {
    background: linear-gradient(115deg, #18333a, #111a20);
    border-color: var(--line-strong);
  }
  input,
  button,
  code {
    display: block;
    width: 100%;
    margin-top: 0.7rem;
    border-radius: 0.5rem;
    padding: 0.8rem;
    border: 1px solid var(--line-default);
    background: var(--surface-deep);
  }
  code {
    overflow-wrap: anywhere;
    user-select: all;
    color: var(--accent-cyan);
  }
  button,
  summary {
    cursor: pointer;
  }
  button:hover {
    border-color: var(--accent-gold);
  }
  button:disabled {
    opacity: 0.5;
  }
  .primary {
    background: var(--accent-gold-bright);
    color: var(--surface-void);
    font-weight: bold;
  }
  table {
    width: 100%;
    text-align: left;
  }
  th,
  td {
    padding: 0.5rem 0.1rem;
    border-bottom: 1px solid var(--line-subtle);
  }
  fieldset {
    min-width: 0;
  }
</style>
