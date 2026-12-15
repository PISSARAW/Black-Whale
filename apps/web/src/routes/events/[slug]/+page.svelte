<script lang="ts">
  import Cite from '$lib/reading/Cite.svelte'
  import { absoluteUrl } from '$lib/seo/config'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import RelatedTheories from '$lib/components/RelatedTheories.svelte'
  import type { PageData } from './$types'
  import Seo from '$lib/components/Seo.svelte'
  import { articleSchema, breadcrumbSchema, publisherSchema } from '$lib/seo/schema'
  import { link as localizedLink, locale, t } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import { LOCALE_TAGS } from '$lib/i18n/config'

  let { data }: { data: PageData } = $props()
  let event = $derived(data.event)
  const path = $derived($localizedLink('/events/' + encodeURIComponent(event.id)))
  const markdown = $derived(path + '/source.md')
  let description = $derived($t.discovery.event.seoDescription(event.title, event.chapter))
  const chapterNumber = (chapterId: string) => chapterId.replace(/^ch-/, '').split('.')[0]
</script>

<svelte:head>
  <link rel="alternate" type="text/markdown" href={absoluteUrl(markdown)} />
</svelte:head>

<Seo
  title={$t.discovery.event.seoTitle(event.title)}
  {description}
  type="article"
  jsonLd={[
    {
      ...articleSchema({
        name: event.title,
        path,
        description: event.summary ?? description,
        language: LOCALE_TAGS[$locale].html,
        modifiedAt: event.modifiedAt,
        mainEntity: { '@type': 'Thing', name: event.title },
      }),
      citation: {
        '@type': 'Chapter',
        name: event.chapterTitle,
        position: event.chapter,
        isPartOf: { '@type': 'CreativeWorkSeries', name: 'Hunter × Hunter' },
      },
      encoding: {
        '@type': 'MediaObject',
        encodingFormat: 'text/markdown',
        contentUrl: absoluteUrl(markdown),
      },
    },
    publisherSchema(),
    breadcrumbSchema([
      { name: $t.common.home, path: $localizedLink('/') },
      { name: $t.discovery.event.archive, path: $localizedLink('/timeline') },
      { name: event.title, path: $localizedLink(`/events/${event.id}`) },
    ]),
  ]}
/>

<article class="event-dossier" data-event-detail={event.id}>
  <nav>
    <a href={$localizedLink(`/timeline#event-${event.id}`)}>← {$t.discovery.event.archive}</a>
  </nav>
  {#if data.chapterHref}
    <nav>
      <a href={$localizedLink(data.chapterHref)}
        >{$t.discovery.chapter(event.chapter)} · {$locale === 'fr'
          ? 'Guide de lecture'
          : 'Reading guide'}</a
      >
    </nav>
  {/if}
  {#if data.recapHref}
    <nav><a href={$localizedLink(data.recapHref)}>{readingCopy[$locale].title}</a></nav>
  {/if}
  <header>
    <p class="chapter">{$t.discovery.chapter(event.chapter)} · {event.chapterTitle}</p>
    <h1>{event.title}</h1>
    <p class="answer">{event.summary}</p>
  </header>

  <Cite reference={{ title: event.title, path, chapters: [event.chapter] }} />
  <a href={markdown} data-sveltekit-reload
    >{$locale === 'fr' ? 'Fiche Markdown' : 'Markdown source'}</a
  >

  <dl class="facts">
    <div>
      <dt>{$t.discovery.event.chapter}</dt>
      <dd>{$t.discovery.chapter(event.chapter)}</dd>
    </div>
    <div>
      <dt>{$t.discovery.event.time}</dt>
      <dd>
        {data.chronology?.occurredAtLabel ?? event.occurredAtLabel ?? $t.discovery.event.undated}
      </dd>
    </div>
    <div>
      <dt>{$t.discovery.event.location}</dt>
      <dd>{data.location?.name ?? $t.discovery.event.unknownLocation}</dd>
    </div>
  </dl>

  {#if data.participants.length}
    <section>
      <h2>{$t.discovery.event.participants}</h2>
      <ul class="chips">
        {#each data.participants as participant (participant.id)}
          <li><a href={$localizedLink(`/characters/${participant.id}`)}>{participant.name}</a></li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if data.uses.length}
    <section>
      <h2>{$t.discovery.event.abilities}</h2>
      <ul class="uses">
        {#each data.uses as use (use.id)}
          <li>
            <a href={$localizedLink(`/abilities/${use.abilityId}`)}>{use.abilityName}</a>
            <span>{use.userName} · {use.note}</span>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  <section class="sources">
    <h2>{$t.discovery.sources}</h2>
    <ul class="chips">
      {#each event.sources as source (source.chapterId)}
        <li>
          <a href={$localizedLink(`/timeline#chapter-${chapterNumber(source.chapterId)}`)}
            >{$t.discovery.chapter(chapterNumber(source.chapterId))}</a
          >
          {#if source.note}<small>{source.note}</small>{/if}
        </li>
      {/each}
    </ul>
  </section>

  <div class="actions" data-hatsu-pass>
    <a href={$localizedLink(`/timeline#event-${event.id}`)}>{$t.discovery.event.openTimeline} →</a>
    {#if data.mapHref}
      <a href={$localizedLink(data.mapHref)}>{$t.discovery.event.openMap} →</a>
    {/if}
  </div>
  <RelatedTheories items={data.relatedTheories} />

  <footer>{$t.discovery.modified(event.modifiedAt)}</footer>
  <Recommendations target={'/events/' + event.id} />
</article>

<style>
  .event-dossier {
    max-width: 900px;
    margin: auto;
    padding: 2rem var(--page-gutter) 6rem;
  }
  a {
    color: var(--accent-gold-bright);
  }
  header {
    padding: clamp(2rem, 6vw, 5rem) 0 3rem;
    border-bottom: 1px solid var(--line-default);
  }
  .chapter {
    color: var(--accent-gold-bright);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
  h1 {
    margin: 0;
    font-size: clamp(2.7rem, 7vw, 5.4rem);
    font-weight: 450;
    line-height: 1.05;
  }
  .answer {
    max-width: 760px;
    color: var(--text-secondary);
    font-size: 1.05rem;
    line-height: 1.85;
  }
  .facts {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1px;
    margin: 0;
    background: var(--line-default);
  }
  .facts div {
    padding: 1.2rem;
    background: var(--surface-void);
  }
  dt {
    color: var(--text-muted);
    font-size: 0.72rem;
  }
  dd {
    margin: 0.45rem 0 0;
    line-height: 1.6;
  }
  section {
    padding: 2.5rem 0;
    border-bottom: 1px solid var(--line-default);
  }
  h2 {
    margin: 0 0 1rem;
    font-size: 1.15rem;
  }
  .chips,
  .uses {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    padding: 0;
    list-style: none;
  }
  .chips li,
  .uses li {
    padding: 0.7rem 0.85rem;
    border: 1px solid var(--line-default);
  }
  .uses span,
  small {
    display: block;
    margin-top: 0.35rem;
    color: var(--text-muted);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    padding-top: 2.5rem;
  }
  footer {
    padding-top: 2rem;
    color: var(--text-muted);
    font-size: 0.75rem;
  }
  @media (max-width: 700px) {
    .facts {
      grid-template-columns: 1fr;
    }
  }
</style>
