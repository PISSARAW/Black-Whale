<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import Explorer from './Explorer.svelte'
  import Archive from './Archive.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
</script>

<Seo
  title={$t.tourSources.seoTitle}
  description={$t.tourSources.seoDescription}
  jsonLd={breadcrumbSchema([
    { name: $t.common.home, path: $link('/') },
    { name: $t.nav.virtualTour, path: $link('/tour') },
    { name: $t.tourSources.breadcrumb, path: $link('/tour/sources') },
  ])}
/>

{#key data}<Explorer fr={$locale === 'fr'} chapters={data.chapters} />{/key}
<Archive />
