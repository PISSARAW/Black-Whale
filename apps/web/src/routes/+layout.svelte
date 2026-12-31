<script lang="ts">
  import { browser } from '$app/environment'
  import { trackNavigation } from '$lib/search/currentView'
  import AlertBadge from '$lib/alerts/AlertBadge.svelte'
  import TheoryEditionNav from '$lib/components/TheoryEditionNav.svelte'
  import ArabicShell from '$lib/i18n/tour/ArabicShell.svelte'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import { immersiveMode } from '$lib/tour/fullscreen.svelte'
  import { nenSurface, type NenSurface } from '$lib/nen/surface'
  import { activeHatsu } from '$lib/nen/hatsuState'
  import { isPanelPower } from '$lib/nen/panelPowers'
  import AppGrid from '$lib/search/AppGrid.svelte'
  import Analytics from '$lib/analytics/Analytics.svelte'
  import '../app.css'
  import './navigation-dialog.css'
  import {
    interludeActive,
    loadingInterlude,
    surpriseDestination,
  } from '$lib/components/interludes/loading'
  import SurpriseInterlude from '$lib/components/SurpriseInterlude.svelte'
  import PageInterlude from '$lib/components/PageInterlude.svelte'
  import AppFooter from '$lib/components/AppFooter.svelte'
  import { routeTransitionKey } from '$lib/fighting/fightNavigation'
  import { afterNavigate, beforeNavigate } from '$app/navigation'
  import { gameAt, rememberGame } from '$lib/games/library'
  import { navigating, page } from '$app/stores'
  import NenButton from '$lib/nen/NenButton.svelte'
  import GlobalHatsuController from '$lib/nen/GlobalHatsuController.svelte'
  import GlobalHatsuEffects from '$lib/nen/GlobalHatsuEffects.svelte'
  import CommandPalette from '$lib/components/CommandPalette.svelte'
  import { cycleNavigationFocus } from '$lib/components/navigationDialog'
  import AmbientToggle from '$lib/audio/AmbientToggle.svelte'
  import LanguageSwitcher from '$lib/i18n/LanguageSwitcher.svelte'
  import SpoilerFilter from '$lib/components/SpoilerFilter.svelte'
  import {
    portugueseWalk,
    spanishWalk,
    theoryEdition,
    arabicWalk,
    link,
    locale,
    parsePathname,
    routePath,
    t,
  } from '$lib/i18n'
  import { siteNavigation } from '$lib/components/siteNavigation'
  import { onMount, tick } from 'svelte'
  import { sharedAudioContext, resumeSharedContext } from '@black-whale/scene-kit/audio/context'
  import { audioLevel } from '@black-whale/scene-kit/audio/output'
  import type { LayoutData } from './$types'
  import { restorePreferences } from '$lib/restorePreferences'

  export let data: LayoutData
  trackNavigation()
  let stopTracking: (() => void) | undefined
  let visit = 0
  afterNavigate(({ to }) => {
    stopTracking?.()
    const current = ++visit
    if (!to || $page.status !== 200) return
    rememberGame(to.url)
    const game = gameAt(to.url)
    if (game)
      void import('$lib/games/tracking').then(({ track }) => {
        if (current === visit) stopTracking = track(game, $page.data.spoilerFilter?.limit ?? null)
      })
  })

  onMount(restorePreferences)

  type Overlay = 'menu' | 'palette'
  let overlay: Overlay | null = null
  let navigationDialog: HTMLDialogElement
  let surface: NenSurface
  let menuButton: HTMLButtonElement
  let returnFocus: HTMLElement | null = null

  $: ({ primaryNavigation, secondaryNavigation } = siteNavigation($t, $locale))

  async function openOverlay(next: Overlay, launcher = document.activeElement) {
    if (!overlay) returnFocus = launcher instanceof HTMLElement ? launcher : null
    overlay = next
    await tick()
    if (overlay !== next) return
    if (!navigationDialog.open) navigationDialog.showModal()
    navigationDialog.querySelector<HTMLElement>('[data-navigation-initial-focus]')?.focus()
  }

  function closeOverlay(restoreFocus = true) {
    if (!overlay) return
    overlay = null
    navigationDialog.close()
    const launcher = returnFocus
    returnFocus = null
    if (!restoreFocus) return
    if (
      launcher &&
      launcher !== document.body &&
      launcher.isConnected &&
      launcher.getClientRects().length
    ) {
      launcher.focus()
    } else {
      menuButton.focus()
    }
  }

  $: archive = $page.route.id === '/abilities' && $page.status === 200
  $: inlinePower = archive && isPanelPower($activeHatsu?.id) && $page.data.spoilerLimit === null
  $: surface = nenSurface($routePath)
  $: localizedWalk = $arabicWalk || $spanishWalk || $portugueseWalk
  $: floatingWorkspace =
    !$theoryEdition &&
    $page.status === 200 &&
    (archive ||
      [
        '/scenarios',
        '/abilities/[slug]',
        '/theories',
        '/theories/[slug]',
        '/mysteries',
        '/mysteries/[slug]',
        '/theories/backtest',
        '/theories/arena',
        '/theories/arena/[comparison]',
      ].includes($page.route.id ?? '') ||
      ($routePath === '/war' && $page.data.panel?.view === 'recap'))
  // Links from partial translations can change the document language and direction.
  $: reloadMenuLinks = localizedWalk || !!$theoryEdition

  function handleKeydown(event: KeyboardEvent) {
    if (
      localizedWalk ||
      event.defaultPrevented ||
      event.repeat ||
      !(event.metaKey || event.ctrlKey)
    )
      return
    if (
      event.key.toLowerCase() !== 'k' ||
      document.querySelector('dialog:modal:not(#site-navigation-dialog)')
    )
      return
    event.preventDefault()
    if (overlay === 'palette') closeOverlay()
    else void openOverlay('palette')
  }

  beforeNavigate(({ from, to }) => {
    closeOverlay(false)
    if (to && from?.url.pathname !== to.url.pathname) {
      // Unlock during the initiating gesture, before the delayed WebGL import.
      if (audioLevel('effects') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        sharedAudioContext()
        resumeSharedContext()
      }
    }
  })
