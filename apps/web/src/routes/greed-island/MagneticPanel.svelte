<script lang="ts">
  import { onMount } from 'svelte'
  import DemoPlayerPicker from './DemoPlayerPicker.svelte'
  import type { DemoPlayerId } from './demoPlayers'

  let {
    options,
    onCast,
    onBack,
  }: {
    options: DemoPlayerId[]
    onCast: (player: DemoPlayerId) => void
    onBack: () => void
  } = $props()

  let heading: HTMLHeadingElement
  onMount(() => heading.focus({ preventScroll: true }))
</script>

<h2 bind:this={heading} tabindex="-1">Force magnétique</h2>
{#if options.length}
  <p>
    Choisis un joueur déjà rencontré que tu veux rejoindre. La carte sera consommée à l’arrivée.
  </p>
  <DemoPlayerPicker
    {options}
    label="Joueur à rejoindre"
    action="Rejoindre le joueur"
    onSelect={onCast}
  />
{:else}
  <p>Aucun joueur connu à rejoindre depuis cet endroit.</p>
{/if}
<button class="island-quiet" onclick={onBack}>Annuler le déplacement</button>
