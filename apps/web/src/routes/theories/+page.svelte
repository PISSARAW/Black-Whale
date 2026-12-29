<script lang="ts">
  import { theoryEdition, locale, link } from '$lib/i18n'
  import { theoryCatalogueTitles } from '$lib/i18n/theoryPath'
  import type { PageData } from './$types'
  import Library from './workspace/Library.svelte'
  import Registry from './Registry.svelte'
  import CatalogueSeo from './CatalogueSeo.svelte'

  let { data }: { data: PageData } = $props()
  const title = $derived(theoryCatalogueTitles[$theoryEdition ?? $locale])
  function documentLink(path: string) {
    return $link(path + (data.historical ? '?chapter=' + data.chapter : ''))
  }
</script>

<CatalogueSeo {data} {title} {documentLink} />
{#if $theoryEdition}
  <Registry {data} {title} {documentLink} section="edition" />
{:else}
  <Library {data}>
    {#snippet panel(section)}
      <Registry {data} {title} {documentLink} {section} />
    {/snippet}
  </Library>
{/if}
