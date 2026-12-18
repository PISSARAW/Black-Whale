<script lang="ts">
  import SocialLinks from './SocialLinks.svelte'
  import JourneyLinks from '$lib/reading/JourneyLinks.svelte'
  import { link, locale, t } from '$lib/i18n'
  import { DISCOVERY_PATH, GUIDE_PATH, guideLabel } from '$lib/seo/discovery'
  import { tools } from '$lib/guide/tools'
  import { warPages } from '$lib/war/pages'
  export let compact = false
  export let navigation: Array<{ href: string; label: string }>
  $: homeLinks = [
    { href: '/recap', label: $locale === 'fr' ? 'Reprendre la lecture' : 'Resume reading' },
    { href: '/discover/feed', label: 'Black Whale Discover' },
    {
      href: '/archive-coverage',
      label: $locale === 'fr' ? 'Couverture de l’archive' : 'Archive coverage',
    },
    ...[warPages.recap, warPages.council, warPages.knowledge, warPages.cases].map((entry) => ({
      href: entry.path,
      label: entry.title[$locale],
    })),
    ...tools
      .filter((tool) => tool.path !== '/')
      .map((tool) => ({
        href: tool.path,
        label: tool[$locale][0],
      })),
  ].filter((item) => !navigation.some((entry) => entry.href === item.href))
  const copyrightYear = new Date().getUTCFullYear()
  const REPOSITORY_URL = 'https://github.com/PISSARAW/Black-Whale'
  const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/'
</script>

{#snippet directory()}
  <nav class="footer-nav" aria-label={$t.layout.archiveSections}>
    <p>{$t.layout.footerSections}</p>
    <ul>
      {#each navigation as item (item.href)}
        <li><a href={$link(item.href)}>{item.label}</a></li>
      {/each}
      {#if compact}
        {#each homeLinks as item (item.href)}
          <li><a href={$link(item.href)}>{item.label}</a></li>
        {/each}
      {/if}
      <li>
        <a href={$link('/journeys')}
          >{$locale === 'fr' ? 'Parcours du Black Whale' : 'Black Whale journeys'}</a
        >
      </li>
      <li>
        <a href={$link('/chapters')}>{$locale === 'fr' ? 'Guide des chapitres' : 'Chapter guide'}</a
        >
      </li>
      <li>
        <a href={$link('/questions')}
          >{$locale === 'fr' ? 'Questions sur le Black Whale' : 'Black Whale questions'}</a
        >
      </li>
      <li>
        <a data-sveltekit-reload href={$link('/black-whale')}
          >{$locale === 'fr' ? 'Le Black Whale en 12 langues' : 'Black Whale in 12 languages'}</a
        >
      </li>
      <li>
        <a href={$link('/cite')}
          >{$locale === 'fr' ? 'Citer le Black Whale' : 'Citing the Black Whale'}</a
        >
      </li>
      <li><a href={$link(GUIDE_PATH)}>{guideLabel[$locale]}</a></li>
      <li>
        <a href={$link(DISCOVERY_PATH)}
          >{$locale === 'fr' ? 'Guide du site en texte' : 'Plain-text site guide'}</a
        >
      </li>
    </ul>
  </nav>
{/snippet}

<footer class="app-footer" class:compact data-hatsu-pass>
  {#if compact}
    <div class="compact-links">
      <a href={$link('/about')}>{$t.discovery.about.nav}</a>
      <a href={$link(GUIDE_PATH)}>{guideLabel[$locale]}</a>
      <a href={$link('/cite')}>Sources</a>
    </div>
    <details class="footer-directory">
      <summary>{$locale === 'fr' ? 'Toutes les rubriques' : 'All sections'}</summary>
      {@render directory()}
      <SocialLinks locale={$locale} compact />
    </details>
  {:else}
    <JourneyLinks />
    <div class="footer-brand">
      <strong>Black Whale</strong>
      <SocialLinks locale={$locale} compact />
    </div>

    {@render directory()}
  {/if}

  <div class="footer-legal">
    <span>{$t.layout.copyright(copyrightYear)}</span>
    <span>{$t.layout.disclaimer}</span>
    <!-- The catalogue and the hand-drawn maps are CC BY 4.0 (LICENSE-DATA),
           which asks for the credit wherever the material is displayed — every
           route shows one or the other, so it belongs in the shared footer. -->
    <span class="footer-credit">
      {$t.layout.dataCreditPrefix}
      <a href={REPOSITORY_URL} rel="noreferrer" target="_blank">{$t.layout.dataCreditRepository}</a>
      {$t.layout.dataCreditLicensedUnder}
      <a href={LICENSE_URL} rel="license noreferrer" target="_blank">CC BY 4.0</a>
    </span>
  </div>
</footer>

<style>
  .app-footer {
    display: grid;
    grid-template-columns: 1fr 3fr;
    gap: 1.5rem 3rem;
    margin: 0 auto;
    padding: 2rem var(--page-gutter) max(2rem, env(safe-area-inset-bottom));
    border-top: 1px solid var(--line-subtle);
  }
  .app-footer.compact {
    grid-template-columns: minmax(0, 1fr) auto;
    width: 100%;
    gap: 0.35rem 1.5rem;
    padding: 0.75rem max(var(--page-gutter), 5.5rem) max(0.75rem, env(safe-area-inset-bottom))
      var(--page-gutter);
  }
  .compact-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.15rem 1.25rem;
  }
  .compact-links a,
  .footer-directory summary {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--text-secondary);
    font-size: 0.75rem;
    text-decoration: none;
  }
  .footer-directory summary {
    display: list-item;
    align-content: center;
    cursor: pointer;
  }
  .footer-directory[open] {
    grid-column: 1 / -1;
  }
  .compact-links a:hover,
  .footer-directory summary:hover {
    color: var(--accent-gold-bright);
  }
  .compact .footer-legal {
    padding-top: 0;
    gap: 0.15rem;
  }
  .footer-brand strong {
    font-size: 0.9rem;
    font-weight: 500;
  }
  .footer-nav p {
    margin: 0 0 1rem;
    color: var(--text-muted);
    font-size: 0.75rem;
  }
  .footer-nav ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .footer-nav a {
    color: var(--text-secondary);
    font-size: 0.75rem;
    text-decoration: none;
  }
  .footer-nav a:hover {
    color: var(--text-primary);
    text-decoration: underline;
  }
  .footer-legal {
    display: grid;
    grid-column: 1 / -1;
    gap: 0.4rem;
    padding-top: 1rem;
    color: var(--text-muted);
    font-size: 0.65rem;
    line-height: 1.6;
  }
  .footer-credit a {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  @media (max-width: 800px) {
    .app-footer,
    .app-footer.compact {
      grid-template-columns: 1fr;
    }
  }
</style>
