<script lang="ts">
  import { page } from '$app/stores'
  import { absoluteUrl } from '$lib/seo/config'
  import { resultCard } from '$lib/seo/appCard'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema } from '$lib/seo/schema'
  import { link } from '$lib/i18n'
  import { fightingCopy } from '../../../routes/fighting/fightingCopy'
  export let language: 'fr' | 'en'
  $: copy = fightingCopy(language)
</script>

<Seo
  card={resultCard('fighting', $page.url)}
  title={language === 'fr'
    ? 'Black Whale Clash · Jeu de combat Hunter × Hunter en ligne'
    : 'Black Whale Clash · Hunter × Hunter browser fighting game'}
  description={copy.intro}
  jsonLd={[
    ...($page.url.pathname.endsWith('/fighting')
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'VideoGame',
            name: 'Black Whale Clash',
            url: absoluteUrl($link('/fighting')),
            inLanguage: language,
            gamePlatform: 'Web browser',
            genre: 'Fighting',
            description: copy.intro,
            isAccessibleForFree: true,
          },
        ]
      : []),
    breadcrumbSchema([
      { name: 'Black Whale', path: $link('/') },
      { name: language === 'fr' ? 'Modes jouables' : 'Playable modes', path: $link('/tour/modes') },
      { name: 'Black Whale: Clash', path: $link('/fighting') },
    ]),
  ]}
/>
