<script lang="ts">
  import { onMount } from 'svelte'
  import { locale } from '$lib/i18n'
  import { createCinemaSession } from '$lib/cinema/session.svelte'
  let { children } = $props()
  const library = createCinemaSession()
  onMount(() => {
    void library.load()
  })
</script>

{#if library.failed}
  <p role="status">
    {$locale === 'fr'
      ? 'Bibliothèque indisponible ou modifications non enregistrées.'
      : 'Library unavailable or changes not saved.'}
    <button onclick={() => library.retry()}>{$locale === 'fr' ? 'Réessayer' : 'Retry'}</button>
  </p>
{/if}
{@render children()}

<style>
  p {
    padding: 0.8rem 5%;
    color: #efbd78;
    background: #231d19;
  }
  button {
    margin-left: 0.5rem;
    text-decoration: underline;
  }
</style>
