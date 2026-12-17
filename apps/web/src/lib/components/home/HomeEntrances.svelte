<script lang="ts">
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import { link, locale, t } from '$lib/i18n'

  import { readingCopy } from '$lib/reading/copy'

  const entrances = [
    { href: '/recap', icon: 'book', en: readingCopy.en.title, fr: readingCopy.fr.title },
    { href: '/timeline', icon: 'book', en: 'Follow the story', fr: 'Suivre l’histoire' },
    { href: '/ship', icon: 'compass', en: 'Explore the ship', fr: 'Explorer le navire' },
    { href: '/tour/modes', icon: 'swords', en: 'Play', fr: 'Jouer' },
    { href: '/cinema', icon: 'play', en: 'Watch', fr: 'Regarder' },
    { href: '/tiktok', icon: 'play', en: 'TikTok', fr: 'TikTok' },
    { href: '/shorts', icon: 'play', en: 'YouTube Shorts', fr: 'YouTube Shorts' },
    {
      href: 'https://greed-island.exploreblackwhale.com/',
      icon: 'compass',
      en: 'Play Greed Island',
      fr: 'Jouer à Greed Island',
    },
  ] as const
</script>

<nav data-hatsu-pass aria-label={$t.layout.mainSections}>
  {#each entrances as entry (entry.href)}
    <a href={entry.href.startsWith('/') ? $link(entry.href) : entry.href}>
      <MangaIcon name={entry.icon} size="1.25rem" />
      <span>
        {entry[$locale]}
        {#if entry.href === '/recap'}<small>Road to 421</small>{/if}
      </span>
      <MangaIcon name="arrowUpRight" />
    </a>
  {/each}
</nav>

<style>
  nav {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    width: min(100%, 55rem);
    margin-block: 1.35rem 0;
    background: #081015db;
    border-bottom: 1px solid var(--line-default);
  }

  a {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    overflow-wrap: anywhere;
    align-items: center;
    gap: 0.6rem;
    min-height: 64px;
    padding: 0.65rem 0.75rem;
    color: inherit;
    font-size: 0.9rem;
    text-decoration: none;
  }

  small {
    display: block;
    color: var(--accent-gold-bright);
  }

  a:hover,
  a:focus-visible {
    color: var(--accent-gold-bright);
    background: var(--surface-void);
  }

  @media (max-width: 850px) {
    nav {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
