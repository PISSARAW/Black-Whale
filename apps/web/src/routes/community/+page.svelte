<script lang="ts">
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import { publisherSchema } from '$lib/seo/schema'
  import { youtube, tiktok, xProfile } from '$lib/seo/social'

  const channels = [
    {
      profile: youtube,
      icon: 'play',
      fr: 'Retrouve les films de fans, les bandes-annonces et les démonstrations de Nen.',
      en: 'Watch fan films, trailers and Nen demonstrations.',
      links: [
        { path: '/cinema', fr: 'Cinéma', en: 'Cinema' },
        { path: '/shorts', fr: 'Shorts', en: 'Shorts' },
      ],
    },
    {
      profile: tiktok,
      icon: 'phone',
      fr: 'Découvre les extraits verticaux sur la page TikTok du projet.',
      en: 'Browse vertical clips on the project’s TikTok page.',
      links: [{ path: '/tiktok', fr: 'Vidéos TikTok', en: 'TikTok videos' }],
    },
    {
      profile: xProfile,
      icon: 'feather',
      fr: 'Compare les hypothèses des lecteurs et retrouve leurs échanges dans les fiches de théories.',
      en: 'Compare fan theories and read discussions on individual theory pages.',
      links: [
        { path: '/theories', fr: 'Théories', en: 'Theories' },
        { path: '/theories/community', fr: 'Créateurs et votes', en: 'Creators and votes' },
      ],
    },
  ] as const

  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Communauté' : 'Community')
  const description = $derived(
    fr
      ? 'Retrouve Explore Black Whale sur YouTube, TikTok et X. Regarde les films Hunter × Hunter et participe aux discussions sur la guerre de succession.'
      : 'Find Explore Black Whale on YouTube, TikTok and X. Watch Hunter × Hunter fan films and join discussions about the Succession War.',
  )
</script>

<Seo
  {title}
  {description}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    inLanguage: $locale,
    url: absoluteUrl($link('/community')),
    publisher: publisherSchema(),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: channels.map(({ profile }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: profile.network + ' ' + profile.handle,
        url: profile.url,
      })),
    },
  }}
/>

<article>
  <header>
    <strong>Explore Black Whale</strong>
    <h1>{title}</h1>
    <p>
      {fr
        ? 'Les liens marqués ↗ ouvrent les réseaux sociaux. Ta limite de lecture ne s’y applique pas.'
        : 'Links marked ↗ open social platforms where your chapter limit does not apply.'}
    </p>
  </header>
  {#each channels as channel (channel.profile.network)}
    <section>
      <h2><MangaIcon name={channel.icon} />{channel.profile.network}</h2>
      <div>
        <p>{channel[$locale]}</p>
        <div class="links">
          {#each channel.links as item (item.path)}
            <a href={$link(item.path)}>{item[$locale]} →</a>
          {/each}
        </div>
      </div>
      <a
        class="profile"
        href={channel.profile.url}
        rel="me external"
        aria-label={channel.profile.network + ' ' + channel.profile.handle}
        >{channel.profile.handle} ↗</a
      >
    </section>
  {/each}
  <footer>
    <h2>{fr ? 'Suivre les nouveautés par RSS' : 'Follow updates via RSS'}</h2>
    <div class="links">
      <a data-sveltekit-reload href={$link('/cinema.rss')}>{fr ? 'Flux Cinéma' : 'Cinema feed'} →</a
      >
      <a data-sveltekit-reload href={$link('/theories/feed.xml')}
        >{fr ? 'Flux des théories' : 'Theory feed'} →</a
      >
    </div>
  </footer>
</article>

<style>
  article {
    max-width: 65rem;
    margin: auto;
    padding: clamp(2rem, 7vw, 5rem) var(--page-gutter) 6rem;
  }
  header {
    padding-bottom: 2rem;
  }
  strong {
    letter-spacing: 0.13em;
    text-transform: uppercase;
    font-size: 0.75rem;
    color: var(--accent-gold);
  }
  h1 {
    font: clamp(2rem, 7vw, 4.75rem)/1.1 var(--font-display);
    margin: 0.3em 0;
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font: 1.55rem/1.3 var(--font-display);
    margin: 0;
  }
  section,
  footer {
    padding: 1.75rem 0;
    border-top: 1px solid var(--line-default);
  }
  section {
    display: grid;
    grid-template-columns: 11rem 1fr auto;
    align-items: start;
    gap: 1.5rem;
  }
  p {
    color: var(--text-secondary);
    line-height: 1.6;
    margin: 0;
    max-width: 65ch;
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0 1.25rem;
    margin-top: 0.4rem;
  }
  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--accent-gold-bright);
    text-underline-offset: 0.25em;
  }
  .profile {
    padding: 0 1rem;
    border: 1px solid var(--line-default);
    border-radius: 2rem;
    justify-self: start;
    text-decoration: none;
  }
  .profile:hover,
  .profile:focus-visible {
    border-color: currentColor;
    text-decoration: underline;
  }
  @media (max-width: 760px) {
    section {
      grid-template-columns: 1fr;
      gap: 0.75rem;
    }
  }
</style>
