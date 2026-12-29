<script lang="ts">
  import { tick } from 'svelte'
  import HunterMark from './HunterMark.svelte'
  import Services from './Services.svelte'
  import ArchiveIcon from './ArchiveIcon.svelte'
  import Icon from './Icon.svelte'
  import type { Run } from './account'

  export let fr: boolean
  export let mastery: boolean
  export let run: Run
  export let busy: boolean
  export let ready: boolean
  export let message: string
  export let invalidKey: boolean
  export let issued: string
  export let onSaved: () => void
  let create = false
  let alias = ''
  let key = ''
  let show = false
  let copied = false

  let field: HTMLInputElement

  async function select(signup: boolean) {
    if (create === signup) return
    create = signup
    show = false
    invalidKey = false
    message = ''
    key = ''
    await tick()
    field?.focus()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(issued)
      copied = true
      message = ''
    } catch {
      message = fr
        ? 'Sélectionne la clé pour la copier manuellement.'
        : 'Select the key to copy it manually.'
    }
  }
</script>

<section class="access" aria-labelledby="access-title">
  <div class="wrap">
    <div class="gate">
      <header>
        <HunterMark />
        <h1 id="access-title">
          {#if issued}
            {fr ? 'Garde ta clé secrète' : 'Save your secret key'}
          {:else if create}
            {fr ? 'Créer un compte' : 'Create account'}
          {:else}
            {fr ? 'Connexion' : 'Sign in'}
          {/if}
        </h1>
        {#if issued}
          <p>
            {fr
              ? 'Cette clé ne s’affichera qu’une fois. Enregistre-la dans ton gestionnaire de mots de passe et ne la partage jamais.'
              : 'This key appears only once. Save it in your password manager and never share it.'}
          </p>
        {:else if create}
          <p>
            {fr
              ? 'Choisis un pseudo privé. Ta limite de lecture actuelle sera enregistrée.'
              : 'Choose a private alias. Your current reading limit will be saved.'}
          </p>
        {:else}
          <p>
            {fr
              ? 'Utilise la clé affichée à la création de ton compte.'
              : 'Use the key shown when you created your account.'}
          </p>
        {/if}
      </header>
      <div class="controls">
        {#if issued}
          <code>{issued}</code>
          <div class="actions">
            <button class="text-action" on:click={copy}>
              <Icon name={copied ? 'check' : 'copy'} size={18} />
              {copied ? (fr ? 'Clé copiée' : 'Key copied') : fr ? 'Copier la clé' : 'Copy key'}
            </button>
            <button class="action primary" on:click={onSaved}>
              {fr ? 'J’ai sauvegardé ma clé' : 'I saved my key'}
            </button>
          </div>
        {:else if !ready}
          {#if message}
            <button class="action primary" disabled={busy} on:click={() => run('read')}
              >{fr ? 'Réessayer' : 'Retry'}</button
            >
          {:else}
            <p role="status">{fr ? 'Chargement du compte…' : 'Loading account…'}</p>
          {/if}
        {:else}
          <fieldset disabled={busy} aria-label="Hunter ID">
            {#if create}
              <form on:submit|preventDefault={() => run('create', alias.trim())}>
                <div class="field">
                  <label for="hunter-alias">{fr ? 'Pseudo privé' : 'Private alias'}</label>
                  <input
                    id="hunter-alias"
                    required
                    maxlength="32"
                    pattern=".*\S.*"
                    bind:this={field}
                    bind:value={alias}
                    autocomplete="nickname"
                  />
                </div>
                <p class="hint">
                  {fr
                    ? 'Aucun e-mail requis. Tu recevras une clé secrète, le seul moyen de te connecter.'
                    : 'No email needed. You’ll get a secret key, the only way to sign in.'}
                </p>
                <div class="actions">
                  <button class="text-action" type="button" on:click={() => select(false)}>
                    {fr ? 'Connexion' : 'Sign in'}
                  </button>
                  <button class="action primary"
                    >{fr ? 'Créer mon Hunter ID' : 'Create Hunter ID'}</button
                  >
                </div>
              </form>
            {:else}
              <form on:submit|preventDefault={() => run('login', key.trim())}>
                <div class="field" class:invalid={invalidKey}>
                  <label for="hunter-key">{fr ? 'Clé secrète' : 'Secret key'}</label>
                  <input
                    id="hunter-key"
                    aria-invalid={invalidKey || undefined}
                    aria-describedby={invalidKey ? 'hunter-key-error' : undefined}
                    on:input={() => (invalidKey = false)}
                    type={show ? 'text' : 'password'}
                    required
                    bind:this={field}
                    bind:value={key}
                    autocomplete="current-password"
                    autocapitalize="off"
                    spellcheck="false"
                  />
                  <button
                    type="button"
                    class="eye"
                    aria-label={show
                      ? fr
                        ? 'Masquer la clé'
                        : 'Hide key'
                      : fr
                        ? 'Afficher la clé'
                        : 'Show key'}
                    on:click={() => (show = !show)}
                  >
                    <Icon name={show ? 'hidden' : 'eye'} />
                  </button>
                </div>
                {#if invalidKey}
                  <p class="key-error" id="hunter-key-error" role="alert">
                    <span aria-hidden="true">!</span>
                    {fr
                      ? 'Clé incorrecte. Vérifie que tu l’as copiée en entier.'
                      : 'Incorrect key. Check that you copied the entire key.'}
                  </p>
                {/if}
                <details>
                  <summary>
                    {fr ? 'Où trouver ma clé ?' : 'Where can I find my key?'}
                    <Icon name="down" size={16} />
                  </summary>
                  <p>
                    {fr
                      ? 'La clé s’affiche une seule fois à la création du compte. Vérifie ton gestionnaire de mots de passe. Sans copie, la clé ne peut pas être récupérée.'
                      : 'Your key is shown once when you create your account. Check your password manager. Without a saved copy it cannot be recovered.'}
                  </p>
                </details>
                <div class="actions">
                  <button class="text-action" type="button" on:click={() => select(true)}>
                    {fr ? 'Créer un compte' : 'Create account'}
                  </button>
                  <button class="action primary">{fr ? 'Me connecter' : 'Sign in'}</button>
                </div>
              </form>
            {/if}
          </fieldset>
        {/if}
        <p class="message" role="status">{message}</p>
      </div>
    </div>
    {#if !issued}
      <nav aria-label={fr ? 'Sur cet appareil' : 'On this device'}>
        <a href="#earth-book">
          <ArchiveIcon name="globe" size={22} />{fr
            ? 'Mon carnet Hunter Earth'
            : 'My Hunter Earth notebook'}
        </a>
        <Services {fr} {mastery} />
      </nav>
    {/if}
  </div>
</section>

<style>
  .access {
    min-height: calc(100svh - var(--header-height));
    display: grid;
    place-items: center;
    padding: 3rem var(--page-gutter) clamp(3rem, 11svh, 8rem);
  }
  .wrap {
    width: min(100%, 58rem);
    min-width: 0;
  }
  .gate {
    --field-bg: var(--sheet);
    display: grid;
    grid-template-columns: minmax(0, 0.88fr) minmax(0, 1fr);
    gap: clamp(2.5rem, 6vw, 5rem);
    padding: clamp(2rem, 4vw, 3.25rem);
    min-height: 22rem;
    background: var(--field-bg);
    border-radius: 1.15rem;
    align-content: center;
  }
  .gate h1 {
    font-size: clamp(2rem, 3.2vw, 2.5rem);
    line-height: 1.16;
    margin: 1.5rem 0 0.85rem;
    letter-spacing: -0.035em;
    font-weight: 500;
  }
  p {
    color: var(--secondary);
    line-height: 1.6;
  }
  header p {
    max-width: 31ch;
    color: #c4d2df;
    text-wrap: balance;
  }
  .controls {
    padding-top: 3.5rem;
  }
  .field {
    position: relative;
    display: flex;
    align-items: center;
    border: 1px solid var(--sky);
    border-radius: 0.55rem;
  }
  .field:focus-within {
    box-shadow: inset 0 0 0 1px var(--sky);
  }
  label {
    position: absolute;
    top: 0;
    transform: translateY(-53%);
    padding-inline: 0.35rem;
    left: 0.7rem;
    background: var(--field-bg);
    color: #d7e2ee;
    font-size: 0.86rem;
    font-weight: 600;
  }
  .field:focus-within label {
    color: var(--sky);
  }
  .field.invalid {
    border-color: #ffb6ae;
    box-shadow: inset 0 0 0 1px #ffb6ae;
  }
  .field.invalid label,
  .key-error {
    color: #ffb6ae;
  }
  .key-error {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    margin: 0.5625rem 0 1px;
    font-size: 0.875rem;
    line-height: 1.45;
  }
  .key-error span {
    flex: 0 0 1rem;
    background: #ffb6ae;
    color: #391817;
    border-radius: 50%;
    text-align: center;
    font-size: 0.75rem;
    font-weight: 800;
    line-height: 1rem;
  }
  input {
    flex: 1;
    width: 0;
    min-width: 0;
    background: transparent;
    height: 3.6rem;
    padding: 0.5rem 1rem;
    outline: none;
    border-radius: inherit;
  }
  .eye {
    display: grid;
    place-items: center;
    height: 44px;
    width: 44px;
    margin-right: 0.25rem;
    color: var(--secondary);
  }
  details,
  .hint {
    font-size: 0.9rem;
  }
  .hint {
    margin-top: 0.85rem;
  }
  summary,
  .text-action,
  nav a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--sky);
    font-weight: 600;
    gap: 0.45rem;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  details[open] summary :global(svg) {
    transform: rotate(180deg);
  }
  .actions,
  nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem 1rem;
    flex-wrap: wrap;
  }
  .actions {
    margin-top: 2rem;
    font-size: 0.94rem;
  }
  code {
    display: block;
    overflow-wrap: anywhere;
    padding: 1rem;
    border: 1px solid var(--outline);
    border-radius: 0.55rem;
    background: #070d14;
    user-select: all;
  }
  nav {
    padding: 0.5rem 1rem 0;
    align-items: flex-start;
  }
  nav a {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--secondary);
  }
  .eye:hover,
  .text-action:hover,
  summary:hover,
  nav a:hover {
    color: white;
  }
  @media (max-width: 840px) {
    .access {
      padding: clamp(1.25rem, 3.5svh, 2.5rem) 1.5rem 1.5rem;
      align-items: start;
    }
    .wrap {
      display: flex;
      flex-direction: column;
      max-width: 28rem;
      min-height: 100%;
    }
    .gate {
      --field-bg: var(--ocean);
      display: block;
      align-content: start;
      padding: 0;
      flex: 1;
    }
    .gate h1 {
      margin-top: 1.3rem;
    }
    .controls {
      padding: 2rem 0 2.5rem;
    }
    .actions {
      margin-top: 1.75rem;
    }
    nav {
      border-top: 1px solid var(--outline);
      padding: 0.75rem 0 0;
      gap: 0 0.5rem;
    }
  }
  @media (max-width: 440px) {
    nav {
      display: grid;
      gap: 0;
    }
    .actions {
      column-gap: 0.5rem;
    }
    .action.primary {
      padding-inline: 1rem;
    }
  }
  @media (max-width: 360px) {
    .access {
      padding-inline: 1rem;
    }
    .actions {
      font-size: 0.88rem;
    }
  }
</style>
