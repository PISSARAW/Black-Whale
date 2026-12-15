<script lang="ts">
  import Answers from './Answers.svelte'
  import { questionSchema } from '$lib/seo/theoryAnswers'
  import { link as localizedLink, locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import { collectionSchema, publisherSchema } from '$lib/seo/schema'
  import { absoluteUrl } from '$lib/seo/config'
  import Cite from '$lib/reading/Cite.svelte'
  import { catalogueUrl, licenceUrl } from '$lib/reading/citation'
  import type { PageData } from './$types'
  import '../chapters/guide.css'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Citer le Black Whale' : 'Citing the Black Whale')
  const description = $derived(
    fr
      ? 'Préparez une vidéo, une analyse ou une notice sur la guerre de succession. Chaque dossier sépare les faits, leur interprétation et ce qui reste à prouver.'
      : 'Prepare a video, analysis or wiki entry on the Succession War. Each brief separates the evidence, its interpretation and what remains unproven.',
  )
  const csv = $derived($localizedLink('/cite/scenes.csv'))
  const schemas = $derived([
    collectionSchema({
      name: title,
      path: $localizedLink('/cite'),
      description,
      items: data.cases.map((item) => ({
        name: item.title,
        path: $localizedLink('/cite#' + item.id),
      })),
    }),
    publisherSchema(),
    ...questionSchema(data.answers).map((node) => ({ '@context': 'https://schema.org', ...node })),
    ...(data.count
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'Dataset',
            name: fr ? 'Index des scènes du Black Whale' : 'Black Whale scene index',
            description: fr
              ? 'Scènes classées par chapitre, avec les personnages associés et les lieux documentés.'
              : 'Scenes by chapter with associated characters and documented locations.',
            url: absoluteUrl($localizedLink('/cite#data')),
            inLanguage: $locale,
            license: licenceUrl,
            creator: { '@type': 'Person', name: 'Ginks', url: catalogueUrl },
            distribution: {
              '@type': 'DataDownload',
              encodingFormat: 'text/csv',
              contentUrl: absoluteUrl(csv),
            },
          },
        ]
      : []),
  ])
</script>

<Seo {title} {description} jsonLd={schemas} translateJsonLd={false} />
<svelte:head>
  <link rel="alternate" type="application/json" href={$localizedLink('/cite/answers.json')} />
  <link rel="alternate" type="text/markdown" href={$localizedLink('/cite/answers.md')} />
