<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema, collectionSchema, publisherSchema } from '$lib/seo/schema'
  import { resources } from '../journeyReader'
  import JourneyDesk from '../JourneyDesk.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const index = $derived(fr ? 'Parcours du Black Whale' : 'Black Whale journeys')
  const links = $derived([
    ...resources(data, fr).flatMap((g) => g.links),
    { path: data.paths.map, name: data.place },
    ...data.stages.map((s) => ({ path: s.timeline, name: s.title })),
    ...(data.question ? [{ path: data.paths.question, name: data.question }] : []),
    ...(data.paths.view
      ? [{ path: data.paths.view, name: fr ? 'Reconstitution 3D' : '3D reconstruction' }]
      : []),
  ])
</script>

<Seo
  title={data.title + ' · ' + index}
  description={data.focus}
  jsonLd={[
    collectionSchema({
      name: data.title,
      path: $link(data.href),
      description: data.focus,
      items: links.map((l) => ({ ...l, path: $link(l.path) })),
    }),
    breadcrumbSchema([
      { name: index, path: $link('/journeys') },
      { name: data.title, path: $link(data.href) },
    ]),
    publisherSchema(),
  ]}
/>
<JourneyDesk journeys={data.journeys} selected={data.slug} />
