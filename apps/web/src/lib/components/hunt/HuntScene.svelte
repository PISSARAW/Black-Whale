<script lang="ts">
  import type { ComponentProps } from 'svelte'
  import TourScene from '$lib/components/tour/TourScene.svelte'

  type Props = Omit<ComponentProps<typeof TourScene>, 'nenAvailability'> & {
    active: boolean
    duelling: boolean
    lighting: 'normal' | 'low' | 'blackout'
  }

  let {
    active,
    duelling,
    lighting,
    tierId = $bindable(),
    position = $bindable(),
    heading = $bindable(),
    currentSpace = $bindable(),
    engaged = $bindable(),
    unavailable = $bindable(),
    jumpTo = $bindable(),
    jumpAt = $bindable(),
    jumpHeading = $bindable(),
    ...scene
  }: Props = $props()

  let nenAvailability = $derived(
    duelling
      ? {
          ren: 'Le duel contrôle Ren via Ken.',
          en: 'En est interrompu au contact.',
          shu: 'Aucun objet libre pendant le duel.',
          on: 'On n’est pas maîtrisé dans ce contrat.',
          action: 'F frappe pendant le duel.',
        }
      : {
          in: 'In exige un duel dans ce mode.',
          ken: 'Ken exige un adversaire engagé.',
          ko: 'Ko exige une cible de duel.',
          ryu: 'Ryu exige une cible de duel.',
          on: 'On n’est pas maîtrisé dans ce contrat.',
          action: 'Visez un objet imprégnable.',
        },
  )
</script>

<!-- The opaque briefing needs no WebGL scene competing with its controls. -->
{#if active}
  <div
    class="hunt-render h-full"
    class:blackout={lighting === 'blackout'}
    class:low={lighting === 'low'}
  >
    <TourScene
      {...scene}
      bind:tierId
      bind:position
      bind:heading
      bind:currentSpace
      bind:engaged
      bind:unavailable
      bind:jumpTo
      bind:jumpAt
      bind:jumpHeading
      {nenAvailability}
    />
  </div>
{/if}

<style>
  .blackout :global(canvas) {
    filter: brightness(0.5);
  }
  .low :global(canvas) {
    filter: brightness(0.75);
  }
</style>
