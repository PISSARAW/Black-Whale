<script lang="ts">
  import { cardUrl, type AppCard } from '$lib/seo/appCard'
  import { page } from '$app/stores'
  import { DEFAULT_IMAGE, SITE_NAME, TWITTER_CARD, absoluteUrl, pageTitle } from '$lib/seo/config'
  import { fullTheoryPath } from '$lib/i18n/theoryPath'
  import {
    theoryEdition,
    portugueseWalk,
    spanishWalk,
    arabicWalk,
    locale,
    routePath,
    t,
  } from '$lib/i18n'
  import { publicMetadata } from '$lib/i18n/publicText'
  import { DEFAULT_LOCALE, LOCALE_TAGS, alternatePaths, localizePath } from '$lib/i18n/config'

  let {
    canonicalPath = null,
    title = null,
    appendSiteName = true,
    description = null,
    image = DEFAULT_IMAGE,
    card,
    imageAlt = null,
    type = 'website',
    noindex = false,
    jsonLd = null,
    translateJsonLd = true,
  }: {
    /** Unprefixed path for a document also reachable via a legacy query URL. */
    canonicalPath?: string | null
    title?: string | null
    appendSiteName?: boolean
    /** Falls back to the site-wide description in the active locale. */
    description?: string | null
    card?: AppCard
    image?: string
    imageAlt?: string | null
    type?: 'video.other' | 'website' | 'article' | 'profile'
    noindex?: boolean | 'follow'
    /** A single schema.org node or a list of them, serialised into ld+json. */
    jsonLd?: unknown
    /** Disable for bilingual editorial copy containing verbatim source titles and handles. */
    translateJsonLd?: boolean
  } = $props()

  const socialImage = $derived(card ? cardUrl(card, $locale) : image)
  let resolvedTitle = $derived(
    title && !appendSiteName ? title : pageTitle(title, $t.seo.siteTitle),
  )
  const alt = $derived(imageAlt ?? (card ? resolvedTitle : null))
  let resolvedDescription = $derived(description ?? $t.seo.siteDescription)
  // Query strings (spoiler filters, selected character, …) are view state, not
  // distinct documents — the canonical always points at the bare path.
  let canonical = $derived(
    absoluteUrl(
      $theoryEdition
        ? $page.url.pathname
        : canonicalPath
          ? localizePath(canonicalPath, $locale)
          : $page.url.pathname,
    ),
  )
  const rawNodes = $derived(jsonLd === null ? [] : Array.isArray(jsonLd) ? jsonLd : [jsonLd])
  const nodes = $derived(
    translateJsonLd ? publicMetadata(rawNodes, $locale, $page.data.localizedContent) : rawNodes,
  )

  // Each locale is its own indexable document; the alternates tell crawlers they
  // are the same page, and `x-default` names the one to serve when no language
  // preference applies.
  let alternates = $derived(alternatePaths(canonicalPath ?? $routePath))
  let defaultAlternate = $derived(
    absoluteUrl(alternates.find((entry) => entry.locale === DEFAULT_LOCALE)!.path),
  )

  // A closing script tag inside a JSON string would end the block early, so
  // every angle bracket is escaped. The bracket itself is built from its char
  // code because the Svelte parser reads a literal one here as markup.
  const LESS_THAN = String.fromCharCode(60)
  const serialise = (node: unknown) => JSON.stringify(node).replaceAll(LESS_THAN, '\\u003c')
</script>

<svelte:head>
  <title>{resolvedTitle}</title>
  <meta name="description" content={resolvedDescription} />
  <link rel="canonical" href={canonical} />
  {#each alternates as alternate (alternate.locale)}
    <link
      rel="alternate"
      hreflang={LOCALE_TAGS[alternate.locale].html}
      href={absoluteUrl(alternate.path)}
    />
  {/each}
  {#if fullTheoryPath($routePath) && ($routePath === '/theories' || $routePath.startsWith('/theories/arena'))}
    <link rel="alternate" hreflang="es" href={absoluteUrl('/es' + $routePath)} />
    <link rel="alternate" hreflang="ar" href={absoluteUrl('/ar' + $routePath)} />
    <link rel="alternate" hreflang="ru" href={absoluteUrl('/ru' + $routePath)} />
    <link rel="alternate" hreflang="pt-BR" href={absoluteUrl('/pt-br' + $routePath)} />
  {/if}
  {#if $routePath === '/tour' && !canonicalPath}
    <link rel="alternate" hreflang="pt-BR" href={absoluteUrl('/pt-br/tour')} />
    <link rel="alternate" hreflang="es" href={absoluteUrl('/es/tour')} />
    <link rel="alternate" hreflang="ar" href={absoluteUrl('/ar/tour')} />
  {/if}
  <link rel="alternate" hreflang="x-default" href={defaultAlternate} />
  {#if noindex}
    <meta name="robots" content={noindex === 'follow' ? 'noindex, follow' : 'noindex, nofollow'} />
  {:else}
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  {/if}

  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:type" content={type} />
  <meta property="og:title" content={resolvedTitle} />
  <meta property="og:description" content={resolvedDescription} />
  <meta property="og:url" content={canonical + (card?.query ?? '')} />
  <meta property="og:image" content={socialImage} />
  {#if card}
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/png" />
  {/if}
  {#if alt}
    <meta property="og:image:alt" content={alt} />
    <meta name="twitter:image:alt" content={alt} />
  {/if}
  <meta
    property="og:locale"
    content={$theoryEdition === 'zh'
      ? 'zh_TW'
      : $theoryEdition === 'ko'
        ? 'ko_KR'
        : $theoryEdition === 'de'
          ? 'de_DE'
          : $theoryEdition === 'it'
            ? 'it_IT'
            : $theoryEdition === 'id'
              ? 'id_ID'
              : $theoryEdition === 'ar'
                ? 'ar_SA'
                : $theoryEdition === 'ja'
                  ? 'ja_JP'
                  : $theoryEdition === 'ru'
                    ? 'ru_RU'
                    : $portugueseWalk || $theoryEdition === 'pt-br'
                      ? 'pt_BR'
                      : $spanishWalk || $theoryEdition
                        ? 'es_ES'
                        : $arabicWalk
                          ? 'ar_SA'
                          : LOCALE_TAGS[$locale].openGraph}
  />
  {#each alternates.filter((alternate) => $portugueseWalk || $spanishWalk || $arabicWalk || alternate.locale !== $locale) as alternate (alternate.locale)}
    <meta property="og:locale:alternate" content={LOCALE_TAGS[alternate.locale].openGraph} />
  {/each}

  <meta name="twitter:card" content={TWITTER_CARD} />
  <meta name="twitter:title" content={resolvedTitle} />
  <meta name="twitter:description" content={resolvedDescription} />
  <meta name="twitter:image" content={socialImage} />

  {#each nodes as node, nodeIndex (nodeIndex)}
    <!-- eslint-disable-next-line svelte/no-at-html-tags, no-useless-escape -->
    {@html `<script type="application/ld+json">${serialise(node)}<\/script>`}
  {/each}
</svelte:head>
