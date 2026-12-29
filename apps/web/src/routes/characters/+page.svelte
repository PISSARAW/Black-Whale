<script lang="ts">
  import Directory from './Directory.svelte'
  import { characterQuestions } from '$lib/seo/characterQuestions'
  import type { PageData } from './$types'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema, collectionSchema } from '$lib/seo/schema'
  import { link, t, locale } from '$lib/i18n'

  let { data }: { data: PageData } = $props()
</script>

<Seo
  title={$t.registry.seoTitle}
  description={$t.registry.seoDescription((data.characters ?? []).length)}
  jsonLd={[
    ...characterQuestions(data.answers, $locale, '/characters'),
    collectionSchema({
      name: $t.registry.collectionName,
      path: $link('/characters'),
      description: $t.registry.collectionDescription,
      items: (data.characters ?? []).map((character: { id: string; canonicalName: string }) => ({
        name: character.canonicalName,
        path: $link(`/characters/${character.id}`),
      })),
    }),
    breadcrumbSchema([
      { name: $t.common.home, path: $link('/') },
      { name: $t.nav.characters, path: $link('/characters') },
    ]),
  ]}
/>

<Directory directory={data} profile={data.preview} />
