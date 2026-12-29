<script lang="ts">
  import { walkWords } from '$lib/tour/walkWords'
  import { locale } from '$lib/i18n'
  import type { Ship } from '$lib/tour/blueprint'
  import { visitItinerary, adjacentStop } from '$lib/tour/visitItinerary'
  import { applyMangaView } from '$lib/tour/mangaRequest.svelte'
  import type { TourNavigationState } from '$lib/tour/pageNavigationState.svelte'
  import { visitWords as words, visitName } from '$lib/tour/visitWords'
  import WalkIcon from './WalkIcon.svelte'
  let {
    ship,
    navigation,
    limit,
    notice,
  }: { ship: Ship; navigation: TourNavigationState; limit: number | null; notice: () => void } =
    $props()
  const route = $derived(visitItinerary(ship, limit))
  const index = $derived(route.findIndex((view) => view.spaceId === navigation.currentSpace?.id))
  const view = $derived(route[index])
  const title = $derived(
    view
      ? $locale === 'fr'
        ? view.labelFr
        : view.label
      : $visitName(navigation.currentSpace ?? undefined),
  )
  function step(direction: number) {
    applyMangaView(navigation, route[adjacentStop(index, direction, route.length)])
  }
</script>

<nav class="museum-bar" aria-label={$words.museum}>
  {#if route.length}
    <button
      class="prev"
      onclick={() => step(-1)}
      aria-label={$words.previous}
      title={$words.previous}><WalkIcon name="arrow" /></button
    >
  {/if}
  <button class="notice" onclick={notice} aria-label={$words.notice + ' · ' + title} {title}>
    <small
      >{$words.notice}
      {#if view}
        · {$walkWords.short} {view.chapter} · {index + 1} / {route.length}{/if}</small
    >
    <strong aria-live="polite">{title}</strong>
  </button>
  {#if route.length}
    <button class="next" onclick={() => step(1)} aria-label={$words.next} title={$words.next}
      ><WalkIcon name="arrow" /></button
    >
  {/if}
</nav>

<style>
  .museum-bar {
    position: absolute;
    z-index: 14;
    bottom: max(18px, env(safe-area-inset-bottom));
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    width: min(470px, calc(100% - 560px));
    min-width: 250px;
    padding: 5px;
    border: 1px solid #f6d69650;
    border-radius: 18px;
    color: #fff9ed;
    background: #0e1519f2;
    box-shadow: 0 6px 24px #0005;
  }
  button {
    display: grid;
    align-content: center;
    justify-items: center;
    min-height: 44px;
    min-width: 44px;
    border-radius: 12px;
    cursor: pointer;
  }
  .prev :global(svg) {
    transform: rotate(-90deg);
  }
  .next :global(svg) {
    transform: rotate(90deg);
  }
  button:hover {
    background: #ffffff0e;
    color: #ffe4a8;
  }
  .notice {
    min-width: 0;
    flex: 1;
    padding: 2px 6px;
    gap: 2px;
  }
  small {
    color: #f5ce83;
    font-size: 11px;
    letter-spacing: 0.6px;
  }
  strong {
    font-size: 14px;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  @media (max-width: 900px), (max-height: 520px) {
    .museum-bar {
      width: min(440px, calc(100% - 24px));
      bottom: max(10px, env(safe-area-inset-bottom));
    }
  }
  :global(.split) .museum-bar {
    width: min(410px, calc(100% - 24px));
  }
</style>
