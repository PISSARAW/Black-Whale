<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { locale, link } from '$lib/i18n'
  import { youtube } from '$lib/seo/social'
  import { chapterTime } from '$lib/cinema/youtube'
  import { visibleShorts } from '$lib/cinema/shorts'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  let active = $state<string | null>(null)
  const fr = $derived($locale === 'fr')
  const shorts = $derived(visibleShorts(data.spoilerFilter.limit))
  const description = $derived(
    fr
      ? 'Une sélection de vidéos verticales Hunter × Hunter de la chaîne Explore Black Whale.'
      : 'Selected vertical Hunter × Hunter videos from the Explore Black Whale channel.',
  )
</script>

<Seo
  title="YouTube Shorts"
  {description}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: shorts.map((short, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: short[$locale],
      url: short.url,
    })),
  }}
/>

<article>
  <a href={$link('/cinema')}>← {fr ? 'Cinéma' : 'Cinema'}</a>
  <h1>YouTube Shorts</h1>
  <p>{description}</p>
  <div class="shorts">
    {#each shorts as short (short.id)}
      <section>
        {#if active === short.id}
          <iframe
            title={short[$locale]}
            src={'https://www.youtube-nocookie.com/embed/' + short.id + '?playsinline=1'}
            allowfullscreen
          ></iframe>
          <button class="close" onclick={() => (active = null)}>{fr ? 'Fermer' : 'Close'}</button>
        {:else}
          <button
            class="cover"
            onclick={() => (active = short.id)}
            aria-label={(fr ? 'Lire ' : 'Play ') + short[$locale]}
          >
            <img src={short.poster} alt="" loading="lazy" />
            <span aria-hidden="true">▶</span>
            <small>{chapterTime(short.seconds)}</small>
          </button>
        {/if}
        <h2>{short[$locale]}</h2>
        <a href={short.url} rel="external">{fr ? 'Voir sur YouTube' : 'Watch on YouTube'} ↗</a>
      </section>
    {/each}
  </div>
  <a href={youtube.url + '/shorts'}
    >{fr ? 'Tous les Shorts sur YouTube' : 'All Shorts on YouTube'} ↗</a
  >
</article>

<style>
  article {
    max-width: 76rem;
    margin: auto;
    padding: 3rem var(--page-gutter) 6rem;
  }
  h1 {
    font-size: clamp(2rem, 6vw, 4rem);
    letter-spacing: -0.04em;
    margin-bottom: 0.3em;
  }
  .shorts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
    gap: 2rem 1rem;
    margin: 2rem 0;
  }
  h2 {
    font-size: 1.05rem;
    margin: 0.75rem 0 0.4rem;
  }
  a,
  p {
    color: var(--text-secondary);
    text-underline-offset: 0.2em;
  }
  button {
    cursor: pointer;
    color: inherit;
  }
  .cover,
  iframe {
    display: block;
    width: 100%;
    aspect-ratio: 9/16;
    border-radius: 1rem;
    border: none;
    position: relative;
    overflow: hidden;
    padding: 0;
    background: #080a0c;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    position: absolute;
    inset: 0;
  }
  span {
    position: absolute;
    inset: 0;
    margin: auto;
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    background: #000b;
    color: white;
  }
  small {
    position: absolute;
    bottom: 0.7rem;
    right: 0.7rem;
    padding: 0.15rem 0.4rem;
    background: #080706ed;
    border-radius: 0.25rem;
    font-variant-numeric: tabular-nums;
    color: white;
  }
  .close {
    padding: 0.6rem 0;
    background: none;
    border: none;
    text-decoration: underline;
  }
</style>