</script>

<svelte:head>
  <meta name="theme-color" content="#070a0c" />
  <meta name="color-scheme" content="dark" />
  {#if $routePath === '/' && data.siteVerification.google}
    <meta name="google-site-verification" content={data.siteVerification.google} />
  {/if}
  {#if $routePath === '/' && data.siteVerification.bing}
    <meta name="msvalidate.01" content={data.siteVerification.bing} />
  {/if}
</svelte:head>

<svelte:window onkeydown={handleKeydown} />
<Analytics websiteId={data.analyticsWebsiteId} />
{#if $surpriseDestination}
  <SurpriseInterlude destination={$surpriseDestination} />
{/if}

<div class="app-shell" class:home={$routePath === '/'}>
  <a class="skip-link" href="#main-content">{$t.layout.skipToContent}</a>

  <header
    class="app-header"
    hidden={$immersiveMode}
    data-sveltekit-reload={reloadMenuLinks}
    data-hatsu-pass
  >
    <a href={$link('/')} class="brand" aria-label={$t.layout.brandHome}>
      <span class="brand-icon"><VoyageIcon name="ship" size={40} /></span>
      <strong>Black Whale</strong>
    </a>

    {#if $routePath === '/archive-coverage' && $page.status === 200}
      <h1 class="section-heading coverage-title">{$locale === 'fr' ? 'Couverture' : 'Coverage'}</h1>
    {:else if $routePath === '/tiktok' && $page.status === 200}
      <h1 class="section-heading">TikTok</h1>
    {/if}

    <div class="header-meta">
      <SpoilerFilter
        {...data.spoilerFilter}
        limit={$page.data.characterLimit ?? data.spoilerFilter.limit}
      />
      {#if !$immersiveMode}<NenButton />{/if}
      <span class="header-language"><LanguageSwitcher /></span>
    </div>

    <AlertBadge limit={data.spoilerFilter.limit} />
    <button
      bind:this={menuButton}
      class="menu-toggle"
      type="button"
      title={$locale === 'fr' ? 'Applications Black Whale' : 'Black Whale apps'}
      aria-label={$t.layout.openMenu}
      aria-expanded={overlay === 'menu'}
      aria-haspopup="dialog"
      aria-controls="site-navigation-dialog"
      onclick={(event) => openOverlay('menu', event.currentTarget)}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
        >{#each [4, 12, 20] as x (x)}{#each [4, 12, 20] as y (y)}<circle
              cx={x}
              cy={y}
              r="2"
              fill="currentColor"
            />{/each}{/each}</svg
      >
    </button>
  </header>

  <dialog
    bind:this={navigationDialog}
    id="site-navigation-dialog"
    class:menu-overlay={overlay === 'menu'}
    class:palette-overlay={overlay === 'palette'}
    aria-label={overlay === 'menu' ? $t.layout.siteNavigation : $t.palette.dialogLabel}
    data-sveltekit-reload={reloadMenuLinks}
    data-hatsu-pass
    oncancel={(event) => {
      event.preventDefault()
      closeOverlay()
    }}
    onclick={(event) => {
      if (event.target === navigationDialog) closeOverlay()
    }}
    onkeydown={(event) => cycleNavigationFocus(event, navigationDialog)}
  >
    {#if overlay === 'menu'}
      <div class="site-menu">
        <div class="menu-scroll">
          <div class="menu-heading">
            <div class="menu-tools">
              <button class="menu-search" type="button" onclick={() => openOverlay('palette')}>
                <VoyageIcon name="lens" size={21} />{$t.layout.quickFind}
              </button>
              <LanguageSwitcher compact />
            </div>
            <button
              type="button"
              class="menu-close"
              data-navigation-initial-focus
              aria-label={$t.layout.closeMenu}
              onclick={() => closeOverlay()}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <AppGrid
            close={() => closeOverlay(false)}
            additional={[...primaryNavigation, ...secondaryNavigation]}
          />
          <div class="menu-audio">
            <AmbientToggle />
          </div>
          {#if floatingWorkspace}
            <details class="workspace-links">
              <summary>{$t.layout.archiveSections}</summary>
              <AppFooter navigation={[...primaryNavigation, ...secondaryNavigation]} />
            </details>
          {/if}
        </div>
      </div>
    {:else if overlay === 'palette'}
      <CommandPalette onClose={closeOverlay} />
    {/if}
  </dialog>

  <div role="status">
    {#if $navigating?.to && $navigating.from?.url.pathname !== $navigating.to.url.pathname}
      <span hidden use:loadingInterlude></span>
    {/if}
    {#if $interludeActive && !$surpriseDestination}
      <PageInterlude
        language={parsePathname($navigating?.to?.url.pathname ?? $page.url.pathname).locale}
      />
    {/if}
  </div>

  {#if localizedWalk}
    <ArabicShell portuguese={$portugueseWalk} spanish={$spanishWalk}><slot /></ArabicShell>
  {:else}
    <main id="main-content" aria-busy={!!$navigating}>
      {#key routeTransitionKey($page.url.pathname)}
        <div class="route-shell">
          <slot />
        </div>
      {/key}
    </main>
  {/if}

  {#if browser && gameAt($page.url) && $page.status === 200}
    {#await import('$lib/games/GameOverlay.svelte') then overlayModule}
      <svelte:component this={overlayModule.default} game={gameAt($page.url)} />
    {/await}
  {/if}

  <!-- The Hatsu layer lives at the root so its state and mechanics survive navigation. -->
  <GlobalHatsuEffects surface={inlinePower ? 'practice' : surface} />
  <GlobalHatsuController {surface} {inlinePower} floating={$immersiveMode} />

  {#if $theoryEdition}
    <TheoryEditionNav />
  {:else if !localizedWalk && !floatingWorkspace}
    <AppFooter navigation={[...primaryNavigation, ...secondaryNavigation]} />
  {/if}
</div>

<style>
  .workspace-links {
    --text-primary: #172a46;
    --text-secondary: #354353;
    --text-muted: #526379;
    --line-subtle: #cdd7e3;
    --page-gutter: 1rem;
  }
  .workspace-links :global(.app-footer) {
    grid-template-columns: 1fr;
    padding-block: 1rem;
    gap: 1rem;
  }
  .workspace-links summary {
    cursor: pointer;
    color: var(--text-secondary);
    font: 500 0.8125rem/1.3 system-ui;
    padding: 1rem;
  }
  .app-shell {
    min-height: 100vh;
  }
  .app-shell.home {
    --font-display: system-ui;
    --font-condensed: var(--font-sans);
    --font-mono: var(--font-sans);
  }
  main:lang(ko) {
    word-break: keep-all;
    overflow-wrap: anywhere;
  }
  .app-header {
    position: sticky;
    top: 0;
    z-index: 80;
    display: grid;
    grid-template-columns: 1fr auto auto 3.5rem;
    min-height: var(--header-height);
    align-items: stretch;
    border-bottom: 1px solid var(--line-subtle);
    background: var(--surface-void);
  }
  .app-header:has(:global(.spoiler-filter[open])) {
    z-index: 101;
  }
  .app-header[hidden],
  .header-language {
    display: none;
  }
  .brand-icon {
    display: flex;
  }
  .brand strong {
    font: 600 1.15rem/1.3 system-ui;
    letter-spacing: -0.02em;
  }
  .brand {
    gap: 0.65rem;
    display: flex;
    align-items: center;
    padding: 0 var(--space-5);
    color: var(--text-primary);
    text-decoration: none;
  }
  .header-meta {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    font: 500 0.875rem/1.4 system-ui;
    padding-inline: 0.25rem;
    gap: 0.25rem;
  }
  .menu-toggle {
    display: grid;
    min-width: 3.5rem;
    place-content: center;
    gap: 0.35rem;
    border: 0;
    background: none;
    color: var(--text-primary);
    cursor: pointer;
  }
  .route-shell {
    min-height: calc(100vh - var(--header-height));
  }
  @media (scripting: none) {
    .header-language {
      display: block;
      font-size: 0.75rem;
    }
  }
  @media (max-width: 1080px) {
    .header-meta {
      padding: 0;
    }
    .brand {
      padding-inline: 1rem;
    }
  }
  @media (max-width: 540px) {
    .brand strong {
      display: none;
    }
    .brand {
      padding-inline: 0.75rem 0.25rem;
    }
  }
  @media (max-width: 355px) {
    .app-header {
      grid-template-columns: minmax(0, 1fr) auto auto 44px;
    }
    .brand {
      padding-inline: 0.25rem 0;
    }
  }
</style>
