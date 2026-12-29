<script lang="ts">
  import { onMount } from 'svelte'
  import { visitWalk } from '$lib/tour/visitWalk.svelte'
  import { visitWords } from '$lib/tour/visitWords'
  import WalkIcon from './WalkIcon.svelte'
  const walk = visitWalk()
  let host: HTMLDivElement
  onMount(() => {
    const params = new URLSearchParams(location.search)
    const direct = [
      'space',
      'deck',
      'route',
      'mangaView',
      'eventId',
      'world',
      'grimmel',
      'laplace',
      'hanzo',
      'at',
    ].some((k) => params.has(k))
    walk?.prefs.restore(!direct)
  })
  $effect(() => walk?.prefs.save())
  $effect(() => {
    if (immersive && walk?.plan && !walk.prefs.first) return walk.prefs.watchIdle(host)
  })
  import type { ComponentProps, Snippet } from 'svelte'
  import { link, t } from '$lib/i18n'
  import { tourWords } from '$lib/tour/workspaceWords'
  import TourPageSidebar from './TourPageSidebar.svelte'
  import TourVoyageLog from './TourVoyageLog.svelte'
  import TourSidebarNavigation from './TourSidebarNavigation.svelte'

  interface Props extends ComponentProps<typeof TourPageSidebar> {
    immersive: boolean
    panelOpen?: boolean
    children: Snippet
  }

  let {
    cast,
    immersive,
    panelOpen = $bindable(false),
    navigation,
    hatsu,
    targets,
    controls,
    calm,
    provenance,
    children,
  }: Props = $props()
  let dialog = $state<HTMLDialogElement | null>(null)
  let opener: HTMLElement | null = null

  $effect(() => {
    if (!dialog) return
    if (panelOpen && !dialog.open) dialog.showModal()
    else if (!panelOpen && dialog.open) dialog.close()
  })

  function openOptions(event: MouseEvent) {
    opener =
      host.querySelector<HTMLButtonElement>('.more[aria-expanded="true"]') ??
      (event.currentTarget as HTMLElement)
    document.exitPointerLock?.()
    panelOpen = true
  }

  function closeOptions() {
    panelOpen = false
    if (!dialog?.open) opener?.focus({ preventScroll: true })
  }
</script>

<div
  bind:this={host}
  class="tour-workspace"
  class:immersive
  class:idle={immersive && walk?.prefs.idle && !walk.destination && !panelOpen}
  class:cinematic={walk?.prefs.mode === 'cinema'}
  class:welcoming={walk?.prefs.first}
  class:subdued={walk && !walk.prefs.open}
  class:minimal={walk?.prefs.minimal || walk?.prefs.mode === 'cinema'}
  class:split={walk?.prefs.split}
  data-hatsu-pass
