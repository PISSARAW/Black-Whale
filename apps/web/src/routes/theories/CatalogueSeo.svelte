<script lang="ts">
  import { theoryTag } from '$lib/i18n/theoryPath'
  import Seo from '$lib/components/Seo.svelte'
  import { absoluteUrl } from '$lib/seo/config'
  import { theoryEdition, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  let {
    data,
    title,
    documentLink,
  }: { data: PageData; title: string; documentLink: (path: string) => string } = $props()
  const fr = $derived($locale === 'fr')
</script>

<Seo
  title={title + ' · Hunter × Hunter'}
  canonicalPath="/theories"
  description={$theoryEdition
    ? $theoryEdition === 'zh'
      ? '依照所選話數，比較《獵人》王位繼承戰的讀者推論、漫畫場景與出處。'
      : $theoryEdition === 'ko'
        ? '선택한 회차까지의 원작 장면과 출처를 바탕으로 헌터×헌터 왕위 계승전에 관한 팬 가설을 비교해 보세요.'
        : $theoryEdition === 'de'
          ? 'Vergleiche Fantheorien zum Thronfolgekrieg in Hunter × Hunter, ihre Quellen und die Hinweise im Manga bis zum gewählten Kapitel.'
          : $theoryEdition === 'it'
            ? 'Confronta le teorie dei fan sulla guerra di successione in Hunter × Hunter, le fonti e gli indizi del manga fino al capitolo che hai scelto.'
            : $theoryEdition === 'id'
              ? 'Bandingkan teori penggemar tentang Perang Suksesi di Hunter × Hunter, sumbernya, dan bukti dari manga hingga bab yang kamu pilih.'
              : $theoryEdition === 'ar'
                ? 'قارن نظريات القرّاء حول صراع الخلافة في «هانتر × هانتر» ومصادرها وشواهد المانغا حتى الفصل الذي تختاره.'
                : $theoryEdition === 'ja'
                  ? '『HUNTER×HUNTER』の王位継承戦をめぐるファンの考察を、指定した話までの原作描写や出典と照らし合わせて比較できます。'
                  : $theoryEdition === 'ru'
                    ? 'Сравните теории поклонников Hunter × Hunter о войне за престол, их источники и свидетельства из манги до выбранной главы включительно.'
                    : $theoryEdition === 'pt-br'
                      ? 'Compare teorias de fãs sobre a Guerra de Sucessão em Hunter × Hunter, suas fontes e as pistas do mangá até o capítulo escolhido.'
                      : 'Compara teorías de fans sobre la guerra de sucesión de Hunter × Hunter, sus fuentes y los indicios del manga hasta el capítulo elegido.'
    : fr
      ? 'Comparez les théories de fans sur la guerre de succession de Hunter × Hunter, leurs sources et les indices du manga jusqu’au chapitre choisi.'
      : 'Compare Hunter × Hunter Succession War fan theories, their sources and manga evidence through your chosen chapter.'}
  translateJsonLd={false}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    inLanguage: $theoryEdition ? theoryTag($theoryEdition) : $locale,
    url: absoluteUrl(documentLink('/theories')),
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: data.entries.length,
      itemListElement: data.entries.map((entry, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: entry.current.title[$locale],
        url: absoluteUrl(documentLink(entry.path)),
      })),
    },
  }}
/>
<svelte:head>
  <link
    rel="describedby"
    type="application/ld+json"
    href={documentLink('/theories/graph.jsonld')}
  />
  <link rel="alternate" type="application/json" href={documentLink('/theories/answers.json')} />
  <link rel="alternate" type="text/markdown" href={documentLink('/theories/sources.md')} />
  <link
    rel="alternate"
    type="application/rss+xml"
    {title}
    href={documentLink('/theories/feed.xml')}
  /></svelte:head
>
