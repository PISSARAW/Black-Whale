<script lang="ts">
  import { theoryTag } from '$lib/i18n/theoryPath'
  import AtomicHypotheses from './AtomicHypotheses.svelte'
  import EditorialReview from './EditorialReview.svelte'
  import WrittenPassages from './WrittenPassages.svelte'
  import RedditPassages from './RedditPassages.svelte'
  import VideoPassages from './VideoPassages.svelte'
  import Scenario from './Scenario.svelte'
  import Favorite from '../Favorite.svelte'
  import Investigation from './Investigation.svelte'
  import ScoreHistory from '../ScoreHistory.svelte'
  import Recommendations from '$lib/cinema/Recommendations.svelte'
  import TheoryDiscussion from '$lib/components/TheoryDiscussion.svelte'
  import FollowProject from '$lib/components/FollowProject.svelte'
  import TheoryLanguages from '$lib/components/TheoryLanguages.svelte'
  import CitableAnswers from '$lib/components/CitableAnswers.svelte'
  import { theoryAnswers, questionSchema } from '$lib/seo/theoryAnswers'
  import ShareKit from '$lib/components/ShareKit.svelte'
  import { shareKit } from '$lib/seo/share'
  import Seo from '$lib/components/Seo.svelte'
  import { theoryChapter, theoryEdition, locale, link as localLink } from '$lib/i18n'
  import { theoryMetadata } from '$lib/seo/theory'
  import EvidenceReview from './EvidenceReview.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const row = $derived(data.entry.current)
  const source = $derived(row.sources[0])
  const written = $derived(
    row.sourceArguments?.filter(
      (point) =>
        point.passage.kind === 'text' &&
        point.sourceUrl === source.url &&
        (source.platform === 'note' || source.platform === 'Forums Mangas France'),
    ),
  )
  const passages = $derived(
    row.sourceArguments?.filter(
      (point) =>
        (point.passage.kind === 'transcript' || point.passage.kind === 'timed-summary') &&
        row.sources.some((item) => item.platform === 'YouTube' && item.url === point.sourceUrl),
    ),
  )
  const result = $derived(data.entry.assessment)
  const meta = $derived(theoryMetadata(data, $locale, $theoryEdition))
  const chapter = $derived('?chapter=' + data.chapter)
  const suffix = $derived(data.historical ? chapter : '')
  const groups = $derived([
    { title: fr ? 'Personnages' : 'Characters', links: data.references?.characters },
    { title: fr ? 'Capacités de Nen' : 'Nen abilities', links: data.references?.abilities },
    { title: fr ? 'Événements cités' : 'Cited events', links: data.references?.events },
    { title: fr ? 'Chapitres cités' : 'Cited chapters', links: data.references?.chapters },
  ])
  const authorPath = $derived(data.profile + (data.historical ? chapter : ''))
  const date = $derived(
    new Intl.DateTimeFormat($theoryEdition ? theoryTag($theoryEdition) : $locale, {
      dateStyle: 'long',
      timeZone: 'UTC',
    }),
  )
  const verdict = {
    unknown: ['Indices insuffisants', 'Insufficient evidence'],
    open: ['En débat', 'Open'],
    confirmed: ['Confirmée', 'Confirmed'],
    refuted: ['Réfutée', 'Refuted'],
    conflict: ['Preuves contradictoires', 'Conflicting evidence'],
  }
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

