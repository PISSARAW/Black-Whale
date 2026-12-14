<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Cite from '$lib/reading/Cite.svelte'
  import Seo from '$lib/components/Seo.svelte'
  import { breadcrumbSchema, collectionSchema, publisherSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'
  import '../../chapters/guide.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const back = $derived(fr ? 'Questions sur le Black Whale' : 'Black Whale questions')
  const title = $derived(data.title + ' · Hunter × Hunter')
  const description = $derived(data.cards[0].question + ' ' + data.cards[0].answer)
</script>

<Seo
  {title}
  {description}
  jsonLd={[
    collectionSchema({
      name: title,
      description,
      path: $link(data.path),
      items: data.cards.map((c) => ({ name: c.question, path: $link(data.path + '#' + c.id) })),
    }),
    breadcrumbSchema([
      { name: 'Explore Black Whale', path: $link('/') },
      { name: back, path: $link('/questions') },
      { name: data.title, path: $link(data.path) },
    ]),
    publisherSchema(),
  ]}
/>
<main class="voyage" data-hatsu-pass>
  <nav>
    <a href={$link('/questions')}>← {back}</a><a href={$link('/chapters')}
      >{fr ? 'Chapitres' : 'Chapters'}</a
    >
    <a href={$link('/cite')}>{fr ? 'Dossiers et sources' : 'Research briefs'}</a>
  </nav>
  <header>
    <small>Hunter × Hunter · Black Whale 01</small>
    <h1>{data.title}</h1>
    <p>
      {data.practical
        ? fr
          ? 'Guide des créations et outils de fans d’Explore Black Whale.'
          : 'A guide to Explore Black Whale’s fan projects and tools.'
        : fr
          ? 'Les réponses renvoient aux chapitres de Hunter × Hunter de Yoshihiro Togashi et suivent votre limite de lecture.'
          : 'Answers link to chapters of Yoshihiro Togashi’s Hunter × Hunter and follow your reading limit.'}
    </p>
  </header>
  {#each data.cards as card (card.id)}
    <section id={card.id}>
      <h2><a href={'#' + card.id}>{card.question}</a></h2>
      <p>{card.answer}</p>
      <div>
        {#each card.chapters as number (number)}
          <a href={$link('/chapters/' + number)}>{fr ? 'Chapitre' : 'Chapter'} {number} →</a>
        {/each}
        {#if card.resource}<a href={$link(card.resource)}
            >{fr ? 'Ouvrir sur Explore Black Whale' : 'Open on Explore Black Whale'} →</a
          >{/if}
      </div>
      <Cite
        reference={{
          title: card.question,
          path: $link(data.path + '#' + card.id),
          chapters: card.chapters,
        }}
      />
    </section>
  {/each}
  <footer>
    <nav>
      <a href={$link('/questions')}>← {back}</a><a href={$link('/about')}
        >{fr ? 'Méthode et sources' : 'Method and sources'}</a
      >
    </nav>
  </footer>
</main>

<style>
  header {
    margin-bottom: 2rem;
  }
  section {
    border-top: 1px solid color-mix(in srgb, currentColor 20%, transparent);
    padding: 1.6rem 0;
    scroll-margin-top: 6rem;
  }
  section:target {
    border-color: var(--accent-gold-bright);
  }
  section h2 {
    margin-top: 0;
  }
  section h2 a {
    color: inherit;
    text-decoration: none;
  }
  section h2 a:hover {
    text-decoration: underline;
  }
  section p {
    font-size: 1.08rem;
    max-width: 66ch;
  }
  section div {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.25rem;
    margin-top: 0.85rem;
  }
</style>
