<script lang="ts">
  import Seo from '$lib/components/Seo.svelte'
  import { link as localizedLink, locale } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import { filmPoster, type Film } from './catalog'
  import { videoMetadata, videoSchema, type WatchVideo } from './watch'
  import { durationSeconds } from './youtube'

  let { film, video, path }: { film: Film; video: WatchVideo | null; path: string } = $props()
  let options = $derived(video && { film, video, path, locale: $locale })
  let metadata = $derived(options && videoMetadata(options))
  let title = $derived(metadata?.name ?? film.copy[$locale].title)
  let player = $derived(metadata?.embedUrl ?? metadata?.contentUrl)
</script>

<Seo
  title={title + ' | Hunter × Hunter'}
  description={metadata?.description ?? film.copy[$locale].synopsis}
  image={metadata?.thumbnail ?? absoluteUrl(filmPoster(film))}
  imageAlt={title}
  type={metadata ? 'video.other' : 'website'}
  canonicalPath={path}
  jsonLd={options && videoSchema(options)}
  translateJsonLd={false}
/>
<svelte:head>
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
