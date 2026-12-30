<script lang="ts">
  import Notebook from '../workspace/Notebook.svelte'
  import { verdicts } from '../workspace/notebook'
  import Assessment from './Assessment.svelte'
  import History from './History.svelte'
  import './document.css'
  import { theoryTag } from '$lib/i18n/theoryPath'
  import Scenario from './Scenario.svelte'
  import Investigation from './Investigation.svelte'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import TheoryDiscussion from '$lib/components/TheoryDiscussion.svelte'
  import FollowProject from '$lib/components/FollowProject.svelte'
  import TheoryLanguages from '$lib/components/TheoryLanguages.svelte'
  import CitableAnswers from '$lib/components/CitableAnswers.svelte'
  import { theoryAnswers, questionSchema } from '$lib/seo/theoryAnswers'
  import ShareKit from '$lib/components/ShareKit.svelte'
  import { SITE_URL } from '$lib/seo/config'
  import { shareKit } from '$lib/seo/share'
  import Seo from '$lib/components/Seo.svelte'
  import { theoryEdition, locale, link as localLink } from '$lib/i18n'
  import { theoryMetadata } from '$lib/seo/theory'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const row = $derived(data.entry.current)
  const source = $derived(row.sources[0])
  const book = $derived({ ...data.notebook, reading: data })
  const result = $derived(data.entry.assessment)
  const meta = $derived(theoryMetadata(data, $locale, $theoryEdition))
  const chapter = $derived('?chapter=' + data.chapter)
  const suffix = $derived(data.notebook.suffix)
  const authorPath = $derived(data.profile + suffix)
  const kit = $derived(
    shareKit(
      {
        kind: 'theory',
        path: data.path,
        author: source.author,
        platform: source.platform,
        title: row.title[$locale],
        chapter: data.chapter,
        historical: data.historical,
      },
      $locale,
      $theoryEdition,
    ),
  )
  const answers = $derived(
    theoryAnswers(row, $theoryEdition ? theoryTag($theoryEdition) : $locale, kit.url),
  )
</script>

<svelte:head>
  <link
    rel="describedby"
    type="application/ld+json"
    href={$localLink('/theories/graph.jsonld' + suffix)}
  />
  <link rel="alternate" type="text/markdown" href={$localLink(data.path + '/source.md' + suffix)} />
</svelte:head>

<Seo
  image={kit.card}
  imageAlt={kit.alt}
  translateJsonLd={false}
  type="article"
  canonicalPath={data.path}
  title={meta.title}
  description={meta.description}
  jsonLd={{ ...meta.jsonLd, hasPart: questionSchema(answers) }}
/>

{#snippet assessment()}
  <Assessment {data} />
{/snippet}

{#snippet investigation()}
  <Scenario {data} />
  {#key data.entry.id}<Investigation {data} />{/key}
{/snippet}

{#snippet appendix()}
  <History {data} />
  <h2 id="questions">{fr ? 'Questions fréquentes' : 'Frequently asked questions'}</h2>
  <CitableAnswers {answers} />
  {#each data.mysteries as mystery (mystery.path)}
    <p>
      <a href={$localLink(mystery.path + chapter + '&track=' + data.entry.id)}
        >{mystery.question[$locale]} →</a
      >
    </p>
  {/each}
  <TheoryLanguages path={data.path} {suffix} />
  <div id="share">
    {#key kit.shareUrl}<ShareKit
        preview={kit.card.slice(SITE_URL.length).replace('/card.png?', '/card.svg?')}
        kit={{
          ...kit,
          card: kit.card.slice(SITE_URL.length),
          badge: kit.badge.slice(SITE_URL.length),
        }}
        result={($theoryEdition
          ? $theoryEdition === 'zh'
            ? '編輯評估'
            : $theoryEdition === 'ko'
              ? '편집부 평가'
              : $theoryEdition === 'de'
                ? 'Einschätzung der Redaktion'
                : $theoryEdition === 'it'
                  ? 'Valutazione della redazione'
                  : $theoryEdition === 'id'
                    ? 'Penilaian redaksi'
                    : $theoryEdition === 'ar'
                      ? 'تقييم فريق التحرير'
                      : $theoryEdition === 'ja'
                        ? '編集部の評価'
                        : $theoryEdition === 'ru'
                          ? 'Оценка редакции'
                          : $theoryEdition === 'pt-br'
                            ? 'Avaliação editorial'
                            : 'Evaluación editorial'
          : fr
            ? 'Avis éditorial'
            : 'Editorial assessment') +
          ' · ' +
          ($theoryEdition
            ? data.localizedContent?.[verdicts[result.verdict].en]
            : verdicts[result.verdict][$locale]) +
          (result.score === null ? '' : ' · ' + result.score + '/100')}
      />{/key}
  </div>
  <footer class="reader-links">
    <a href={$localLink(authorPath + '#' + data.entry.id)}
      >{fr ? 'Voter ou suivre la publication' : 'Vote or follow this post'} →</a
    >
    <a
      href={$localLink(
        '/theories' + chapter + '&view=detail&q=' + data.entry.id + '#' + data.entry.id,
      )}>{fr ? 'Dossier dans le registre' : 'View in the registry'} →</a
    >
  </footer>
  <TheoryDiscussion posts={data.discussion} />
  <FollowProject placement="theories" />
  <Recommendations target={data.path} chapter={data.historical ? data.chapter : undefined} />
{/snippet}

<Notebook
  data={book}
  fullTheory={{ assessment, investigation, appendix, discussion: !!data.discussion.length }}
/>
