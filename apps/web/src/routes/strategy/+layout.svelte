<script lang="ts">
  import { page } from '$app/state'
  import { locale } from '$lib/i18n'
  import type { LayoutProps } from './$types'
  let { children }: LayoutProps = $props()
</script>

<svelte:head><title>{$locale === 'fr' ? 'Stratégie' : 'Strategy'} · Black Whale</title></svelte:head
>

{#key [page.url.searchParams.get('scenario'), page.data.spoilerFilter?.limit].join('/')}
  {@render children()}
{/key}
