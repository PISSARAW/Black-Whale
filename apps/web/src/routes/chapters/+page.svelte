<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { collectionSchema, publisherSchema } from '$lib/seo/schema'
  import type { PageData } from './$types'
  import './guide.css'
  let { data }: { data: PageData } = $props()
  let selected = $state('')
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Le Black Whale chapitre par chapitre' : 'Black Whale chapter guide')
  const description = $derived(
    fr
      ? 'Suivez la traversée depuis le départ au chapitre 359. Retrouvez les scènes, les gardes, les princes et les pouvoirs de Nen associés à chaque chapitre.'
      : 'Follow the voyage from departure in chapter 359. Find scenes, guards, princes and related Nen abilities by chapter.',
  )
  const visible = $derived(data.chapters.filter((c) => !selected || c.cast.includes(selected)))
</script>

<Seo
  {title}
  {description}
  jsonLd={[
    collectionSchema({
      name: title,
      description,
      path: $link('/chapters'),
      items: data.chapters.map((c) => ({
        name: c.number + ' · ' + c.title,
        path: $link('/chapters/' + c.number),
      })),
    }),
    publisherSchema(),
  ]}
/>
<main class="voyage" data-hatsu-pass>
  <nav>
    <a href={$link('/')}>← Explore Black Whale</a><a href={$link('/questions')}
      >{fr ? 'Questions par thème' : 'Questions by topic'}</a
    ><a href={$link('/timeline')}>{fr ? 'Chronologie' : 'Timeline'}</a>
    <a data-sveltekit-reload href={$link('/black-whale')}>{fr ? '12 langues' : '12 languages'}</a>
  </nav>
  <header>
    <small>Hunter × Hunter · Black Whale 01</small>
    <h1>{title}</h1>
    <p>{description}</p>
  </header>
  {#if data.chapters.length}
    <div class="filters">
      <label
        >{fr ? 'Personnage cité' : 'Character referenced'}
        <select bind:value={selected}>
          <option value=""
            >{fr ? 'Tous les personnages' : 'All characters'} ({data.characters.length})</option
          >
          {#each data.characters as person (person.id)}<option value={person.id}
              >{person.name}</option
            >{/each}
        </select>
      </label>
      <span aria-live="polite"
        >{fr ? 'Chapitres' : 'Chapters'} · {visible.length} / {data.chapters.length}</span
      >
    </div>
    <ol>
      {#each visible as chapter (chapter.number)}
        <li>
          <a href={$link('/chapters/' + chapter.number)}>
            <strong>{chapter.number}</strong>
            <div>
              <h2>{chapter.title}</h2>
              <p>{chapter.summary}</p>
            </div>
            <span aria-hidden="true">→</span>
          </a>
        </li>
      {/each}
    </ol>
  {:else}
    <p>
      {fr
        ? 'Votre limite de lecture précède le départ du navire.'
        : 'Your reading limit is before the ship’s departure.'}
    </p>
  {/if}
</main>

<style>
  .filters,
  label {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .filters {
    justify-content: space-between;
    margin-block: 2rem;
    font-size: 0.95rem;
  }
  select {
    padding: 0.6rem;
    color: inherit;
    background: var(--surface-panel);
    border: 1px solid currentColor;
    border-radius: 0.3rem;
    max-width: 100%;
  }
  ol {
    list-style: none;
    padding: 0;
  }
  li a {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: clamp(0.65rem, 3vw, 2rem);
    align-items: baseline;
    padding: 1.35rem 0;
    text-decoration: none;
  }
  li a:hover h2 {
    text-decoration: underline;
  }
  strong {
    font-variant-numeric: tabular-nums;
    font-size: 1.3rem;
  }
  li h2 {
    margin: 0;
  }
  li p {
    margin: 0.5rem 0 0;
    color: var(--text-primary);
  }
</style>
