<script lang="ts">
  import { trackNavigation } from '$lib/search/currentView'
  import AlertBadge from '$lib/alerts/AlertBadge.svelte'
  import ArabicShell from '$lib/i18n/tour/ArabicShell.svelte'
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import AppGrid from '$lib/search/AppGrid.svelte'
  import Analytics from '$lib/analytics/Analytics.svelte'
  import '../app.css'
  import './navigation-dialog.css'
  import { interludeActive, loadingInterlude } from '$lib/components/interludes/loading'
  import PageInterlude from '$lib/components/PageInterlude.svelte'
  import AppFooter from '$lib/components/AppFooter.svelte'
  import { routeTransitionKey } from '$lib/fighting/fightNavigation'
  import { beforeNavigate } from '$app/navigation'
  import { navigating, page } from '$app/stores'
  import GlobalHatsuController from '$lib/nen/GlobalHatsuController.svelte'
  import GlobalHatsuEffects from '$lib/nen/GlobalHatsuEffects.svelte'
  import CommandPalette from '$lib/components/CommandPalette.svelte'
  import { cycleNavigationFocus } from '$lib/components/navigationDialog'
  import AmbientToggle from '$lib/audio/AmbientToggle.svelte'
  import LanguageSwitcher from '$lib/i18n/LanguageSwitcher.svelte'
  import SpoilerFilter from '$lib/components/SpoilerFilter.svelte'
  import { portugueseWalk, spanishWalk, arabicWalk, link, locale, parsePathname, routePath, t } from '$lib/i18n'
  import { cinemaCopy } from '$lib/cinema/copy'
  import { onMount, tick } from 'svelte'
  import { sharedAudioContext, resumeSharedContext } from '$lib/audio/context'
  import { audioLevel } from '$lib/audio/output'
  import { ambientWasEnabled, startAmbient } from '$lib/audio/ambient'
  import type { LayoutData } from './$types'
  import { PUBLIC_FEATURES } from '$lib/config/features'
  import { loadComfort } from '$lib/tour/comfort'

  export let data: LayoutData
  trackNavigation()

  // Resume a saved audio preference even while its menu control is unmounted.
  onMount(() => {
    // One reactive system preference for the dock, catalogue and tour. The tour
    // may call this again when it mounts; the watcher replaces itself cleanly.
    loadComfort()
    if (!ambientWasEnabled()) return
    // Autoplay is blocked until the visitor interacts, so a returning listener's
    // preference is honoured on their first click or key press, not on load.
    const resume = () => {
      void startAmbient()
      teardown()
    }
    const teardown = () => {
      window.removeEventListener('pointerdown', resume)
      window.removeEventListener('keydown', resume)
    }
    window.addEventListener('pointerdown', resume, { once: true })
    window.addEventListener('keydown', resume, { once: true })
    return teardown
  })

  type Overlay = 'menu' | 'palette'
  let overlay: Overlay | null = null
  let navigationDialog: HTMLDialogElement
  let menuButton: HTMLButtonElement
  let returnFocus: HTMLElement | null = null

  // `href` is the unprefixed route; `$link` turns it into the URL for the
  // locale being rendered.
  $: primaryNavigation = [
    { href: '/ship', label: $t.nav.explore },
    { href: '/timeline', label: $t.nav.timeline },
    { href: '/characters', label: $t.nav.characters },
    { href: '/tour', label: $t.nav.tour },
    { href: '/fighting', label: $t.nav.clash },
    { href: '/cinema', label: cinemaCopy[$locale].nav },
    { href: '/tiktok', label: 'TikTok' },
    ...(PUBLIC_FEATURES.perspectives ? [{ href: '/perspectives', label: $t.nav.knowledge }] : []),
  ]

  $: secondaryNavigation = [
    { href: '/community', label: $locale === 'fr' ? 'Communauté' : 'Community' },
    { href: '/shorts', label: 'YouTube Shorts' },
    { href: '/abilities', label: $t.nav.abilityArchive },
    { href: '/nen-archive', label: $t.nav.nenArchive },
    ...(PUBLIC_FEATURES.compare ? [{ href: '/compare', label: $t.nav.comparePerspectives }] : []),
    { href: '/relationships', label: $t.nav.factionNetwork },
    { href: '/simulations', label: $t.nav.simulations },
    { href: '/tour/modes', label: $t.nav.tourModes },
    { href: '/tour/sources', label: $t.nav.shipSources },
    { href: '/about', label: $t.discovery.about.nav },
    { href: '/arena', label: $t.nav.arena },
    { href: '/reconstruction', label: $t.nav.reconstruction },
  ]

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

