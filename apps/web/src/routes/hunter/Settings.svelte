<script lang="ts">
  import { link } from '$lib/i18n'
  import { favorites, mergeFavorites, temporary } from '../theories/favorites'
  import type { Run, Profile } from './account'
  import Icon from './Icon.svelte'

  export let fr: boolean
  export let profile: Profile
  export let busy: boolean
  export let sync: boolean
  export let run: Run
  export let limit: number | null
  export let message: string
  let key = ''
  $: full = fr ? 'Sans limite' : 'No limit'
  $: missing = profile.favorites.filter((id) => !$favorites.includes(id)).length

  function restore() {
    mergeFavorites(profile.favorites)
    message = $temporary
      ? fr
        ? 'Impossible d’enregistrer les favoris sur cet appareil.'
        : 'Unable to save favorites on this device.'
      : fr
        ? 'Favoris fusionnés.'
        : 'Favorites merged.'
  }
</script>

<fieldset disabled={busy}>
  {#if sync}
    <h2>{fr ? 'Sauvegarde manuelle' : 'Manual backup'}</h2>
    <div class="panel">
      <table>
        <thead
          ><tr
            ><th></th><th scope="col">{fr ? 'Appareil' : 'Device'}</th><th scope="col">Hunter ID</th
            ></tr
          ></thead
        >
        <tbody>
          <tr
            ><th scope="row">{fr ? 'Chapitre' : 'Chapter'}</th><td>{limit ?? full}</td><td
              >{profile.chapter ?? full}</td
            ></tr
          >
          <tr
            ><th scope="row"
              ><a href={$link('/theories/community') + '#favorites'}
                >{fr ? 'Favoris' : 'Favorites'}</a
              ></th
            ><td>{$favorites.length}</td><td>{profile.favorites.length}</td></tr
          >
        </tbody>
      </table>
      <h3>{fr ? 'Sur cet appareil' : 'On this device'}</h3>
      {#if !missing && profile.chapter === limit}
        <p>
          {fr
            ? 'Cet appareil contient déjà les favoris et la limite de lecture du compte.'
            : 'This device already has the favorites and reading limit from your account.'}
        </p>
      {/if}
      {#if missing}
        <button class="action" on:click={restore}>
          {fr ? 'Ajouter les favoris du compte' : 'Add favorites from account'} · {missing}
        </button>
      {/if}
      {#if profile.chapter !== limit}
        <form method="POST" action="/spoiler-limit">
          <input type="hidden" name="redirectTo" value={$link('/hunter') + '#sync'} />
          <input type="hidden" name="chapter" value={profile.chapter ?? ''} />
          <button class="action"
            >{fr ? 'Appliquer sur cet appareil' : 'Apply on this device'} · {profile.chapter ??
              full}</button
          >
        </form>
      {/if}
      <h3>{fr ? 'Sur mon Hunter ID' : 'On my Hunter ID'}</h3>
      <p>
        {fr
          ? 'La sauvegarde remplace les favoris et le chapitre du compte par ceux de cet appareil. Le carnet Hunter Earth reste sur cet appareil.'
          : 'Saving replaces the favorites and chapter on your account with those on this device. Your Hunter Earth notebook stays on this device.'}
      </p>
      {#if missing}
        <p class="warning">
          {fr
            ? 'Fusionne d’abord les favoris pour conserver les deux listes.'
            : 'Merge favorites first to keep both lists.'}
        </p>
      {/if}
      {#if $temporary}<p class="warning">
          {fr ? 'Stockage local indisponible.' : 'Local storage unavailable.'}
        </p>{/if}
      <button class="action primary" disabled={$temporary} on:click={() => run('save')}
        ><Icon name="sync" size={19} />{fr ? 'Remplacer la sauvegarde' : 'Replace backup'}</button
      >
    </div>
  {:else}
    <h2>{fr ? 'Mon compte' : 'My account'}</h2>
    <div class="panel">
      <h3>{profile.alias}</h3>
      <p>Hunter ID · {profile.id.slice(0, 8).toUpperCase()}</p>
      <p>
        {fr
          ? 'Garde ta clé secrète dans ton gestionnaire de mots de passe. Tu en auras besoin pour te reconnecter.'
          : 'Keep your secret key in your password manager. You will need it to sign in again.'}
      </p>
      <p>
        {fr
          ? 'Les données locales restent sur cet appareil après déconnexion.'
          : 'Local data stays on this device after sign-out.'}
      </p>
      <button class="action primary" on:click={() => run('logout')}
        ><Icon name="out" size={19} />{fr ? 'Déconnexion' : 'Sign out'}</button
      >
    </div>
    <details class="panel">
      <summary>
        {fr ? 'Supprimer mon compte' : 'Delete account'}
        <Icon name="next" size={18} />
      </summary>
      <form on:submit|preventDefault={() => run('delete', key.trim())}>
        <label
          >{fr
            ? 'Confirme avec ta clé secrète pour effacer le compte et fermer toutes les sessions.'
            : 'Enter your secret key to erase this account and end all sessions.'}
          <input
            type="password"
            required
            bind:value={key}
            autocomplete="off"
            placeholder={fr ? 'Clé secrète' : 'Secret key'}
          />
        </label>
        <button class="action danger"
          >{fr ? 'Supprimer définitivement' : 'Permanently delete'}</button
        >
      </form>
    </details>
  {/if}
  <p class="message" role="status">{message}</p>
</fieldset>

<style>
  fieldset h2 {
    font-size: clamp(1.6rem, 3vw, 2rem);
    margin: 0 0 1.5rem;
  }
  .panel h3 {
    font-size: 1.15rem;
  }
  h3:not(:first-child) {
    margin-top: 1.8rem;
  }
  p,
  label {
    display: block;
    color: var(--secondary);
    margin-top: 0.75rem;
    line-height: 1.6;
  }
  .action {
    margin-top: 1rem;
  }
  table {
    width: 100%;
    text-align: left;
    font-size: clamp(0.85rem, 2vw, 1rem);
  }
  th,
  td {
    padding: 0.8rem 0.25rem;
    border-bottom: 1px solid var(--outline);
    width: 33.33%;
  }
  th:not(:first-child),
  td {
    text-align: center;
  }
  th {
    font-weight: 600;
  }
  table a {
    color: var(--sky);
    text-decoration: underline;
    text-underline-offset: 0.25rem;
  }
  .warning {
    color: #ffda89;
  }
  details {
    margin-top: 1.8rem;
    border-top: 1px solid var(--outline);
    padding-top: 0.75rem;
  }
  summary,
  .action.danger {
    color: #ffb6b1;
  }
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
    list-style: none;
    font-weight: 600;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  details[open] summary :global(svg) {
    transform: rotate(90deg);
  }
  .action.danger {
    border-color: #e6958c91;
  }
  input {
    display: block;
    width: 100%;
    background: var(--ocean);
    color: white;
    padding: 0.8rem 1rem;
    border: 1px solid #8797a8;
    border-radius: 0.55rem;
    margin-top: 1rem;
  }
  @media (max-width: 390px) {
    .panel p,
    label {
      font-size: 0.92rem;
    }
    th,
    td {
      font-size: 0.79rem;
      padding-inline: 0.1rem;
    }
    .action {
      font-size: 0.85rem;
      padding-inline: 1rem;
    }
  }
</style>
