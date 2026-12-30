<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema, collectionSchema, publisherSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'
  import Topic from './Topic.svelte'
  import '../questions.css'
  let { data }: { data: PageData } = $props()
  const back = $derived($locale === 'fr' ? 'Questions sur le Black Whale' : 'Black Whale questions')
  const title = $derived(data.title + ' · Hunter × Hunter')
  const description = $derived(data.cards[0].question + ' ' + data.cards[0].answer)
</script>

<Seo
  {title}
  {description}
  jsonLd={[
    collectionSchema({
      name: title,
      description,
      path: $link(data.path),
      items: data.cards.map((c) => ({ name: c.question, path: $link(data.path + '#' + c.id) })),
    }),
    breadcrumbSchema([
      { name: 'Explore Black Whale', path: $link('/') },
      { name: back, path: $link('/questions') },
      { name: data.title, path: $link(data.path) },
    ]),
    publisherSchema(),
  ]}
/>
{#key data.path + '-' + data.index.cap + '-' + $locale}
  <Topic {data} />
{/key}
