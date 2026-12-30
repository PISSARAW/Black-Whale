<script lang="ts">
  import type { PageData } from './$types'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema, collectionSchema, publisherSchema } from '$lib/seo/schema'
  import { link, locale, t } from '$lib/i18n'
  import { catalogue } from './catalogue'
  import Archive from './Archive.svelte'
  let { data }: { data: PageData } = $props()
  const abilities = $derived(catalogue(data, $locale))
</script>

<Seo
  title={$t.abilities.seoTitle}
  description={$t.abilities.seoDescription}
  jsonLd={[
    collectionSchema({
      name: $t.abilities.title,
      path: $link('/abilities'),
      description: $t.abilities.seoDescription,
      modifiedAt: data.modifiedAt,
      items: abilities.map((ability) => ({
        name: ability.name,
        path: $link(`/abilities/${ability.id}`),
      })),
    }),
    publisherSchema(),
    breadcrumbSchema([
      { name: $t.common.home, path: $link('/') },
      { name: $t.abilities.breadcrumb, path: $link('/abilities') },
    ]),
  ]}
/>

{#key data.spoilerLimit}
  <Archive {data} {abilities} />
{/key}
