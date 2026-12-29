<script lang="ts">
  import { t } from '$lib/i18n'
  import type { VisitWalk } from '$lib/tour/visitWalk.svelte'
  import type { TourNavigationState } from '$lib/tour/pageNavigationState.svelte'
  import { visitWords as words, visitName } from '$lib/tour/visitWords'
  import { tourWords } from '$lib/tour/workspaceWords'
  import TourPlanViewport from './TourPlanViewport.svelte'
  import WalkIcon from './WalkIcon.svelte'
  let {
    walk,
    navigation,
    immersive,
  }: { walk: VisitWalk; navigation: TourNavigationState; immersive: boolean } = $props()
</script>

<aside class="split-panel" class:immersive aria-label={$words.map}>
  <header>
    <div>
      <small>{$visitName(walk.plan?.tier)}</small><strong
        >{$visitName(navigation.currentSpace ?? undefined)}</strong
      >
    </div>
    <button
      aria-label={$tourWords.close + ' · ' + $words.split}
      title={$tourWords.close}
      onclick={() => (walk.prefs.split = false)}><WalkIcon name="close" /></button
    >
  </header>
  {#if walk.plan}
    {#key walk.plan.tier.id}
      <TourPlanViewport
        plan={walk.plan}
        position={navigation.position}
        heading={navigation.heading}
        currentSpaceId={navigation.currentSpace?.id ?? null}
        nameOf={$visitName}
        label={$words.map}
        selectLabel={$t.tour.goTo}
        marker={walk.destination
          ? { at: walk.destination, label: $visitName(walk.activeExit?.room) || $words.nearby }
          : undefined}
        onSelect={(space) => {
          walk.cancel()
          navigation.goToSpace(space)
        }}
      />
    {/key}
  {/if}
</aside>

<style>
  .split-panel {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    background: #101518;
    color: #faf6ec;
    min-height: 0;
    min-width: 0;
    padding: 0 10px max(10px, env(safe-area-inset-bottom));
    border-left: 1px solid #ffffff20;
    container-type: inline-size;
  }
  .immersive {
    padding-top: calc(68px + env(safe-area-inset-top));
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
    padding: 4px;
  }
  header div {
    min-width: 0;
  }
  small,
  strong {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  strong {
    font-size: 15px;
  }
  small {
    font-size: 11px;
    color: #edce83;
    letter-spacing: 0.6px;
  }
  button {
    display: grid;
    place-items: center;
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: #ffffff0d;
    cursor: pointer;
  }
  button:hover {
    color: #ffdc81;
  }
  @container (max-width:375px) {
    .split-panel :global(.control-group:last-child) {
      display: none;
    }
  }
  @media (max-width: 760px) and (orientation: portrait) {
    .split-panel {
      padding-top: 0;
      border-left: 0;
      border-top: 1px solid #ffffff28;
    }
    header {
      padding: 1px 0;
    }
    header div {
      display: flex;
      align-items: baseline;
      gap: 8px;
    }
    small {
      max-width: 38%;
    }
    .split-panel :global(.control-group:last-child) {
      display: none;
    }
  }
  @media (max-height: 520px) {
    .split-panel :global(.control-group:last-child) {
      display: none;
    }
  }
</style>
