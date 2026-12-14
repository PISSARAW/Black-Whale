<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { collectionSchema, publisherSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'
  import '../chapters/guide.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Parcours du Black Whale' : 'Black Whale journeys')
  const description = $derived(
    fr
      ? 'Suivez une intrigue de la guerre de succession, du chapitre au plan du navire. Retrouvez les scènes en 3D, les films de fans, les jeux et les simulations associés.'
      : 'Follow a Succession War storyline from the chapter to the ship map. Find related 3D scenes, fan films, games and simulations.',
  )
</script>

<Seo
  {title}
  {description}
  jsonLd={[
    collectionSchema({
      name: title,
      path: $link('/journeys'),
      description,
      items: data.journeys.map((item) => ({ name: item.title, path: $link(item.href) })),
    }),
    publisherSchema(),
  ]}
/>
<article class="voyage" data-hatsu-pass>
  <nav>
    <a href={$link('/chapters')}>← {fr ? 'Guide des chapitres' : 'Chapter guide'}</a><a
      href={$link('/questions')}>{fr ? 'Questions par thème' : 'Questions by topic'} →</a
    >
  </nav>
  <header>
    <small>Hunter × Hunter · Black Whale 01</small>
    <h1>{title}</h1>
    <p>{description}</p>
  </header>
  <ol>
    {#each data.journeys as item (item.href)}
      <li>
        <a href={$link(item.href)}>
          <small>Ch. {item.chapter} · {fr ? 'Niveau' : 'Tier'} {item.tier}</small>
          <h2>{item.title} <span aria-hidden="true">→</span></h2>
          <p>{item.focus}</p>
          <strong
            >{fr ? 'Carte' : 'Map'}{item.view ? ' · 3D' : ''}{item.film ? ' · Film' : ''}{item.game
              ? fr
                ? ' · Jeu'
                : ' · Game'
              : ''} · Simulation</strong
          >
        </a>
      </li>
    {:else}
      <li>
        {fr
          ? 'Le premier parcours commence au chapitre 359. Vous pouvez ajuster votre limite de lecture en haut de page.'
          : 'The first journey starts at chapter 359. You can adjust your reading limit at the top of the page.'}
      </li>
    {/each}
  </ol>
</article>

<style>
  ol {
    list-style: none;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    gap: 1.15rem;
    margin-top: 2rem;
  }
  li a {
    display: flex;
    height: 100%;
    flex-direction: column;
    text-decoration: none;
    padding: 1.25rem;
    background: #ffffff06;
    border-radius: 0 0 0.65rem 0.65rem;
  }
  li a:hover,
  li a:focus-visible {
    background: #efc78512;
  }
  .voyage li h2 {
    margin: 0.7rem 0 0;
    color: var(--text-primary);
    font-size: 1.55rem;
  }
  li p {
    color: var(--text-primary);
    opacity: 0.85;
  }
  strong {
    margin-top: auto;
    font-size: 0.85rem;
  }
</style>
