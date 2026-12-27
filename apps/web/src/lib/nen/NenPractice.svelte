<script lang="ts">
  import { locale } from '$lib/i18n'
  import { page } from '$app/stores'
  import { activeHatsu, hatsuGate, practiceOpen } from './hatsuState'
  import { nenSurface, usesSiteEffects } from './surface'
  import { tick, onDestroy } from 'svelte'
  import { link } from '$lib/i18n'
  import type VoyageDialog from '$lib/components/home/VoyageDialog.svelte'

  let component = $state<typeof VoyageDialog>()
  let dialog = $state<{ show: (mode: 'hatsu') => void }>()
  let loading = $state(false)
  const surface = $derived(nenSurface($page.url.pathname))
  const available = $derived(
    $activeHatsu &&
      !$hatsuGate &&
      (surface === 'practice' || surface === 'site' || surface === 'map'),
  )

  $effect(() => {
    if (!available) practiceOpen.set(false)
  })
  onDestroy(() => practiceOpen.set(false))

  async function train() {
    loading = true
    try {
      component = (await import('$lib/components/home/VoyageDialog.svelte')).default
      await tick()
      if (available) dialog?.show('hatsu')
    } finally {
      loading = false
    }
  }
</script>

{#if (surface === 'world' || available) && $activeHatsu?.kind === 'infection'}
  <a href={$link('/tour/morena')}>{$locale === 'fr' ? 'Table de Morena' : 'Morena’s table'}</a>
{/if}
{#if available && $activeHatsu}
  <button type="button" disabled={loading} onclick={train}>
    {$locale === 'fr' ? 'Entraînement' : 'Train'}
  </button>
  {#if surface === 'site' && usesSiteEffects('map', $activeHatsu) && !usesSiteEffects(surface, $activeHatsu)}
    <a href={$link('/ship')}>{$locale === 'fr' ? 'Carte' : 'Map'}</a>
  {/if}
  {#if component}
    {@const Dialog = component}
    <Dialog bind:this={dialog} bind:open={$practiceOpen} />
  {/if}
{/if}

<style>
  button,
  a {
    display: inline-block;
    margin: 0.35rem 0.5rem 0 0;
    padding: 0.35rem 0.55rem;
    color: var(--accent-gold-bright);
    background: transparent;
    border: 1px solid var(--line-default);
    border-radius: 0.4rem;
    font: inherit;
    font-size: 0.75rem;
    cursor: pointer;
  }
</style>
