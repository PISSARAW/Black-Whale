<script lang="ts">
  import { page } from '$app/stores'
  import {
    portugueseWalk,
    spanishWalk,
    arabicWalk,
    theoryEdition,
    locale,
    routePath,
    t,
  } from '$lib/i18n'
  import { LOCALES, LOCALE_LABELS, localizePath } from '$lib/i18n/config'

  let { compact = false }: { compact?: boolean } = $props()

  // Plain links rather than a <select>: they work with JavaScript off and give
  // crawlers a real path to each locale. View state in the query string (the
  // selected event, the open character) survives the switch.
  //
  // The switch reloads instead of navigating client-side: `<html lang>` is
  // stamped by the server hook, so a soft navigation would leave the document
  // declaring the language the visitor just left.
  // Meteor City synchronizes html.lang itself so its WebGL scene can stay mounted.
  const standardLocale = $derived(
    !$theoryEdition && !$arabicWalk && !$spanishWalk && !$portugueseWalk ? $locale : undefined,
  )
  const keepScene = $derived($routePath === '/tour/meteor-city')
  const dropdown = $derived(!compact && $routePath === '/about')
  let targets = $derived(
    LOCALES.map((candidate) => ({
      code: candidate,
      label: LOCALE_LABELS[candidate],
      href: `${localizePath($routePath, candidate)}${$page.url.search}`,
    })),
  )
</script>

{#if dropdown}
  <button
    type="button"
    class="language-picker"
    aria-label={$t.layout.chooseLanguage}
    popovertarget="about-languages"
  >
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h19M12 2.5c-5.3 5.2-5.3 13.8 0 19 5.3-5.2 5.3-13.8 0-19Z" />
    </svg>
    <span>{$locale.toUpperCase()}</span>
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  </button>
{/if}

<nav
  id={dropdown ? 'about-languages' : undefined}
  popover={dropdown ? 'auto' : undefined}
  class="language-switcher"
  class:compact
  aria-label={$portugueseWalk || $spanishWalk
    ? 'Idioma'
    : $arabicWalk
      ? 'اللغة'
      : $t.layout.chooseLanguage}
>
  {#each targets as target (target.code)}
    <a
      href={target.href}
      hreflang={target.code}
      lang={target.code}
      class:active={standardLocale === target.code}
      aria-current={standardLocale === target.code ? 'true' : undefined}
      data-sveltekit-reload={keepScene ? 'off' : 'true'}
      data-sveltekit-noscroll={keepScene}
    >
      {#if dropdown}
        {target.label}
      {:else}
        <abbr title={target.label}>{target.code.toUpperCase()}</abbr>
      {/if}
    </a>
  {/each}
  {#if $routePath === '/tour'}
    <a
      href={'/pt-br/tour' + $page.url.search}
      hreflang="pt-BR"
      lang="pt-BR"
      class:active={$portugueseWalk}
      aria-current={$portugueseWalk ? 'page' : undefined}
      data-sveltekit-reload>PT</a
    >
    <a
      href={'/es/tour' + $page.url.search}
      hreflang="es"
      lang="es"
      class:active={$spanishWalk}
      aria-current={$spanishWalk ? 'page' : undefined}
      data-sveltekit-reload>ES</a
    >
    <a
      href={'/ar/tour' + $page.url.search}
      hreflang="ar"
      lang="ar"
      class:active={$arabicWalk}
      aria-current={$arabicWalk ? 'page' : undefined}
      data-sveltekit-reload>العربية</a
    >
  {/if}
</nav>

<style>
  .language-switcher {
    display: flex;
    align-items: center;
    gap: 0.15rem;
  }

  .language-switcher a {
    padding: 0.28rem 0.4rem;
    border-radius: 0.25rem;
    color: var(--text-faint);
    font: inherit;
    letter-spacing: inherit;
    text-decoration: none;
  }

  .language-switcher a:hover {
    background: rgba(255, 255, 255, 0.04);
    color: var(--text-primary);
  }

  .language-switcher a.active {
    color: var(--accent-gold);
  }

  .language-switcher abbr {
    text-decoration: none;
  }

  .compact a {
    padding: 0.5rem 0.7rem;
    border: 1px solid var(--line-subtle);
    font-size: 0.62rem;
  }
</style>
