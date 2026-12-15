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
    <p>D’Eta à la boutique de Masadora · Démo</p>
    <nav aria-label="Greed Island">
      <a href="https://greed-island.exploreblackwhale.com/"
        >{$locale === 'fr' ? 'Jouer en 3D' : 'Play Greed Island online'}</a
      >
      <a href="https://greed-island.exploreblackwhale.com/cards"
        >{$locale === 'fr' ? 'Cartes et sorts' : 'Greed Island card database'}</a
      >
      {#if $locale === 'en'}<a href="https://greed-island.exploreblackwhale.com/guide"
          >English guide</a
        >{/if}
    </nav>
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

<style>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1rem;
  }
  nav a {
    color: var(--island-accent);
    text-underline-offset: 0.2em;
  }
</style>
