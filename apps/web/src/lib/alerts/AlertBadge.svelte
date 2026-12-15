<script lang="ts">
  import { onMount } from 'svelte'
  import { locale, routePath, link } from '$lib/i18n'
  import { refresh, restore, settings, unread } from './client'
  import { storageKey } from './model'
  export let limit: number | null
  let mounted = false
  $: watching = $settings.rules.some((r) => !r.paused)
  $: needed = watching || $routePath === '/alerts'
  $: if (mounted && needed) reload(limit, $locale, $routePath === '/alerts')
  function reload(_limit: number | null, language: typeof $locale, _onAlerts: boolean) {
    void refresh(language, true)
  }
  function update() {
    if (needed && !document.hidden) void refresh($locale, true)
  }
  function sync(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) restore()
  }
  onMount(() => {
    restore()
    mounted = true
    const timer = setInterval(() => {
      if (watching && !document.hidden) void refresh($locale)
    }, 300000)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', update)
    }
  })
</script>

<div>
  {#if $unread.length}
    <a
      href={$link('/alerts')}
      aria-label={($locale === 'fr' ? 'Alertes non lues' : 'Unread alerts') +
        ' · ' +
        $unread.length}>{$unread.length}</a
    >
  {/if}
</div>

<style>
  div {
    display: grid;
    place-items: center;
  }
  a {
    background: var(--accent-gold-bright);
    color: var(--surface-void);
    font-weight: 700;
    min-width: 1.75rem;
    text-align: center;
    padding: 0.2rem;
    border-radius: 2rem;
    font-size: 0.84rem;
  }
</style>
