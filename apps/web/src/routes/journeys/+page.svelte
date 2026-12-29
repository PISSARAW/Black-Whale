<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { collectionSchema, publisherSchema } from '$lib/seo/schema'
  import JourneyDesk from './JourneyDesk.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Parcours du Black Whale' : 'Black Whale journeys')
  const description = $derived(
    fr
      ? 'Suivez les intrigues de la guerre de succession, scène par scène, du chapitre au plan du Black Whale.'
      : 'Follow Succession War storylines scene by scene, from the chapter to the Black Whale map.',
  )
</script>

<Seo
  {title}
  {description}
  jsonLd={[
    collectionSchema({
      name: title,
      path: $link('/journeys'),
      description,
      items: data.journeys.map((item) => ({ name: item.title, path: $link(item.href) })),
    }),
    publisherSchema(),
  ]}
/>
<JourneyDesk journeys={data.journeys} />
