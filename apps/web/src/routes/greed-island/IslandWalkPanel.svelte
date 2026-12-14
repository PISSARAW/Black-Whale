<script lang="ts">
  let {
    walkTarget,
    atTrailStart,
    arrivedWithDeparture,
    onAdvance,
    button = $bindable(),
  }: {
    walkTarget: string
    atTrailStart: boolean
    arrivedWithDeparture: boolean
    onAdvance: () => void
    button?: HTMLButtonElement
  } = $props()
</script>

<h2>Rejoins {walkTarget}</h2>
{#if arrivedWithDeparture}
  <p role="status">Départ t’a ramené à l’accueil d’Eta.</p>
{/if}
{#if atTrailStart}
  <p>Quitte la place par le nord. Le sentier traverse une forêt puis un passage rocheux.</p>
{:else}
  <p>Utilise ↑, Z ou W, ou avance avec le bouton.</p>
{/if}
<button class="island-primary" bind:this={button} onclick={onAdvance}>Avancer</button>
