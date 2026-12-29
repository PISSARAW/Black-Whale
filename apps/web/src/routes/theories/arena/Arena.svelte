<script lang="ts">
  import { theoryTag } from '$lib/i18n/theoryPath'
  import { absoluteUrl } from '$lib/seo/config'
  import Seo from '$lib/components/Seo.svelte'
  import { tools } from '$lib/guide/tools'
  import Duel from '../workspace/Duel.svelte'
  import Workspace from '../workspace/Workspace.svelte'
  import Analysis from './Analysis.svelte'
  import { theoryEdition, link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import './arena.css'
  let { data }: { data: PageData } = $props()
  const arena = tools.find((tool) => tool.path === '/theories/arena')!
  const fr = $derived($locale === 'fr')
  const arenaName = $derived(
    fr ? 'Arène des théories' : (data.localizedContent?.['Theory Arena'] ?? 'Theory Arena'),
  )
  const intro = $derived(
    $theoryEdition
      ? $theoryEdition === 'zh'
        ? '依照你的閱讀進度，對照《獵人》漫畫場景、出處與論點，比較兩則推論。'
        : $theoryEdition === 'ko'
          ? '읽은 회차까지 공개된 헌터×헌터의 장면과 각 가설의 출처, 논거를 바탕으로 두 가설을 비교해 보세요.'
          : $theoryEdition === 'de'
            ? 'Vergleiche zwei Theorien zu Hunter × Hunter anhand ihrer Quellen, Argumente und der Hinweise im Manga bis zu deinem Lesestand.'
            : $theoryEdition === 'it'
              ? 'Confronta due teorie di Hunter × Hunter. Esamina le fonti, gli argomenti e gli indizi del manga fino al capitolo che hai letto.'
              : $theoryEdition === 'id'
                ? 'Bandingkan dua teori Hunter × Hunter. Telusuri sumber, argumen, dan bukti dari manga hingga bab yang sudah kamu baca.'
                : $theoryEdition === 'ar'
                  ? 'قارن بين نظريتين عن «هانتر × هانتر» واستعرض مصادرهما وحججهما وشواهد المانغا حتى الفصل الذي بلغته.'
                  : $theoryEdition === 'ja'
                    ? '『HUNTER×HUNTER』の2つの考察を、読んだ話までの描写や出典、論拠に基づいて比較します。'
                    : $theoryEdition === 'ru'
                      ? 'Сравните две теории по Hunter × Hunter, их источники и аргументы с учётом прочитанных глав.'
                      : $theoryEdition === 'pt-br'
                        ? 'Compare duas teorias de Hunter × Hunter, suas fontes e as pistas do mangá até o capítulo que você leu.'
                        : 'Compara dos teorías de Hunter × Hunter, sus fuentes y los indicios del manga hasta tu capítulo de lectura.'
      : arena[$locale][1],
  )
  const heading = $derived(
    data.feature?.[$locale] ??
      ($theoryEdition
        ? $theoryEdition === 'zh'
          ? '《獵人》推論擂台'
          : $theoryEdition === 'ko'
            ? '헌터×헌터 가설 아레나'
            : $theoryEdition === 'de'
              ? 'Theorien-Arena zu Hunter × Hunter'
              : $theoryEdition === 'it'
                ? 'Arena delle teorie di Hunter × Hunter'
                : $theoryEdition === 'id'
                  ? 'Arena Teori Hunter × Hunter'
                  : $theoryEdition === 'ar'
                    ? 'ساحة نظريات هانتر × هانتر'
                    : $theoryEdition === 'ja'
                      ? '『HUNTER×HUNTER』考察アリーナ'
                      : $theoryEdition === 'ru'
                        ? 'Сравнение теорий по Hunter × Hunter'
                        : $theoryEdition === 'pt-br'
                          ? 'Comparador de teorias de Hunter × Hunter'
                          : 'Comparador de teorías de Hunter × Hunter'
        : fr
          ? 'Comparateur de théories Hunter × Hunter'
          : 'Hunter × Hunter theory comparison'),
  )
  const description = $derived(
    data.feature && data.match
      ? data.match.sides.map((side) => side.current.title[$locale]).join(' · ') + ' — ' + intro
      : intro,
  )
  const match = $derived(data.match)
</script>

<Seo
  title={heading + ' · ' + arenaName}
  {description}
  translateJsonLd={false}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': data.feature ? 'WebPage' : 'WebApplication',
    name: heading,
    description,
    inLanguage: $theoryEdition ? theoryTag($theoryEdition) : $locale,
    url: absoluteUrl($link(data.feature?.path ?? '/theories/arena')),
    ...(data.feature
      ? {
          about: match?.sides.map((side) => ({
            '@type': 'CreativeWork',
            name: side.current.title[$locale],
            url: absoluteUrl($link(side.path)),
          })),
        }
      : {
          applicationCategory: 'ReferenceApplication',
          operatingSystem: 'Web',
          isAccessibleForFree: true,
        }),
  }}
/>

{#snippet panel(section: string)}
  <Analysis {data} {heading} {arenaName} {section} />
{/snippet}

{#if $theoryEdition}
  {@render panel('edition')}
{:else if match}
  <Duel {data} {match} {panel} />
{:else}
  <Workspace chapter={data.chapter} arena reference="duel" {panel}>
    <section class="bw-panel bw-blank">
      <h1>{arenaName}</h1>
      <p>
        {fr
          ? 'Il faut deux pistes disponibles à votre chapitre pour lancer un duel.'
          : 'You need two theories available at your chapter to start a duel.'}
      </p>
      <a class="bw-soft" href={$link('/theories?chapter=' + data.chapter)}
        >{fr ? 'Retour aux théories' : 'Back to theories'}</a
      >
    </section>
  </Workspace>
{/if}
