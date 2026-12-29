<script lang="ts">
  import { link, locale, t } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import { tools } from '$lib/guide/tools'
  import { warPages } from '$lib/war/pages'
  import { PUBLIC_FEATURES } from '$lib/config/features'

  type Entry = { href: string; title: string; copy?: string }
  let expanded = $state(false)
  const fr = $derived($locale === 'fr')
  const war = $derived(
    [warPages.recap, warPages.council, warPages.knowledge, warPages.cases].map((page) => ({
      href: page.path,
      title: page.title[$locale],
      copy: page.description[$locale],
    })),
  )

  function toolEntries(paths: string[], language: 'fr' | 'en') {
    return tools
      .filter(({ path }) => paths.includes(path))
      .map((tool) => ({
        href: tool.path,
        title:
          tool.path === '/greed-island'
            ? language === 'fr'
              ? 'Greed Island · Démo'
              : 'Greed Island demo'
            : tool[language][0],
        copy: tool[language][1],
      }))
  }
  const stories = ['/earth', '/reconstruction', '/simulations']
  const play = [
    '/clash',
    '/greed-island',
    '/abilities#compare',
    '/nen-simulator',
    '/nen-academy',
    '/nen-archive',
  ]
  const remaining = tools
    .map(({ path }) => path)
    .filter((path) => path !== '/' && !stories.includes(path) && !play.includes(path))
  const sections: { title: string; entries: Entry[] }[] = $derived([
    {
      title: fr ? 'À bord' : 'On board',
      entries: [
        { href: '/recap', title: readingCopy[$locale].title },
        { href: '/ship', title: $t.home.exploreShip },
        { href: '/characters', title: $t.nav.characters, copy: $t.registry.note },
        {
          href: '/timeline',
          title: fr ? 'Suivre l’histoire' : 'Follow the story',
          copy: $t.home.dossiers.timeline.copy,
        },
        ...toolEntries(stories, $locale),
        ...(PUBLIC_FEATURES.perspectives
          ? [{ href: '/perspectives', ...$t.home.dossiers.perspectives }]
          : []),
      ],
    },
    {
      title: fr ? 'Enquêtes et théories' : 'Cases and theories',
      entries: [
        ...war,
        ...toolEntries(remaining, $locale),
        {
          href: '/discover/feed',
          title: 'Black Whale Discover',
          copy: fr
            ? 'Retrouve les dernières publications et tes recommandations.'
            : 'Browse recent releases and your recommendations.',
        },
        {
          href: '/guide#tools',
          title: fr ? 'Guide des outils' : 'Tool guide',
          copy: fr
            ? 'Choisissez un outil pour chercher, comparer ou simuler.'
            : 'Choose a tool to search, compare or simulate.',
        },
      ],
    },
    {
      title: fr ? 'Jeux et Nen' : 'Games and Nen',
      entries: [
        { href: '/tour/modes', title: fr ? 'Jouer' : 'Play' },
        {
          href: 'https://greed-island.exploreblackwhale.com/',
          title: fr ? 'Jouer à Greed Island' : 'Play Greed Island',
        },
        ...toolEntries(play, $locale),
      ],
    },
  ])
  const screenings = $derived([
    { href: '/cinema', title: fr ? 'Regarder' : 'Watch' },
    { href: '/tiktok', title: 'TikTok' },
    { href: '/shorts', title: 'YouTube Shorts' },
  ])
</script>

<nav aria-label={$t.layout.archiveSections}>
  <header>
    <h2>{$locale === 'fr' ? 'Sommaire' : 'Contents'}</h2>
    <button
      type="button"
      aria-expanded={expanded}
      aria-controls="archive-index"
      onclick={() => (expanded = !expanded)}
    >
      {fr
        ? expanded
          ? 'Masquer les descriptions'
          : 'Afficher les descriptions'
        : expanded
          ? 'Hide descriptions'
          : 'Show descriptions'}
    </button>
  </header>
  <div class="index" id="archive-index">
    {#each sections as section (section.title)}
      <section>
        <h3>{section.title}</h3>
        <ul>
          {#each section.entries as item (item.href)}
            <li>
              <a href={item.href.startsWith('/') ? $link(item.href) : item.href}>
                {item.title}
                {#if item.copy}<small hidden={!expanded}>{item.copy}</small>{/if}
              </a>
            </li>
          {/each}
        </ul>
      </section>
    {/each}
  </div>
  <div class="cinema">
    <h3>{fr ? 'Cinéma' : 'Cinema'}</h3>
    {#each screenings as item (item.href)}
      <a href={$link(item.href)}>{item.title}</a>
    {/each}
  </div>
</nav>

<style>
  nav {
    border-top: 1px solid var(--journal-line);
    padding-top: 1.25rem;
  }
  header,
  .cinema {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0 1.5rem;
    padding-block: 0.55rem;
  }
  header {
    justify-content: space-between;
  }
  h2 {
    margin: 0;
    font-size: clamp(1.4rem, 2vw, 1.75rem);
    font-weight: 600;
    letter-spacing: -0.03em;
  }
  .index {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2rem;
    margin-block: 1rem 1.75rem;
  }
  h3 {
    margin: 0;
    font: 600 1.05rem/1.35 var(--font-sans);
    letter-spacing: 0;
  }
  ul {
    margin: 0.45rem 0 0;
    list-style: none;
    padding: 0;
  }
  a,
  button {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 44px;
    padding-block: 0.6rem;
    font-size: 0.9rem;
    line-height: 1.45;
    font-weight: 400;
    color: #c6d3de;
    text-decoration: none;
  }
  small {
    margin-top: 0.25rem;
    font-weight: 400;
    font-size: 0.825rem;
    color: var(--journal-muted);
  }
  button {
    font-size: 0.8rem;
    text-decoration: underline;
    text-underline-offset: 0.25rem;
    padding-inline: 0;
    cursor: pointer;
    background: none;
    color: var(--journal-muted);
    border: 0;
  }
  a:hover,
  button:hover {
    color: var(--accent-gold-bright);
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }
  .cinema {
    border-top: 1px solid var(--journal-line);
  }
  @media (max-width: 850px) {
    .index {
      grid-template-columns: 1fr;
      gap: 1.4rem;
    }

    .cinema {
      gap: 0 1rem;
    }
    .cinema h3 {
      width: 100%;
    }
  }
</style>
