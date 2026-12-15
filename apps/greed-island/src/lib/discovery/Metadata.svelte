<script lang="ts">
  import { origin } from './pages'
  let {
    title,
    description,
    path,
    kind,
    language = 'fr',
    extra = {},
  }: {
    title: string
    description: string
    path: string
    kind: string
    language?: string
    extra?: Record<string, unknown>
  } = $props()
  const url = $derived(origin + path)
  const json = $derived(
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': kind,
      name: title,
      description,
      url,
      inLanguage: language,
      ...extra,
    }).replaceAll('<', '\\u003c'),
  )
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content="website" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta property="og:image" content={origin + '/ile-des-brumes.webp'} />
  <!-- JSON.stringify and escaping every < prevent data from closing the script element. -->
  <!-- eslint-disable-next-line svelte/no-at-html-tags, no-useless-escape -->
  {@html `<script type="application/ld+json">${json}<\/script>`}
</svelte:head>
