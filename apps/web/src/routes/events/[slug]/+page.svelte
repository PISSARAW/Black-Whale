<script lang="ts">
  import Reader from '../../chapters/Reader.svelte'
  import Illustration from '../../chapters/Illustration.svelte'
  import References from '../../chapters/[number]/References.svelte'
  import Portrait from '../../characters/Portrait.svelte'
  import Icon from '../../questions/Icon.svelte'
  import AppIcon from '$lib/search/AppIcon.svelte'
  import './event.css'
  import { absoluteUrl } from '$lib/seo/config'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import RelatedTheories from '$lib/components/RelatedTheories.svelte'
  import type { PageData } from './$types'
  import Seo from '$lib/components/Seo.svelte'
  import { articleSchema, breadcrumbSchema, publisherSchema } from '$lib/seo/schema'
  import { link as localizedLink, locale, t } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import { page } from '$app/state'
  import { returnToTimeline, withTimeline } from '$lib/reading/timelineLinks'
  import { LOCALE_TAGS } from '$lib/i18n/config'

  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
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

<Reader>
  <div class="cp-reading">
    <div class="cp-horizon" aria-hidden="true"></div>
    <article id="cp-detail" class="cp-wrap event-sheet" data-event-detail={event.id}>
      <nav class="cp-breadcrumb" aria-label={$t.discovery.event.archive}>
        <a href={$localizedLink('/timeline#event-' + event.id)}
          ><Icon name="back" />{$t.discovery.event.archive}</a
        >
        {#if data.chapterHref}
          <a href={$localizedLink(data.chapterHref)}>
            <Icon name="book" />{$t.discovery.chapter(event.chapter)} · {fr
              ? 'Guide de lecture'
              : 'Reading guide'}
          </a>
        {/if}
        {#if data.recapHref}
          <a href={$localizedLink(data.recapHref)}>{readingCopy[$locale].title}</a>
        {/if}
      </nav>
      <header class="cp-article">
        <Illustration number={event.chapter} />
        <div>
          <span class="cp-meta"
            >{$t.discovery.chapter(event.chapter)} <small>{event.chapterTitle}</small></span
          >
          <h1>{event.title}</h1>
          <p>{event.summary}</p>
        </div>
      </header>
      {#key event.id}
        <References
          reference={{ title: event.title, path, chapters: [event.chapter] }}
          {markdown}
          bookmark={!!data.chapterHref}
        />
      {/key}
      <dl class="facts">
        <div>
          <dt>{$t.discovery.event.chapter}</dt>
          <dd>{$t.discovery.chapter(event.chapter)}</dd>
        </div>
        <div>
          <dt>{$t.discovery.event.time}</dt>
          <dd>
            {data.chronology?.occurredAtLabel ??
              event.occurredAtLabel ??
              $t.discovery.event.undated}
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
          <div class="cp-links">
            {#each data.participants as participant (participant.id)}
              <a class="cp-personlink" href={$localizedLink(`/characters/${participant.id}`)}
                ><Portrait id={participant.id} name={participant.name} /><span
                  >{participant.name}</span
                ></a
              >
            {/each}
          </div>
        </section>
      {/if}

      {#if data.uses.length}
        <section>
          <h2>{$t.discovery.event.abilities}</h2>
          <ul class="uses">
            {#each data.uses as use (use.id)}
              <li>
                <a href={$localizedLink(`/abilities/${use.abilityId}`)}
                  ><span class="cp-logo"><AppIcon href="/abilities" /></span>{use.abilityName}</a
                >
                <span>{use.userName} · {use.note}</span>
              </li>
            {/each}
          </ul>
        </section>
      {/if}

      <section class="sources">
        <h2>{$t.discovery.sources}</h2>
        <ul>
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

      <div class="cp-links event-actions">
        <a href={$localizedLink(returnToTimeline(page.url.searchParams, event.id))}
          ><span class="cp-logo"><AppIcon href="/timeline" /></span>{$t.discovery.event
            .openTimeline}
          <Icon name="arrow" /></a
        >
        {#if data.mapHref}
          <a href={$localizedLink(withTimeline(data.mapHref, page.url))}
            ><Icon name="pin" />{$t.discovery.event.openMap} <Icon name="arrow" /></a
          >
        {/if}
      </div>
      <RelatedTheories items={data.relatedTheories} />

      <footer>{$t.discovery.modified(event.modifiedAt)}</footer>
      <Recommendations chapter={data.limit} target={'/events/' + event.id} />
    </article>
  </div>
</Reader>
