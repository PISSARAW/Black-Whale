<script lang="ts">
  import { questionSchema } from '$lib/seo/theoryAnswers'
  import type { citationSheet } from './citations'
  import Seo from '$lib/components/Seo.svelte'
  import { link as localizedLink, locale } from '$lib/i18n'
  import { type Film } from './catalog'
  import { videoMetadata, videoSchema, type WatchVideo } from './watch'
  import { durationSeconds } from './youtube'

  let {
    film,
    video,
    path,
    sheet,
    transcript = null,
  }: {
    sheet: ReturnType<typeof citationSheet>
    transcript?: { text: string }[] | null
    film: Film
    video: WatchVideo | null
    path: string
  } = $props()
  let options = $derived(video && { film, video, path, locale: $locale })
  let schema = $derived(options && videoSchema(options))
  let metadata = $derived(options && videoMetadata(options))
  let title = $derived(metadata?.name ?? film.copy[$locale].title)
  let player = $derived(metadata?.embedUrl ?? metadata?.contentUrl)
  let videoNode = $derived(
    schema && transcript
      ? { ...schema, transcript: transcript.map((c) => c.text).join(String.fromCharCode(10)) }
      : schema,
  )
  let questions = $derived(
    questionSchema(sheet.answers).map((node) => ({ '@context': 'https://schema.org', ...node })),
  )
</script>

<Seo
  title={title + (film.slug === 'morenas-game' ? ' · Morena Prudo' : '') + ' | Hunter × Hunter'}
  description={metadata?.description ?? film.copy[$locale].synopsis}
  card={{ app: 'cinema', result: film.slug }}
  imageAlt={title}
  type={metadata ? 'video.other' : 'website'}
  canonicalPath={path}
  jsonLd={videoNode ? [videoNode, ...questions] : questions}
  translateJsonLd={false}
/>
<svelte:head>
  <link rel="alternate" type="text/markdown" href={sheet.page + '/source.md'} />
  <link
    rel="alternate"
    type="application/rss+xml"
    title="Black Whale Cinema"
    href={$localizedLink('/cinema.rss')}
  />
  {#if metadata && player}
    <meta property="og:video" content={player} />
    <meta property="og:video:secure_url" content={player} />
    <meta property="og:video:type" content={metadata.embedUrl ? 'text/html' : 'video/mp4'} />
    <meta property="video:duration" content={String(durationSeconds(metadata.duration))} />
    {#if metadata.publishedAt}
      <meta property="video:release_date" content={metadata.publishedAt} />
    {/if}
  {/if}
</svelte:head>
