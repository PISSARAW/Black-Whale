<script lang="ts">
  import { onMount } from 'svelte'
  import { locale } from '$lib/i18n'
  import Icon from './Icon.svelte'
  const scope = '/games/offline/'
  const fr = $derived($locale === 'fr')
  let status = $state<'checking' | 'idle' | 'busy' | 'ready' | 'failed' | 'unsupported'>('checking')
  onMount(() => {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) {
      status = 'unsupported'
      return
    }
    void navigator.serviceWorker
      .getRegistration(scope)
      .then((reg) => {
        status = reg?.active?.scriptURL === location.origin + scope + 'worker.js' ? 'ready' : 'idle'
      })
      .catch(() => (status = 'unsupported'))
  })
  function activate(worker: ServiceWorker) {
    return new Promise<void>((resolve, reject) => {
      function change() {
        if (worker.state === 'activated') resolve()
        if (worker.state === 'redundant') reject()
      }
      worker.addEventListener('statechange', change)
      change()
    })
  }
  async function install() {
    status = 'busy'
    try {
      const registration = await navigator.serviceWorker.register(scope + 'worker.js', { scope })
      const worker = registration.installing ?? registration.waiting ?? registration.active
      if (!worker) throw new Error()
      await activate(worker)
      status = 'ready'
    } catch {
      status = 'failed'
    }
  }
</script>

<section class="offline">
  <div>
    <h2>{fr ? 'Jeu hors ligne' : 'Offline play'}</h2>
    <p class="note">
      {fr
        ? 'Retrouve les six paires de jaquettes, même sans réseau. Ton record reste sur cet appareil.'
        : 'Match six pairs of covers without a connection. Your best score stays on this device.'}
    </p>
    {#if status === 'failed'}<p role="alert">
        {fr
          ? 'Téléchargement interrompu. Vérifie la connexion et l’espace disponible.'
          : 'Download interrupted. Check your connection and free space.'}
      </p>{/if}
  </div>
  {#if status === 'ready'}
    <a class="action" data-sveltekit-reload href={scope + 'index.html?lang=' + $locale}
      ><Icon name="play" size={16} />{fr ? 'Jouer hors ligne' : 'Play offline'}</a
    >
  {:else if status === 'unsupported'}
    <small
      >{fr
        ? 'Stockage hors ligne indisponible sur ce navigateur.'
        : 'Offline storage unavailable in this browser.'}</small
    >
  {:else}
    <button class="action" disabled={status === 'busy' || status === 'checking'} onclick={install}>
      {status === 'busy'
        ? fr
          ? 'Téléchargement…'
          : 'Downloading…'
        : fr
          ? 'Télécharger le jeu de paires'
          : 'Download pairs game'}
    </button>
  {/if}
</section>

<style>
  .offline {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    padding: 1.75rem 0;
    border-block: 1px solid var(--stroke);
    margin-top: 2rem;
  }
  .offline .note {
    margin: 0.4rem 0 0;
  }
</style>
