<script lang="ts">
  import { trackNavigation } from '$lib/search/currentView'
  import AlertBadge from '$lib/alerts/AlertBadge.svelte'
  import TheoryEditionNav from '$lib/components/TheoryEditionNav.svelte'
  import ArabicShell from '$lib/i18n/tour/ArabicShell.svelte'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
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
  import HomeNenButton from '$lib/components/home/HomeNenButton.svelte'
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
        {#if $routePath === '/'}<VoyageIcon name="ship" size={40} />{/if}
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
            onclick={(event) => openOverlay('palette', event.currentTarget)}
            aria-label={$t.layout.openQuickNavigation}
            aria-haspopup="dialog"
            aria-controls="site-navigation-dialog"
          >
            <span>{$t.layout.quickFind}</span><kbd>⌘K</kbd>
          </button>
        {/if}
        <span class="spoiler-slot">
          <SpoilerFilter featured={$routePath === '/'} {...data.spoilerFilter} />
        </span>
        {#if $routePath === '/'}
          <HomeNenButton />
          <span class="fallback-language"><LanguageSwitcher /></span>
        {:else}
          <LanguageSwitcher />
        {/if}
      </div>

      <AlertBadge limit={data.spoilerFilter.limit} />
      <button
        bind:this={menuButton}
        class="menu-toggle"
        type="button"
        title={$routePath === '/'
          ? $locale === 'fr'
            ? 'Applications Black Whale'
            : 'Black Whale apps'
          : undefined}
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
              {#if $routePath === '/'}
                <div class="menu-tools">
                  <button class="menu-search" type="button" onclick={() => openOverlay('palette')}>
                    <VoyageIcon name="lens" size={21} />{$t.layout.quickFind}
                  </button>
                  <LanguageSwitcher compact />
                </div>
              {:else}
                <p>{$t.layout.menuDossier}</p>
              {/if}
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
            {#if $routePath !== '/'}
              <nav class="menu-primary" aria-label={$t.layout.mainSections}>
                {#each primaryNavigation as item (item.href)}
                  <a
                    href={$link(item.href)}
                    class:active={isActive(item.href)}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    onclick={() => closeOverlay(false)}
                  >
                    {item.label}
                  </a>
                {/each}
              </nav>

              <nav class="menu-sections" aria-label={$t.layout.archiveSections}>
                {#each secondaryNavigation as item (item.href)}
                  <a
                    href={$link(item.href)}
                    class:active={isActive(item.href)}
                    onclick={() => closeOverlay(false)}
                  >
                    <strong>{item.label}</strong>
                  </a>
                {/each}
              </nav>

              <button class="menu-search" type="button" onclick={() => openOverlay('palette')}>
                <span aria-hidden="true"><MangaIcon name="search" /></span>
                <span>{$t.layout.quickFind}</span>
              </button>

              <div class="menu-spoiler">
                <SpoilerFilter compact {...data.spoilerFilter} />
              </div>
            {/if}
            <div class="menu-audio">
              <AmbientToggle />
              {#if $routePath !== '/'}<LanguageSwitcher compact />{/if}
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
    <GlobalHatsuController />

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
    grid-template-columns: minmax(10rem, 1fr) auto minmax(8rem, 1fr) auto 3.5rem;
    min-height: var(--header-height);
    align-items: stretch;
    border-bottom: 1px solid var(--line-subtle);
    background: var(--surface-void);
  }
  .app-header.landing {
    grid-template-columns: 1fr auto auto 3.5rem;
  }
  .landing .primary-nav {
    display: none;
  }
  .landing .header-meta {
    font: 500 0.875rem/1.4 system-ui;
    padding-inline: 0.25rem;
    gap: 0.25rem;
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
    gap: 0.75rem;
    padding: 0 1rem;
    font-size: 0.65rem;
  }
  .header-meta button {
    display: flex;
    min-height: 44px;
    align-items: center;
    gap: 0.6rem;
    border: 0;
    background: none;
    color: var(--text-secondary);
    cursor: pointer;
    font: inherit;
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
  @media (max-width: 1200px) {
    .primary-nav a {
      padding-inline: 0.5rem;
    }
    .app-header:not(.landing) .spoiler-slot {
      display: none;
    }
  }
  @media (max-width: 540px) {
    .landing .brand strong {
      display: none;
    }
    .landing .brand {
      padding-inline: 0.75rem 0.25rem;
    }
  }
  @media (max-width: 800px) {
    .app-header {
      grid-template-columns: 1fr auto auto;
    }
    .primary-nav,
    .header-meta {
      display: none;
    }
    .landing .header-meta {
      display: flex;
      padding: 0;
    }
    .brand {
      padding-inline: 1rem;
    }
    .menu-scroll {
      padding-inline: 1.25rem;
    }
    .menu-primary {
      display: grid;
    }
    .menu-primary a {
      display: flex;
      min-height: 44px;
      align-items: center;
      padding: 0.6rem 0;
      color: var(--text-primary);
      font-size: 1rem;
      text-decoration: none;
    }
    .menu-primary a.active {
      color: var(--accent-gold-bright);
    }
  }
</style>
