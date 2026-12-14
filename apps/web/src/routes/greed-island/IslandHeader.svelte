<script lang="ts">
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

<svelte:head>
  <title>Explore Greed Island — D’Eta à Masadora</title>
  <meta
    name="description"
    content="Prototype jouable de Greed Island. Remportez le tournoi d’Antokiba puis obtenez vos premiers sorts à Masadora."
  />
</svelte:head>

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
