<script lang="ts">
  let {
    canOpen,
    bookOpen,
    onBook,
  }: {
    canOpen: boolean
    bookOpen: boolean
    onBook: () => void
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
  {#if canOpen}
    <button class="island-quiet" onclick={onBook} disabled={bookOpen}>Ouvrir le classeur</button>
  {/if}
</header>
