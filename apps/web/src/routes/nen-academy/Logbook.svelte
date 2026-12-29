<script lang="ts">
  import { link } from '$lib/i18n'
  import type { SaveStatus } from './sync'
  import type { Notebook } from './notebook'
  export let book: Notebook
  export let status: SaveStatus
  export let account: boolean
  export let fr: boolean
  export let retry: () => void
  export let importGuest: () => void
  let merged = false
  $: messages = fr
    ? {
        loading: 'Chargement…',
        saved: 'Hunter ID · Synchronisé',
        saving: 'Enregistrement…',
        guest: 'Sur cet appareil',
        offline: 'Synchronisation en attente',
        memory: 'Sauvegarde indisponible',
      }
    : {
        loading: 'Loading…',
        saved: 'Hunter ID · Synced',
        saving: 'Saving…',
        guest: 'On this device',
        offline: 'Sync pending',
        memory: 'Storage unavailable',
      }
</script>

<div class="log">
  <div>
    <strong>Missions · {book.missions.length}/10</strong>
    <span>{fr ? 'Sans indice' : 'Unaided'} · {book.perfect.length}</span>
  </div>
  <div>
    <span>Hatsu · {book.drafts.length}</span><span
      >{fr ? 'Défis d’arène' : 'Arena challenges'} · {book.arena.length}/4</span
    >
  </div>
  {#if book.perfect.includes(2)}<b>{fr ? 'Mention de terrain' : 'Field distinction'} ✓</b>{/if}
  <div>
    <span role="status">{messages[status]}</span>
    {#if status === 'offline'}<button on:click={retry}>{fr ? 'Réessayer' : 'Retry'}</button>
    {:else if !account && status !== 'loading'}<a href={$link('/hunter')}
        >{fr ? 'Connecter Hunter ID' : 'Connect Hunter ID'} →</a
      >
    {:else if merged}<span>{fr ? 'Données importées' : 'Imported'}</span>
    {:else if account}<button
        on:click={() => {
          importGuest()
          merged = true
        }}>{fr ? 'Importer cet appareil' : 'Import this device'}</button
      >{/if}
  </div>
</div>

<style>
  .log {
    padding: 10px 12px 14px;
    display: grid;
    gap: 6px;
    border-bottom: 1px solid var(--line-default);
    font-size: 0.84rem;
  }
  .log div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  b,
  a,
  button {
    color: var(--gold);
  }
  a,
  button {
    display: inline-flex;
    align-items: center;
    min-height: 40px;
  }
</style>
