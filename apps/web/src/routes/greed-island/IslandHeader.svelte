<script lang="ts">
  import { page } from '$app/stores'
  import { resultCard } from '$lib/seo/appCard'
  import Seo from '$lib/components/Seo.svelte'
  import { locale } from '$lib/i18n'
  import { cities, type CityPose } from './cityMap'
  let {
    canOpen,
    bookOpen,
    onBook,
    cityEntrance,
    onExplore,
  }: {
    canOpen: boolean
    bookOpen: boolean
    onBook: () => void
    cityEntrance: CityPose | null
    onExplore: (pose: CityPose) => void
  } = $props()
</script>

<Seo
  card={resultCard('greed-island', $page.url)}
  title={$locale === 'fr'
    ? 'Explore Greed Island — D’Eta à Masadora'
    : 'Explore Greed Island — French demo'}
  description={$locale === 'fr'
    ? 'Démo de Greed Island en français. Remportez le tournoi d’Antokiba puis obtenez vos premiers sorts à Masadora.'
    : 'Explore Greed Island in this French-language Hunter × Hunter fan demo. Visit Antokiba and find your first spells in Masadora.'}
/>

<header class="island-header">
  <div>
    <h1 id="greed-island-title">Explore <em>Greed Island</em></h1>
    <p>D’Eta à la boutique de Masadora</p>
  </div>
  {#if cityEntrance}
    <button class="island-primary" onclick={() => cityEntrance && onExplore(cityEntrance)}>
      Explorer {cities[cityEntrance.city].name}
    </button>
  {/if}
  {#if canOpen}
    <button class="island-quiet" onclick={onBook} disabled={bookOpen}>Ouvrir le classeur</button>
  {/if}
</header>
