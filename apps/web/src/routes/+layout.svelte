<script lang="ts">
  import { trackNavigation } from '$lib/search/currentView'
  import AlertBadge from '$lib/alerts/AlertBadge.svelte'
  import TheoryEditionNav from '$lib/components/TheoryEditionNav.svelte'
  import ArabicShell from '$lib/i18n/tour/ArabicShell.svelte'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import { nenSurface, type NenSurface } from '$lib/nen/surface'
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
  import { beforeNavigate } from '$app/navigation'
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
  import { sharedAudioContext, resumeSharedContext } from '$lib/audio/context'
  import { audioLevel } from '$lib/audio/output'
  import type { LayoutData } from './$types'
  import { restorePreferences } from '$lib/restorePreferences'

  export let data: LayoutData
  trackNavigation()

  onMount(restorePreferences)

  type Overlay = 'menu' | 'palette'
  let overlay: Overlay | null = null
  let navigationDialog: HTMLDialogElement
  let surface: NenSurface
  let menuButton: HTMLButtonElement
  let returnFocus: HTMLElement | null = null

  $: ({ primaryNavigation, secondaryNavigation } = siteNavigation($t, $locale))

  // Compared against the locale-stripped path, so a section stays highlighted
  // in every language.
  const isActive = (href: string) => $routePath.startsWith(href)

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

  $: surface = nenSurface($page.url.pathname)
  $: floating = surface !== 'practice' && surface !== 'site'
  $: localizedWalk = $arabicWalk || $spanishWalk || $portugueseWalk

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

{#if $theoryEdition}
  <TheoryEditionNav />
  <main id="main-content"><slot /></main>
{:else if localizedWalk}
  <ArabicShell portuguese={$portugueseWalk} spanish={$spanishWalk}><slot /></ArabicShell>
{:else}
  <div class="app-shell" class:home={$routePath === '/'}>
    <a class="skip-link" href="#main-content">{$t.layout.skipToContent}</a>

    <header class="app-header" class:landing={$routePath === '/'} data-hatsu-pass>
      <a href={$link('/')} class="brand" aria-label={$t.layout.brandHome}>
        <span class="brand-icon"><VoyageIcon name="ship" size={40} /></span>
        <strong>Black Whale</strong>
      </a>

      <nav class="primary-nav" aria-label={$t.layout.primaryNavigation}>
        {#each primaryNavigation as item (item.href)}
          <a
            href={$link(item.href)}
            class:active={isActive(item.href)}
            aria-current={isActive(item.href) ? 'page' : undefined}
          >
            {item.label}
          </a>
        {/each}
      </nav>

      <div class="header-meta">
        {#if $routePath !== '/'}
          <button
            type="button"
            class="quick-find"
            onclick={(event) => openOverlay('palette', event.currentTarget)}
            aria-label={$t.layout.openQuickNavigation}
            aria-haspopup="dialog"
            aria-controls="site-navigation-dialog"
          >
            <span class="find-icon"><VoyageIcon name="lens" size={21} /></span>
            <span class="find-label">{$t.layout.quickFind}</span><kbd>⌘K</kbd>
          </button>
        {/if}
        <SpoilerFilter {...data.spoilerFilter} />
        {#if !floating}<NenButton />{/if}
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

    <main id="main-content" aria-busy={!!$navigating}>
      {#key routeTransitionKey($page.url.pathname)}
        <div class="route-shell">
          <slot />
        </div>
      {/key}
    </main>

    <!-- The Hatsu layer lives at the root so its state and mechanics survive navigation. -->
    <GlobalHatsuEffects />
    <GlobalHatsuController {surface} {floating} />

    <AppFooter navigation={[...primaryNavigation, ...secondaryNavigation]} />
  </div>
{/if}

<style>
  .app-shell {
    min-height: 100vh;
  }
  .app-shell.home {
    --font-display: system-ui;
    --font-condensed: var(--font-sans);
    --font-mono: var(--font-sans);
  }
  .app-header {
    position: sticky;
    top: 0;
    z-index: 80;
    display: grid;
    grid-template-columns: minmax(max-content, 1fr) auto minmax(max-content, 1fr) auto 3.5rem;
    min-height: var(--header-height);
    align-items: stretch;
    border-bottom: 1px solid var(--line-subtle);
    background: var(--surface-void);
  }
  .app-header:has(:global(.spoiler-filter[open])) {
    z-index: 101;
  }
  .app-header.landing {
    grid-template-columns: 1fr auto auto 3.5rem;
  }
  .landing .primary-nav {
    display: none;
  }
  .app-header:not(.landing) .brand-icon {
    display: none;
  }
  .brand-icon {
    display: flex;
  }
  .landing .brand strong {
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
  .brand strong {
    font-family: var(--font-display);
    font-size: 1.4rem;
    font-weight: 400;
    letter-spacing: 0.04em;
  }
  .primary-nav {
    display: flex;
    align-items: stretch;
  }
  .primary-nav a {
    display: flex;
    align-items: center;
    padding: 0 1rem;
    border-bottom: 2px solid transparent;
    color: var(--text-secondary);
    font-size: 0.8rem;
    text-decoration: none;
  }
  .primary-nav a:hover {
    color: var(--text-primary);
  }
  .primary-nav a.active {
    color: var(--text-primary);
    border-bottom-color: var(--accent-gold);
  }
  .header-meta {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    font: 500 0.875rem/1.4 system-ui;
    padding-inline: 0.25rem;
    gap: 0.25rem;
  }
  .header-language,
  .quick-find {
    font-size: 0.75rem;
  }
  .quick-find {
    display: flex;
    min-height: 44px;
    align-items: center;
    gap: 0.6rem;
    border: 0;
    background: none;
    color: var(--text-secondary);
    cursor: pointer;
  }
  .find-icon {
    display: none;
  }
  .header-meta kbd {
    font-family: var(--font-mono);
    color: var(--text-muted);
    font-size: 0.6rem;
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
  @media (max-width: 1440px) {
    .primary-nav a {
      padding-inline: 0.5rem;
    }
  }
  @media (max-width: 1320px) {
    .find-label,
    .header-meta kbd {
      display: none;
    }
    .find-icon {
      display: flex;
    }
    .quick-find {
      justify-content: center;
      min-width: 44px;
      border-radius: 50%;
    }
    .quick-find:hover {
      background: #ffffff20;
    }
  }
  @media (max-width: 800px) {
    .quick-find {
      display: none;
    }
  }
  @media (scripting: enabled) {
    .landing .header-language {
      display: none;
    }
    @media (max-width: 1180px) {
      .header-language {
        display: none;
      }
    }
  }
  @media (max-width: 1080px) {
    .app-header {
      grid-template-columns: 1fr auto auto 3.5rem;
    }
    .primary-nav {
      display: none;
    }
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
    .app-header:not(.landing) .brand-icon {
      display: flex;
    }
    .brand {
      padding-inline: 0.75rem 0.25rem;
    }
  }
  @media (max-width: 355px) {
    .app-header,
    .app-header.landing {
      grid-template-columns: minmax(0, 1fr) auto auto 44px;
    }
    .brand {
      padding-inline: 0.25rem 0;
    }
  }
</style>
