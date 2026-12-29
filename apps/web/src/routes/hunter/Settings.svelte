<script lang="ts">
  import { link } from '$lib/i18n'
  import { favorites, mergeFavorites, temporary } from '../theories/favorites'
  import { compareBackup } from './backup'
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
  $: status = compareBackup({ chapter: limit, favorites: $favorites }, profile, fr)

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
    <div class="panel comparison">
      <table aria-label={fr ? 'Limite de lecture et favoris' : 'Reading limit and favorites'}>
        <thead>
          <tr>
            <th scope="col"><span class="sr-only">Source</span></th>
            <th scope="col">{fr ? 'Limite' : 'Limit'}</th>
            <th scope="col">
              <a href={$link('/theories/community') + '#favorites'}
                >{fr ? 'Favoris' : 'Favorites'}</a
              >
            </th>
          </tr>
        </thead>
        <tbody>
          {#each status.rows as row (row.label)}
            <tr>
              <th scope="row">{row.label}</th>
              <td>{row.limit}</td>
              <td>{row.total}</td>
            </tr>
          {/each}
        </tbody>
      </table>
      {#if status.sameSizeMismatch}
        <p>
          {fr
            ? 'Les deux listes ont la même taille, mais leur contenu diffère.'
            : 'The lists are the same size but contain different favorites.'}
        </p>
      {/if}
      <h3>{fr ? 'Sur cet appareil' : 'On this device'}</h3>
      {#if !status.missing && profile.chapter === limit}
        <p>
          {fr
            ? 'Cet appareil contient déjà les favoris et la limite de lecture du compte.'
            : 'This device already has the favorites and reading limit from your account.'}
        </p>
      {/if}
      {#if status.missing}
        <button class="action" on:click={restore}>
          {fr ? 'Ajouter les favoris du compte' : 'Add favorites from account'} · {status.missing}
        </button>
      {/if}
      {#if profile.chapter !== limit}
        <form method="POST" action="/spoiler-limit">
          <input type="hidden" name="redirectTo" value={$link('/hunter') + '#sync'} />
          <input type="hidden" name="chapter" value={profile.chapter ?? ''} />
          <button class="action">
            {#if profile.chapter === null}
              {fr ? 'Désactiver la limite de lecture' : 'Turn off the reading limit'}
            {:else}
              {fr ? 'Limiter au chapitre' : 'Limit to chapter'} {profile.chapter}
            {/if}
          </button>
        </form>
      {/if}
      <h3>{fr ? 'Sur mon Hunter ID' : 'On my Hunter ID'}</h3>
      {#if $temporary}
        <p class="warning">{fr ? 'Stockage local indisponible.' : 'Local storage unavailable.'}</p>
      {:else if status.current}
        <p>{status.title}</p>
      {:else}
        <p id="backup-effect">{status.effect}</p>
      {/if}
      {#if status.missing}
        <p class="warning">
          {fr
            ? 'Fusionne d’abord les favoris pour conserver les deux listes.'
            : 'Merge favorites first to keep both lists.'}
        </p>
      {/if}
      {#if !status.current || $temporary}
        <button
          class="action replace"
          disabled={$temporary}
          aria-describedby={$temporary ? undefined : 'backup-effect'}
          on:click={() => run('save')}
        >
          {fr ? 'Remplacer la sauvegarde' : 'Replace backup'}
        </button>
      {/if}
      <p class="earth-note">
        {fr
          ? 'Le carnet Hunter Earth reste sur cet appareil.'
          : 'Your Hunter Earth notebook stays on this device.'}
      </p>
    </div>
  {:else}
    <h2>{fr ? 'Gérer mon compte' : 'Manage my account'}</h2>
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
  .comparison .action {
    border-color: #536575;
  }
  .comparison .replace {
    background: #15273a;
    border-color: transparent;
  }
  .comparison p {
    max-width: 49ch;
    color: #c9d6e5;
  }
  .comparison .earth-note {
    margin-top: 1.5rem;
    font-size: 0.875rem;
    color: var(--secondary);
  }
  table {
    width: 100%;
    text-align: left;
    border-collapse: separate;
    border-spacing: 0;
    padding: 2px 1rem 3px;
    border-radius: var(--group-radius);
    background: var(--group);
    font-variant-numeric: tabular-nums;
  }
  th,
  td {
    padding: 0.8rem 0.25rem;
    border-bottom: 1px solid var(--outline);
  }
  th:first-child {
    padding-left: 0.5rem;
    width: 39%;
  }
  th:last-child,
  td:last-child {
    text-align: right;
    padding-right: 0.625rem;
  }
  tbody tr:last-child > * {
    border-bottom: 0;
  }
  thead th {
    color: #bedbfa;
  }
  th {
    font-weight: 600;
  }
  table a:hover {
    text-decoration: underline;
    text-underline-offset: 0.25rem;
  }
  .comparison .warning {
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
  @media (max-width: 700px) {
    table {
      padding: 1px 0.5625rem 2px;
      font-size: 0.875rem;
    }
    .comparison .action {
      width: 100%;
      font-size: 0.9375rem;
    }
    .comparison p {
      font-size: 0.9375rem;
    }
    .comparison .earth-note {
      font-size: 0.8125rem;
      text-align: center;
      max-width: none;
    }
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