<article>
  <nav aria-label={fr ? 'Fil d’Ariane' : 'Breadcrumb'}>
    <a href={$localLink('/theories' + (data.historical ? chapter : ''))}
      >← {fr ? 'Théories de fans' : 'Fan theories'}</a
    >
    <span>{data.entry.id.toUpperCase()}</span>
  </nav>
  <header>
    <small>Hunter × Hunter · {row.topic?.[$locale] ?? 'Black Whale 01'}</small>
    <h1>{row.title[$locale]}</h1>
    <Favorite id={data.entry.id} title={row.title[$locale]} />
    <TheoryLanguages path={data.path} {suffix} />
    <a href={$localLink(authorPath)}><bdi>{source.author}</bdi></a> · {source.platform} ·
    <time datetime={source.published}>{date.format(new Date(source.published))}</time>
    <p class="lead">{row.summary[$locale]}</p>
    <nav class="jump" aria-label={fr ? 'Sommaire' : 'Contents'}>
      <a href="#assessment">{fr ? 'Évaluation' : 'Assessment'}</a>
      {#if written?.length}<a href="#written-passages">Arguments</a>{/if}
      {#if row.redditReview}<a href="#reddit-passages">Reddit</a>{/if}
      {#if passages?.length}<a href="#video-passages">{fr ? 'Vidéo' : 'Video'}</a>{/if}
      {#if data.atomicHypotheses.length}<a href="#independent-checks"
          >{fr ? 'Hypothèses' : 'Hypotheses'}</a
        >{/if}
      {#if data.editorialReview}<a href="#editorial-review">{fr ? 'Analyse' : 'Analysis'}</a>{/if}
      <a href="#evidence">{fr ? 'Arguments' : 'Evidence'}</a>
      <a href="#whatif">{fr ? 'Et si…' : 'What if…'}</a>
      <a href="#investigate">{fr ? 'Enquêter' : 'Investigate'}</a>
      <a href="#sources">Sources</a>
      <a href="#history">{fr ? 'Historique' : 'History'}</a>
      <a href="#questions">{fr ? 'Questions fréquentes' : 'FAQ'}</a>
    </nav>
  </header>

  <section class="assessment" id="assessment">
    <small
      >{#if $theoryEdition === 'ja'}{$theoryChapter(data.chapter)}時点の確からしさ{:else}{fr
          ? 'Plausibilité au chapitre'
          : 'Plausibility at chapter'}
        {data.chapter}{/if}</small
    >
    <h2>
      {verdict[result.verdict][fr ? 0 : 1]}{#if result.score !== null}
        · {result.score}/100{/if}
    </h2>
    <p>
      {fr
        ? 'Évaluation éditoriale des indices disponibles à ce chapitre. Ce score ne mesure pas une probabilité.'
        : 'An editorial assessment of the evidence available at this chapter. The score is not a probability.'}
    </p>
    {#if result.credibility}
      {@const audit = result.credibility}
      <details>
        <summary>{fr ? 'Calcul de la crédibilité' : 'Credibility calculation'}</summary>
        <p>
          {fr ? 'Bilan des scènes' : 'Scene assessment'} · {audit.original ?? '—'} / 100<br />
          {fr ? 'Hypothèses centrales' : 'Central claims'} · {audit.core} / 100 ({audit.mode ===
          'all'
            ? fr
              ? 'minimum requis'
              : 'weakest requirement'
            : fr
              ? 'meilleure alternative'
              : 'strongest alternative'})
        </p>
        <p>
          {fr
            ? 'Pour une théorie ouverte, on prend la moyenne arrondie des deux notes, ou la note centrale seule si le bilan des scènes est vide. Une preuve décisive prime. Les prérequis de la théorie peuvent ensuite limiter le résultat.'
            : 'Open theories use the rounded mean of both ratings, or the central rating alone when the scene assessment is empty. Decisive evidence takes priority. Theory prerequisites may then cap the result.'}
        </p>
        <p>
          {fr
            ? 'Une hypothèse étayée part de 75, une piste indécidable de 50 et une piste contredite de 15. Une limite de portée coûte 0, une autre explication 5 et un obstacle concret 10. Une contradiction déjà comptée ne subit aucune déduction supplémentaire.'
            : 'Supported claims start at 75, undecided ones at 50 and contradicted ones at 15. Scope limits cost 0, competing explanations 5 and specific obstacles 10. Contradictions incur no second deduction.'}
        </p>
        <p>
          {fr
            ? 'Pour une piste indécidable, on distingue l’absence d’indice propre à la piste (−4), le simple contexte (0), un précédent comparable (+2), une étape observée (+5) et un indice ciblé mais ambigu (+7). Si le scénario exige en plus une étape non démontrée, on retire 3 points, ou 6 pour plusieurs étapes. Deux pistes de même force peuvent garder la même note.'
            : 'For undecided claims we distinguish no claim-specific clue (−4), context alone (0), a comparable precedent (+2), an observed step (+5) and a specific but ambiguous clue (+7). We subtract 3 points for one additional unproven step or 6 for several. Equally strong claims can remain tied.'}
        </p>
        <p>
          {fr
            ? 'Une condition exclue plafonne la note à 35. Une simple compatibilité ne rapporte rien. Un renfort étayé provenant d’une autre source sans chapitre cité en commun vaut au plus 3 points. Le prérequis le plus faible fixe ensuite le plafond.'
            : 'An excluded condition caps the rating at 35. Compatibility earns no points. Supported links from a different source with no shared cited chapter add at most 3 points. The weakest prerequisite then caps the result.'}
        </p>
      </details>
    {/if}
    <ScoreHistory history={data.entry.history} chapter={data.chapter} assessment={result} />
    {#if data.votes}
      <p>
        {fr ? 'Avis de la communauté' : 'Community votes'} · {data.votes.yes}
        {fr ? 'pour' : 'for'} · {data.votes.no}
        {fr ? 'contre' : 'against'}
      </p>
    {/if}
    <a href={$localLink('/theories/arena' + chapter + '&a=' + data.entry.id)}
      >{fr ? 'Comparer cette théorie' : 'Compare this theory'} →</a
    >
    <a
      class="explore"
      href={$localLink('/theories/arena' + chapter + '&a=' + data.entry.id + '#graph')}
      >{fr ? 'Explorer le graphe' : 'Explore graph'} →</a
    >
  </section>

  {#if written?.length}<WrittenPassages points={written} {source} {fr} />{/if}
  {#if row.redditReview}<RedditPassages {row} {fr} />{/if}
  {#if passages?.length}<VideoPassages points={passages} {fr} />{/if}
  {#if data.editorialReview}<EditorialReview review={data.editorialReview} {fr} />{/if}
  {#if data.atomicHypotheses.length}<AtomicHypotheses
      points={data.atomicHypotheses}
      ratings={result.credibility?.ratings}
      {fr}
      chapterHref={(path: string) => $localLink(path + suffix)}
    />{/if}
  <h2 id="evidence">{fr ? 'Comment vérifier cette théorie ?' : 'How can we test this theory?'}</h2>
  {#key data.entry}<EvidenceReview entry={data.entry} {suffix} />{/key}
  {#each groups as group (group.title)}
    {#if group.links?.length}
      <div class="references">
        <strong>{group.title}</strong>
        {#each group.links as ref (ref.path)}
          <a href={$localLink(ref.path + suffix)}>{ref.label}</a>
        {/each}
      </div>
    {/if}
  {/each}
  <Scenario {data} />
  {#key data.entry.id}<Investigation {data} />{/key}
  <h2 id="sources">{fr ? 'Sources et attribution' : 'Sources and attribution'}</h2>
  {#each row.sources as item (item.url)}
    <p>
      <bdi>{item.author}</bdi> · {item.platform} · {item.published}<br />
      {#if item.credit}<span>{item.credit[$locale]}</span><br />{/if}
      <a href={item.url} rel="noreferrer"
        ><bdi>{item.originalTitle ?? (fr ? 'Publication originale' : 'Original post')}</bdi> ↗</a
      >
    </p>
  {/each}
  <p>
    {fr
      ? 'La date et le crédit correspondent à la publication citée. Les liens externes peuvent contenir des spoilers.'
      : 'The credit and date refer to the cited publication. External links may contain spoilers.'}
  </p>
  {#if data.entry.id === 'bw-133'}
    <a
      href="https://www.reddit.com/r/HunterXHunter/comments/6jzwyo/theory_the_true_face_of_pariston_the_kurta_clan/"
      rel="noreferrer"
      >{fr ? 'Théorie Reddit citée par HiNoMe' : 'Reddit theory cited by HiNoMe'} ↗</a
    >
  {/if}
  {#if data.comparison}
    {#if data.comparison.timeline.length > 1}
      <h2>{fr ? 'Qui en parle et quand ?' : 'Who discussed it and when?'}</h2>
      <p>
        {fr
          ? 'Les dates concernent les publications recensées. Elles ne permettent pas d’identifier l’auteur initial.'
          : 'These dates cover indexed publications only. They do not establish who first proposed the idea.'}
      </p>
      {#each data.comparison.timeline as post (post.url)}
        <p>
          <small>{post.published} · <bdi>{post.author}</bdi></small><br />
          <a href={post.url} rel="noreferrer">{post.label[$locale]} ↗</a>
        </p>
      {/each}
    {/if}
    {#if data.comparison.alternatives.length}
      <h2>{fr ? 'Autres lectures du même mystère' : 'Other readings of this mystery'}</h2>
      {#each data.comparison.alternatives as other (other.id)}
        <p>
          <small>{other.source.published} · <bdi>{other.source.author}</bdi></small><br />
          <a href={$localLink(other.path + suffix)}>{other.title[$locale]} →</a>
        </p>
      {/each}
    {/if}
  {/if}

  <h2 id="history">{fr ? 'Historique et versions' : 'History and versions'}</h2>
  <details open>
    <summary>{fr ? 'Évolution par chapitre' : 'Chapter history'}</summary>
    {#each data.entry.history as point (point.chapter)}
      <p>
        <a href={$localLink(data.path + '?chapter=' + point.chapter)}
          >{$theoryChapter(point.chapter)} · V{point.version}</a
        >
        · {verdict[point.verdict][fr ? 0 : 1]}{#if point.score !== null}
          · {point.score}/100{/if}
      </p>
      {#each point.prerequisites as parent (parent.id)}
        <a
          href={$localLink(
            '/theories?chapter=' + point.chapter + '&view=detail&q=' + parent.id + '#' + parent.id,
          )}>{fr ? 'Condition nécessaire' : 'Required theory'} · {parent.title[$locale]}</a
        >
      {/each}
    {/each}
  </details>
  <h2 id="questions">{fr ? 'Questions fréquentes' : 'Frequently asked questions'}</h2>
  <CitableAnswers {answers} />
  {#each data.mysteries as mystery (mystery.path)}
    <p>
      <a href={$localLink(mystery.path + (data.historical ? chapter : ''))}
        >{mystery.question[$locale]} →</a
      >
    </p>
  {/each}
  {#key kit.shareUrl}<ShareKit
      {kit}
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
          ? data.localizedContent?.[verdict[result.verdict][1]]
          : verdict[result.verdict][fr ? 0 : 1]) +
        (result.score === null ? '' : ' · ' + result.score + '/100')}
    />{/key}
  <footer>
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
</article>

<style>
  .explore {
    display: block;
    margin-top: 0.7rem;
  }
  article {
    max-width: 48rem;
    margin: auto;
    padding: 2.5rem 1.25rem 6rem;
    color: var(--text-primary);
    line-height: 1.65;
    overflow-wrap: anywhere;
  }
  nav,
  footer {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
  }
  nav,
  details {
    padding-bottom: 1.2rem;
    border-bottom: 1px solid var(--line-subtle);
  }
  header,
  footer {
    margin-top: 2rem;
  }
  h1,
  h2 {
    font-family: var(--font-display);
    line-height: 1.14;
    text-wrap: balance;
  }
  h1 {
    font-size: clamp(2rem, 5vw, 3.8rem);
    margin: 0.55rem 0 1rem;
  }
  h2 {
    margin-top: 2rem;
    font-size: 1.65rem;
  }
  small,
  nav span {
    font: 600 0.8rem/1.5 monospace;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  a,
  small,
  summary {
    color: var(--accent-gold-bright);
  }
  a {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  p,
  nav span {
    color: var(--text-secondary);
  }
  .references {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
    margin: 0.9rem 0;
  }
  .assessment {
    border: 1px solid var(--line-subtle);
    border-radius: 0.7rem;
    padding: 1.35rem;
  }
  .assessment h2 {
    margin: 0.3rem 0;
  }
  [id] {
    scroll-margin-top: 6rem;
  }
  .lead {
    font-size: 1.13rem;
    color: var(--text-primary);
    max-width: 65ch;
  }
  .jump {
    justify-content: flex-start;
    gap: 0.55rem 1.2rem;
    margin: 1.3rem 0;
    font-size: 0.94rem;
  }
  .assessment {
    background: linear-gradient(115deg, #e7c9820c, transparent);
  }
  details {
    margin-top: 2rem;
  }
  summary {
    cursor: pointer;
  }
</style>
