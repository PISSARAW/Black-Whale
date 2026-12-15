<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import FollowProject from '$lib/components/FollowProject.svelte'
  import { locale, link } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import { tiktok } from '$lib/seo/social'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  let open = $state(false)
  const fr = $derived($locale === 'fr')
  const description = $derived(
    fr
      ? 'Retrouve les vidéos verticales Hunter × Hunter d’Explore Black Whale sur TikTok.'
      : 'Watch vertical Hunter × Hunter videos from Explore Black Whale on TikTok.',
  )
  const capped = $derived(
    data.spoilerFilter.limit !== null &&
      data.spoilerFilter.limit < (data.spoilerFilter.chapters?.last ?? Infinity),
  )
</script>

<Seo
  card={{ app: 'tiktok' }}
  title="TikTok · @aetelion"
  {description}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Explore Black Whale · TikTok',
    url: absoluteUrl($link('/tiktok')),
    inLanguage: $locale,
    description,
    mainEntity: { '@type': 'ProfilePage', url: tiktok.url, name: tiktok.handle },
  }}
/>

<article>
  <header>
    <span>Explore Black Whale / {tiktok.handle}</span>
    <h1>TikTok</h1>
    <p>{description}</p>
  </header>
  <section>
    <h2>{fr ? 'Dernières vidéos' : 'Latest videos'}</h2>
    {#if capped}
      <p>
        {fr
          ? 'Le flux TikTok est masqué pour respecter ta limite de lecture. Le profil externe peut contenir des spoilers.'
          : 'The TikTok feed is hidden at your reading limit. The external profile may contain spoilers.'}
      </p>
    {:else}
      <p>
        {fr
          ? 'Afficher le flux connecte ton navigateur à TikTok.'
          : 'Loading the feed connects your browser to TikTok.'}
      </p>
      <button onclick={() => (open = !open)} aria-expanded={open}>
        {open
          ? fr
            ? 'Fermer le flux'
            : 'Close feed'
          : fr
            ? 'Afficher les vidéos TikTok'
            : 'Show TikTok videos'}
      </button>
      {#if open}
        <iframe
          title="TikTok · @aetelion"
          src="/tiktok/profile"
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
          referrerpolicy="no-referrer"
        ></iframe>
      {/if}
    {/if}
    <a href={tiktok.url} rel="external"
      >{fr ? 'Toutes les vidéos sur TikTok' : 'All videos on TikTok'} ↗</a
    >
  </section>
  <FollowProject placement="tiktok" />
</article>

<style>
  article {
    max-width: 56rem;
    margin: auto;
    padding: clamp(2rem, 6vw, 5rem) var(--page-gutter) 5rem;
  }
  header {
    border-left: 4px solid #fe5078;
    padding-left: 1.5rem;
  }
  span {
    color: var(--text-secondary);
    letter-spacing: 0.08em;
  }
  h1 {
    font-size: clamp(3rem, 10vw, 6rem);
    line-height: 1;
    margin: 0.3em 0;
    letter-spacing: -0.06em;
  }
  section {
    margin-top: 2rem;
    padding: clamp(0.75rem, 3vw, 2rem);
    background: var(--surface-panel);
    border: 1px solid var(--line-default);
    border-radius: 1rem;
  }
  h2 {
    margin: 0;
  }
  p {
    line-height: 1.6;
    color: var(--text-secondary);
  }
  button,
  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font: inherit;
  }
  button {
    background: #74f6ef;
    color: #081015;
    padding: 0.6rem 1rem;
    border-radius: 2rem;
    cursor: pointer;
    border: none;
    margin-right: 1rem;
  }
  a {
    color: inherit;
    text-underline-offset: 0.25em;
  }
  iframe {
    display: block;
    border: 0;
    width: 100%;
    height: 520px;
    margin: 1rem auto 0;
  }
</style>
