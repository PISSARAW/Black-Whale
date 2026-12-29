<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { shipWalk } from '$lib/tour/shipWalk.svelte'
  import type { Ship } from '$lib/tour/blueprint'
  import type { TourNavigationState } from '$lib/tour/pageNavigationState.svelte'
  let { navigation, ship }: { navigation: TourNavigationState; ship: Ship } = $props()
  const guide = shipWalk()
  let fr = $derived($locale === 'fr')
  let destination = $derived(guide.route?.path.at(-1))
  let next = $derived(guide.route?.path[guide.step + 1])
  let current = $derived(guide.route?.path[guide.step])
  function advance() {
    const space = next && ship.spaces.get(next.space)
    if (!space) return
    navigation.goToSpace(space)
    guide.advance()
  }
</script>

{#if destination && guide.route && guide.href}
  <nav class="walk-directions" aria-label={fr ? 'Trajet en 3D' : '3D route'}>
    <a data-hatsu-pass href={$link(guide.href)}
      ><span aria-hidden="true">←</span> {fr ? 'Retour au trajet' : 'Resume on map'}</a
    >
    <div aria-live="polite">
      <strong>
        {next ? 'Destination' : fr ? 'Arrivée' : 'Arrived'} · {fr
          ? destination.nameFr
          : destination.name}
      </strong>
      <span>
        {guide.step + 1} / {guide.route.path.length}
        {#if next && next !== destination}
          · {fr ? 'Puis ' + next.nameFr : 'Next ' + next.name}
        {:else if next && current}
          · {fr ? current.nameFr : current.name}
        {/if}
      </span>
    </div>
    {#if next}<button onclick={advance}>{fr ? 'Étape suivante' : 'Next step'} →</button>{/if}
  </nav>
{/if}

<style>
  :global(.tour-workspace.immersive .scene-frame:has(.walk-directions)) {
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
  }
  /* Keep the Nen control above the guide, including in split view. */
  :global(body:has(.tour-workspace.immersive .walk-directions) .hatsu-dock:not(:has(.picker))) {
    margin-bottom: calc(4rem + env(safe-area-inset-bottom));
  }
  :global(.tour-workspace.immersive) nav {
    margin: 0;
    border-radius: 0;
    border-top: 1px solid #6cc3ac47;
    padding-bottom: max(0.35rem, env(safe-area-inset-bottom));
  }
  :global(.tour-workspace.immersive) nav div {
    min-width: 0;
  }
  strong,
  div span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.45rem 1rem;
    padding: 0.5rem 0.85rem;
    background: #103a37;
    color: #eefbf7;
    font-size: 0.85rem;
    border-radius: 0.5rem;
    margin-block: 0.4rem;
  }
  div {
    display: grid;
    gap: 0.1rem;
    flex: 1 1 11rem;
  }
  span {
    color: #c0e8df;
    font-size: 0.8rem;
  }
  a,
  button {
    gap: 0.4rem;
    display: flex;
    align-items: center;
    min-height: 44px;
    background: none;
    border: 0;
    color: #ffda8b;
    font-size: 0.84rem;
    padding: 0;
    cursor: pointer;
    text-decoration: none;
  }
  a:hover,
  button:hover {
    text-decoration: underline;
  }
  @media (max-width: 600px) {
    :global(body:has(.tour-workspace.immersive .walk-directions) .hatsu-dock:not(:has(.picker))) {
      margin-bottom: calc(6.75rem + env(safe-area-inset-bottom));
    }
    div {
      order: -1;
      flex-basis: 100%;
    }
    nav {
      gap: 0 0.5rem;
      padding-bottom: 0;
    }
  }
</style>
