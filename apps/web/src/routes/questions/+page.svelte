<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { collectionSchema, publisherSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'
  import '../chapters/guide.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Questions sur le Black Whale' : 'Black Whale questions')
  const description = $derived(
    fr
      ? 'Retrouvez une scène de la guerre de succession, vérifiez un détail dans son chapitre ou découvrez la carte et les adaptations du navire.'
      : 'Find a Succession War scene, check a detail against its chapter or explore the ship map and fan adaptations.',
  )
  const groups = $derived([
    {
      title: fr ? 'Dans le manga' : 'In the manga',
      items: data.topics.filter((t) => !t.practical),
    },
    {
      title: fr ? 'Explorer le site' : 'Explore the site',
      items: data.topics.filter((t) => t.practical),
    },
  ])
</script>

<Seo
  {title}
  {description}
  jsonLd={[
    collectionSchema({
      name: title,
      description,
      path: $link('/questions'),
      items: data.topics.map((t) => ({ name: t.title, path: $link(t.path) })),
    }),
    publisherSchema(),
  ]}
/>
<main class="voyage" data-hatsu-pass>
  <nav>
    <a href={$link('/')}>← Explore Black Whale</a><a href={$link('/chapters')}
      >{fr ? 'Chapitres' : 'Chapters'}</a
    >
  </nav>
  <header>
    <small>Hunter × Hunter · Black Whale 01</small>
    <h1>{title}</h1>
    <p>{description}</p>
  </header>
  {#each groups as group (group.title)}
    {#if group.items.length}
      <h2>{group.title}</h2>
      <ul>
        {#each group.items as item (item.path)}
          <li>
            <a href={$link(item.path)}>
              <small
                >{item.count}
                {item.count === 1 ? 'question' : 'questions'} · {fr ? 'Dès le ch.' : 'From ch.'}
                {item.first}</small
              >
              <h3>{item.title} →</h3>
              <p>{item.preview}</p>
            </a>
          </li>
        {/each}
      </ul>
    {/if}
  {/each}
  {#if !data.topics.length}
    <p>
      {fr
        ? 'Les premières questions sont disponibles dès le départ au chapitre 359.'
        : 'The first questions are available from the departure in chapter 359.'}
    </p>
  {/if}
</main>

<style>
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
    column-gap: 2rem;
    padding: 0;
    list-style: none;
  }
  li a {
    display: block;
    padding: 1.2rem 0;
    text-decoration: none;
  }
  li a:hover h3 {
    text-decoration: underline;
  }
  li h3 {
    font:
      1.4rem/1.2 Georgia,
      serif;
    margin: 0.4rem 0;
  }
  li p {
    color: var(--text-primary);
  }
</style>