</svelte:head>
<main class="voyage" data-hatsu-pass>
  <nav>
    <a href={$localizedLink('/cite/links')}>{fr ? 'Partager une ressource' : 'Share a resource'}</a>
    <a href={$localizedLink('/chapters')}>← {fr ? 'Guide des chapitres' : 'Chapter guide'}</a><a
      href={$localizedLink('/about')}>{fr ? 'Méthode et sources' : 'Method and sources'}</a
    >
  </nav>
  <header>
    <small>Hunter × Hunter · Black Whale 01</small>
    <h1>{title}</h1>
    <p>{description}</p>
    <p>
      {fr
        ? 'Pour le récit, citez le manga de Yoshihiro Togashi publié par Shueisha. Pour une chronologie ou un recoupement, ajoutez le lien du dossier utilisé.'
        : 'Credit Yoshihiro Togashi’s manga published by Shueisha for the story. For a timeline or comparison, add the link to the brief you used.'}
    </p>
  </header>
  <Answers answers={data.answers} />
  {#if data.eventGroups.length}
    <section id="events">
      <h2>{fr ? 'Citer un événement' : 'Cite an event'}</h2>
      <p>
        {fr
          ? 'Choisissez le chapitre puis la fiche à citer. Le lien de la carte sert à retrouver une vue du navire.'
          : 'Choose a chapter and cite the individual event page. Use the map link to share a view of the ship.'}
      </p>
      {#each data.eventGroups as group (group.chapter)}
        <details>
          <summary>{fr ? 'Chapitre' : 'Chapter'} {group.chapter} · {group.entries.length}</summary>
          <ul>
            {#each group.entries as entry (entry.path)}
              <li><a href={$localizedLink(entry.path)}>{entry.title}</a></li>
            {/each}
          </ul>
        </details>
      {/each}
    </section>
  {/if}
  {#if data.count}
    <section id="data">
      <h2>{fr ? 'Index des scènes' : 'Scene index'}</h2>
      <p>
        {fr ? 'Chapitres' : 'Chapters'}
        {data.first}–{data.last} · {data.count}
        {fr ? 'scènes' : 'scenes'}
      </p>
      <a class="download" href={csv} download data-sveltekit-reload
        >{fr ? 'Télécharger le CSV' : 'Download CSV'} ↓</a
      >
      <p>
        {fr
          ? 'Chaque ligne renvoie à une scène numérotée par le guide dans l’ordre du chapitre. Les colonnes de lieu restent vides si le niveau ou la pièce manque. Une mention ne prouve pas une présence physique.'
          : 'Each row links to a scene numbered by the guide in chapter order. Empty location fields mean the tier or room is unspecified. A mention alone does not establish physical presence.'}
      </p>
      <p>
        {fr ? 'Compilation adaptée du catalogue de' : 'Compilation adapted from the catalogue by'}
        <a href={catalogueUrl}>Ginks</a>
        · <a href={licenceUrl} rel="license">CC BY 4.0</a>. {fr
          ? 'Conservez le crédit et les liens, et signalez vos modifications. Le manga reste exclu de cette licence.'
          : 'Keep the credit and links, and indicate any changes. The manga is excluded from this licence.'}
      </p>
    </section>
    <ol class="contents">
      {#each data.cases as item (item.id)}<li><a href={'#' + item.id}>{item.title}</a></li>{/each}
    </ol>
  {:else}
    <p>
      {fr ? 'Votre limite précède le départ du navire.' : 'Your reading limit is before departure.'}
    </p>
  {/if}
  {#each data.cases as item (item.id)}
    <section id={item.id}>
      <small>{fr ? 'Chapitres' : 'Chapters'} · {item.chapters.join(' / ')}</small>
      <h2><a href={'#' + item.id}>{item.title}</a></h2>
      <p>{item.analysis}</p>
      <p class="caution">{item.caution}</p>
      <strong>{fr ? 'Vérifier dans le guide' : 'Check the evidence'}</strong>
      <ul>
        {#each item.links as source (source.href)}<li>
            <a href={$localizedLink(source.href)}>{source.label}</a>
          </li>{/each}
      </ul>
      <Cite
        reference={{
          title: item.title,
          path: $localizedLink('/cite#' + item.id),
          chapters: item.chapters,
        }}
      />
    </section>
  {/each}
</main>

<style>
  section {
    border-top: 1px solid color-mix(in srgb, currentColor 22%, transparent);
    scroll-margin-top: 6rem;
    padding: 2rem 0;
  }
  section:target {
    border-color: var(--accent-gold-bright);
  }
  section h2 {
    margin: 0.5rem 0 1rem;
  }
  #events {
    max-height: 23rem;
    overflow: auto;
    margin-block: 1.5rem;
  }
  summary {
    cursor: pointer;
    padding-block: 0.6rem;
    border-bottom: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  }
  section h2 a {
    color: inherit;
    text-decoration: none;
  }
  section p {
    max-width: 68ch;
    font-size: 1.07rem;
  }
  #data {
    background: color-mix(in srgb, currentColor 5%, transparent);
    padding: 1.4rem;
    margin: 2rem 0;
  }
  .download {
    display: inline-block;
    padding: 0.65rem 1rem;
    border: 1px solid currentColor;
    border-radius: 0.3rem;
    text-decoration: none;
  }
  li {
    padding: 0.35rem 0;
  }
  .contents {
    margin-bottom: 2.4rem;
    columns: 2 17rem;
  }
  .contents li {
    break-inside: avoid;
  }
  .caution {
    border-inline-start: 2px solid var(--accent-gold-bright);
    padding-inline-start: 1rem;
  }
</style>
