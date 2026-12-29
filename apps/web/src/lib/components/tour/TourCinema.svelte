<script lang="ts">
  import { onDestroy } from 'svelte'
  import type { Ship } from '$lib/tour/blueprint'
  import type { VisitWalk } from '$lib/tour/visitWalk.svelte'
  import type { TourNavigationState } from '$lib/tour/pageNavigationState.svelte'
  import { visitItinerary, adjacentStop } from '$lib/tour/visitItinerary'
  import { applyMangaView } from '$lib/tour/mangaRequest.svelte'
  import { reducedMotion, comfort } from '$lib/tour/comfort'
  import { visitName, visitWords as words } from '$lib/tour/visitWords'
  import WalkIcon from './WalkIcon.svelte'
  let {
    walk,
    navigation,
    ship,
    limit,
    guided,
  }: {
    walk: VisitWalk
    navigation: TourNavigationState
    ship: Ship
    limit: number | null
    guided: boolean
  } = $props()
  const film = $derived(walk.cinema)
  const route = $derived(guided ? [] : visitItinerary(ship, limit))
  const index = $derived(route.findIndex((view) => view.spaceId === navigation.currentSpace?.id))
  const playLabel = $derived(film.playing ? $words.pause : $words.play)
  let bar: HTMLElement
  function step(dir: number) {
    film.restart()
    if (!route.length) return
    applyMangaView(navigation, route[adjacentStop(index, dir, route.length)])
  }
  function interact(e: Event) {
    if (e.target instanceof Node && !bar?.contains(e.target)) film.pause()
  }
  function hidden() {
    if (document.hidden) film.pause()
  }
  $effect(() => {
    if ($reducedMotion || $comfort.jumpOnly) film.pause()
  })
  $effect(() => {
    film.next = () => step(1)
    return () => {
      film.next = null
    }
  })
  onDestroy(() => film.pause())
</script>

<svelte:document
  onpointerdowncapture={interact}
  onwheelcapture={interact}
  onkeydowncapture={interact}
  onvisibilitychange={hidden}
/>
<nav class="cinema-bar" class:playing={film.playing} bind:this={bar} aria-label={$words.cinema}>
  <button class="toggle" aria-label={playLabel} title={playLabel} onclick={() => film.toggle()}>
    <WalkIcon name={film.playing ? 'pause' : 'play'} />
  </button>
  <div>
    <small
      >{$words.cinema}{#if index >= 0}
        · {index + 1} / {route.length}{/if}</small
    >
    <strong aria-live="polite">{$visitName(navigation.currentSpace ?? undefined)}</strong>
    <div class="track"><span style:width={film.progress + '%'}></span></div>
  </div>
  {#if route.length}
    <button
      class="previous"
      aria-label={$words.previous}
      title={$words.previous}
      onclick={() => step(-1)}><WalkIcon name="arrow" /></button
    >
    <button class="next" aria-label={$words.next} title={$words.next} onclick={() => step(1)}
      ><WalkIcon name="arrow" /></button
    >
  {/if}
</nav>

<style>
  .cinema-bar {
    position: absolute;
    z-index: 16;
    bottom: max(18px, env(safe-area-inset-bottom));
    left: 50%;
    transform: translateX(-50%);
    width: min(430px, calc(100% - 24px));
    display: flex;
    align-items: center;
    padding: 8px;
    gap: 4px;
    background: #0d1419ed;
    color: #fff9ed;
    border: 1px solid #fff3;
    border-radius: 20px;
    box-shadow: 0 6px 26px #0005;
  }
  .cinema-bar > div {
    flex: 1;
    min-width: 0;
    margin-inline: 8px;
  }
  small,
  strong {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  small {
    color: #f3d288;
    font-size: 11px;
    letter-spacing: 0.5px;
  }
  strong {
    font-size: 14px;
  }
  .track {
    height: 3px;
    background: #fff2;
    margin-top: 5px;
    border-radius: 4px;
    overflow: hidden;
  }
  .track span {
    display: block;
    height: 100%;
    background: #f0ca7a;
  }
  button {
    cursor: pointer;
    display: grid;
    place-items: center;
    min-height: 44px;
    min-width: 44px;
    border-radius: 13px;
  }
  button:hover {
    background: #ffffff1a;
  }
  .toggle {
    border-radius: 50%;
    background: #f3d288;
    color: #13181a;
  }
  .toggle:hover {
    background: #ffe5a8;
  }
  .previous :global(svg) {
    transform: rotate(-90deg);
  }
  .next :global(svg) {
    transform: rotate(90deg);
  }
</style>