>
  {#if immersive && walk?.prefs.idle && !walk.destination}
    <button class="wake" aria-label={$visitWords.wake} onclick={() => (walk.prefs.idle = false)}
      ><WalkIcon name="eye" /></button
    >
  {/if}
  <TourSidebarNavigation
    {...navigation}
    onOptions={openOptions}
    hasTechnique={Boolean(hatsu && (!walk || walk.prefs.open))}
  >
    {#if cast?.voyage}<TourVoyageLog {cast} log={cast.voyage} blocked={panelOpen} />{/if}
  </TourSidebarNavigation>
  <div class="scene-frame">{@render children()}</div>
</div>

<dialog
  data-hatsu-pass
  bind:this={dialog}
  class="tour-options"
  aria-label={$tourWords.options}
  onclose={closeOptions}
  oncancel={closeOptions}
  onkeydown={(event) => event.stopPropagation()}
  onclick={(event) => {
    if (event.target === dialog) closeOptions()
  }}
>
  <div class="options-sheet">
    <header>
      <h2 id="tour-options-title">{$tourWords.options}</h2>
      <button type="button" onclick={closeOptions}
        >{$tourWords.close} <span aria-hidden="true">×</span></button
      >
    </header>
    <TourPageSidebar
      {cast}
      {navigation}
      hatsu={walk && !walk.prefs.open ? null : hatsu}
      {targets}
      {controls}
      {calm}
      {provenance}
    />
    {#if immersive}
      <div class="more-tours">
        <a href={$link('/tour/modes')}>{$t.nav.tourModes}</a>
        <a href={$link('/fighting')}>{$t.tour.modes.clash.play}</a>
      </div>
    {/if}
  </div>
</dialog>

<style>
  .wake {
    position: absolute;
    z-index: 46;
    top: max(12px, env(safe-area-inset-top));
    right: max(12px, env(safe-area-inset-right));
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    background: #10151999;
    color: #fff9ed;
    border-radius: 50%;
  }
  .idle
    :global(
      :is(
        .tour-toolbar,
        .scene-tools,
        .location,
        .locator,
        .directions,
        .destination-ring,
        .walk-hint,
        .reserve,
        [role='application'],
        aside.top-52,
        .tour-examine,
        .tour-reticle,
        .quick-controls,
        .field,
        .museum-bar,
        .cinema-bar,
        .tour-touch-actions
      )
    ),
  .idle :global(.tour-toolbar *),
  .idle :global(.directions *) {
    opacity: 0;
    pointer-events: none !important;
    transition: opacity 0.25s;
  }
  :global(body:has(.tour-workspace.split) .hatsu-dock:not(:has(.picker))) {
    right: calc(clamp(230px, 32vw, 460px) + 16px);
  }
  @media (max-width: 760px) and (orientation: portrait) {
    :global(body:has(.tour-workspace.split) .hatsu-dock:not(:has(.picker))) {
      right: 12px;
      bottom: calc(min(34dvh, 340px) + 12px);
    }
  }
  .cinematic :global(:is(.tour-touch-actions, .crossing-hint)) {
    bottom: calc(94px + env(safe-area-inset-bottom));
  }
  .cinematic:has(:global(.cinema-bar.playing)) :global(:is(.crossing-hint, .tour-touch-actions)) {
    display: none;
  }
  .welcoming
    :global(
      :is(
        .locator,
        .walk-hint,
        .directions,
        .reserve,
        [role='application'],
        .tour-touch-actions,
        .tour-reticle,
        .tour-examine,
        aside.top-52,
        .scene-tools,
        .field,
        .quick-controls
      )
    ) {
    visibility: hidden;
  }
  .minimal :global(:is(.location, .locator, .walk-hint, .tour-reticle, .tour-examine)),
  .subdued :global(.tour-reticle),
  :global(
    body:has(.tour-workspace:is(.idle, .subdued, .welcoming)) .hatsu-dock:not(:has(dialog[open]))
  ) {
    display: none;
  }
  @media (max-height: 380px) {
    .tour-workspace :global(.location > span) {
      display: none;
    }
    .tour-workspace :global(.location > p) {
      -webkit-line-clamp: 1;
      line-clamp: 1;
    }
    .tour-workspace :global(.reserve) {
      top: 137px;
    }
    .tour-workspace :global(aside.top-52) {
      top: 144px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .idle :global(*) {
      transition: none !important;
    }
  }

  .tour-workspace {
    max-width: 1800px;
    margin: auto;
    padding: 0 var(--page-gutter) 3rem;
  }
  .scene-frame {
    /* Reserve the first row for the canvas and let navigation below it occupy its own space. */
    display: grid;
    grid-template-rows: clamp(400px, 70svh, 900px);
    min-width: 0;
  }
  .immersive {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: block;
    height: 100dvh;
    max-width: none;
    padding: 0;
    background: #050505;
  }
  .immersive .scene-frame {
    display: block;
    min-height: 0;
    height: 100%;
  }
  .more-tours {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    padding: 8px 16px 16px;
    color: var(--accent-gold-bright);
    font-size: 13px;
  }
  .more-tours a {
    padding-block: 14px;
  }
  .tour-options {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100dvh;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--text-primary);
  }
  .tour-options::backdrop {
    background: rgb(0 0 0 / 65%);
  }
  .options-sheet {
    position: absolute;
    top: 0;
    right: 0;
    width: min(440px, 100%);
    height: 100%;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-left: 1px solid var(--line-default);
    background: #0c0d10;
    box-shadow: -20px 0 80px rgb(0 0 0 / 35%);
  }
  header {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.8rem 1rem;
    border-bottom: 1px solid var(--line-default);
    background: #0c0d10;
  }
  h2 {
    font-size: 1rem;
    font-weight: 600;
  }
  button {
    min-height: 44px;
    padding: 0.5rem;
    color: var(--text-secondary);
    font-size: 0.8rem;
  }
  button:hover {
    color: var(--accent-gold-bright);
  }
  button span {
    margin-left: 0.75rem;
    font-size: 1.25rem;
  }
  @media (max-width: 600px) {
    .tour-workspace {
      padding: 0 0.6rem 1rem;
    }
    .immersive {
      padding: 0;
    }
    .scene-frame {
      grid-template-rows: max(420px, calc(100svh - 250px));
    }
  }
</style>
