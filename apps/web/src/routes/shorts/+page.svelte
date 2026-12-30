<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { locale } from '$lib/i18n'
  import { screenings } from './programme'
  import Theatre from './Theatre.svelte'
  import type { PageData } from './$types'
  import './theatre.css'
  import './panels.css'
  import './mobile.css'
  let { data }: { data: PageData } = $props()
  const limit = $derived(data.spoilerFilter.limit)
  const shows = $derived(screenings(limit, $locale))
  const description = $derived(
    $locale === 'fr'
      ? 'Les Shorts Hunter × Hunter d’Explore Black Whale dans la salle de cinéma 3D du navire.'
      : 'Watch Explore Black Whale’s Hunter × Hunter Shorts in the ship’s 3D cinema.',
  )
</script>

<Seo
  title="YouTube Shorts"
  {description}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: shows.map((show, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: show.title,
      url: show.url,
    })),
  }}
/>
{#key $locale + '-' + limit}
  <Theatre {shows} {limit} />
{/key}