{#if localizedWalk}
  <ArabicShell portuguese={$portugueseWalk} spanish={$spanishWalk}><slot /></ArabicShell>
{:else}
  <div class="app-shell">
    <a class="skip-link" href="#main-content">{$t.layout.skipToContent}</a>

    <header class="app-header" class:landing={$routePath === '/'} data-hatsu-pass>
      <a href={$link('/')} class="brand" aria-label={$t.layout.brandHome}>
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
        <button
          type="button"
          onclick={(event) => openOverlay('palette', event.currentTarget)}
          aria-label={$t.layout.openQuickNavigation}
          aria-haspopup="dialog"
          aria-controls="site-navigation-dialog"
        >
          <span>{$t.layout.quickFind}</span><kbd>⌘K</kbd>
        </button>
        <span class="spoiler-slot">
          <SpoilerFilter limit={data.spoilerFilter.limit} chapters={data.spoilerFilter.chapters} />
        </span>
        <span class="language-slot"><LanguageSwitcher /></span>
      </div>

      <AlertBadge limit={data.spoilerFilter.limit} />
      <button
        bind:this={menuButton}
        class="menu-toggle"
        type="button"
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
              <p>{$t.layout.menuDossier}</p>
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

            <AppGrid close={() => closeOverlay(false)} />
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

            <!-- The spoiler filter rides in the drawer at every width: the header
             row that carries it drops the chip on narrow desktops and is hidden
             outright on mobile, and the one control that decides what the whole
             archive shows must never be unreachable. -->
            <div class="menu-spoiler">
              <SpoilerFilter
                compact
                limit={data.spoilerFilter.limit}
                chapters={data.spoilerFilter.chapters}
              />
            </div>

            <!-- Audio settings live in the menu; the language switcher also stays
             reachable here when the compact header is shown. -->
            <div class="menu-audio">
              <AmbientToggle />
              <LanguageSwitcher compact />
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
      {#if $interludeActive}
        <PageInterlude language={parsePathname($navigating?.to?.url.pathname ?? $page.url.pathname).locale} />
      {/if}
    </div>

    <main id="main-content" aria-busy={!!$navigating}>
      {#key routeTransitionKey($page.url.pathname)}
        <div class="route-shell">
          <slot />
        </div>
      {/key}
    </main>

    <AppFooter navigation={[...primaryNavigation, ...secondaryNavigation]} />

    <!-- The Hatsu layer lives at the root so its state and mechanics survive navigation. -->
    <GlobalHatsuEffects />
    <GlobalHatsuController />
  </div>
{/if}

<style>
  .app-shell {
    min-height: 100vh;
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
  .landing .primary-nav {
    display: none;
  }
  .landing .header-meta {
    grid-column: 2/4;
  }
  .brand {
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
  .menu-scroll {
    display: flex;
    height: 100%;
    flex-direction: column;
    gap: 1.5rem;
    overflow-y: auto;
    padding: 1.5rem 2rem max(2rem, env(safe-area-inset-bottom));
    overscroll-behavior: contain;
  }
  .menu-heading p {
    margin: 0;
    color: var(--text-muted);
    font-size: 0.75rem;
  }
  .menu-sections a {
    display: block;
    min-height: 44px;
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--line-subtle);
    color: var(--text-secondary);
    text-decoration: none;
  }
  .menu-sections a strong {
    font-size: 0.95rem;
    font-weight: 400;
  }
  .menu-sections a:hover,
  .menu-sections a.active {
    color: var(--accent-gold-bright);
  }
  .menu-primary {
    display: none;
  }
  .menu-spoiler {
    padding-top: 1rem;
    border-top: 1px solid var(--line-subtle);
    color: var(--text-secondary);
    font-size: 0.75rem;
  }
  .menu-audio {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    color: var(--text-secondary);
    font-size: 0.75rem;
  }
  .route-shell {
    min-height: calc(100vh - var(--header-height));
  }
  @media (max-width: 1200px) {
    .primary-nav a {
      padding-inline: 0.5rem;
    }
    .spoiler-slot {
      display: none;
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
