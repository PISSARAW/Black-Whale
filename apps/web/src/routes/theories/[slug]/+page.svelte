<script lang="ts">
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
  import { locale, link } from '$lib/i18n'
  import { theoryMetadata } from '$lib/seo/theory'
  import EvidenceLinks from '../EvidenceLinks.svelte'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const row = $derived(data.entry.current)
  const source = $derived(row.sources[0])
  const result = $derived(data.entry.assessment)
  const meta = $derived(theoryMetadata(data, $locale))
  const chapter = $derived('?chapter=' + data.chapter)
  const suffix = $derived(data.historical ? chapter : '')
  const groups = $derived([
    { title: fr ? 'Personnages' : 'Characters', links: data.references?.characters },
    { title: fr ? 'Capacités de Nen' : 'Nen abilities', links: data.references?.abilities },
    { title: fr ? 'Événements cités' : 'Cited events', links: data.references?.events },
    { title: fr ? 'Chapitres cités' : 'Cited chapters', links: data.references?.chapters },
  ])
  const authorPath = $derived(data.profile + (data.historical ? chapter : ''))
  const date = $derived(new Intl.DateTimeFormat($locale, { dateStyle: 'long', timeZone: 'UTC' }))
  const verdict = {
    unknown: ['Indices insuffisants', 'Insufficient evidence'],
    open: ['En débat', 'Open'],
    confirmed: ['Confirmée', 'Confirmed'],
    refuted: ['Réfutée', 'Refuted'],
    conflict: ['Preuves contradictoires', 'Conflicting evidence'],
  }
  const effects = {
    context: ['Contexte', 'Context'],
    support: ['Indice favorable', 'Supporting clue'],
    objection: ['Objection', 'Objection'],
    confirm: ['Confirmation', 'Confirmation'],
    refute: ['Réfutation', 'Refutation'],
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
    ),
  )
  const answers = $derived(theoryAnswers(row, $locale, kit.url))
</script>

<svelte:head>
  <link
    rel="describedby"
    type="application/ld+json"
    href={$link('/theories/graph.jsonld' + suffix)}
  />
  <link rel="alternate" type="text/markdown" href={$link(data.path + '/source.md' + suffix)} />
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
    <a href={$link('/theories' + (data.historical ? chapter : ''))}
      >← {fr ? 'Théories de fans' : 'Fan theories'}</a
    >
    <span>{data.entry.id.toUpperCase()}</span>
  </nav>
  <header>
    <small>Hunter × Hunter · {row.topic?.[$locale] ?? 'Black Whale 01'}</small>
    <h1>{row.title[$locale]}</h1>
    <TheoryLanguages path={data.path} {suffix} />
    <a href={$link(authorPath)}><bdi>{source.author}</bdi></a> · {source.platform} ·
    <time datetime={source.published}>{date.format(new Date(source.published))}</time>
    <CitableAnswers {answers} />
    {#each data.mysteries as mystery (mystery.path)}
      <p>
        <a href={$link(mystery.path + (data.historical ? chapter : ''))}
          >{mystery.question[$locale]} →</a
        >
      </p>
    {/each}
  </header>

  {#each groups as group (group.title)}
    {#if group.links?.length}
      <div class="references">
        <strong>{group.title}</strong>
        {#each group.links as ref (ref.path)}
          <a href={$link(ref.path + suffix)}>{ref.label}</a>
        {/each}
      </div>
    {/if}
  {/each}
  <section class="assessment">
    <small>{fr ? 'Plausibilité au chapitre' : 'Plausibility at chapter'} {data.chapter}</small>
    <h2>
      {verdict[result.verdict][fr ? 0 : 1]}{#if result.score !== null}
        · {result.score}/100{/if}
    </h2>
    <p>
      {fr
        ? 'Évaluation éditoriale des indices disponibles à ce chapitre. Ce score ne mesure pas une probabilité.'
        : 'An editorial assessment of the evidence available at this chapter. The score is not a probability.'}
    </p>
    <ScoreHistory history={data.entry.history} chapter={data.chapter} assessment={result} />
    {#if data.votes}
      <p>
        {fr ? 'Avis de la communauté' : 'Community votes'} · {data.votes.yes}
        {fr ? 'pour' : 'for'} · {data.votes.no}
        {fr ? 'contre' : 'against'}
      </p>
    {/if}
    <a href={$link('/theories/arena' + chapter + '&a=' + data.entry.id)}
      >{fr ? 'Comparer cette théorie' : 'Compare this theory'} →</a
    >
  </section>

  {#key kit.shareUrl}<ShareKit
      {kit}
      result={(fr ? 'Avis éditorial' : 'Editorial assessment') +
        ' · ' +
        verdict[result.verdict][fr ? 0 : 1] +
        (result.score === null ? '' : ' · ' + result.score + '/100')}
    />{/key}
  <h2>{fr ? 'Comment vérifier cette théorie ?' : 'How can we test this theory?'}</h2>
  {#each row.hypotheses as claim, i (claim.id)}
    {@const assessment = result.claims[i]}
    {#if claim.claim[$locale] !== row.title[$locale]}<h3>{claim.claim[$locale]}</h3>{/if}
    <p>{claim.test[$locale]}</p>
    {#each assessment.evidence as item (item)}
      <div class="evidence">
        <small>{effects[item.effect][fr ? 0 : 1]}</small> ·
        <a href={$link(item.href + suffix)}>Ch. {item.chapter} ↗</a>
        <p>{item.reason[$locale]}</p>
        <EvidenceLinks links={item.links} {suffix} />
      </div>
    {:else}
      <p>
        {fr
          ? 'Aucune scène reliée à cette hypothèse à ce stade de la lecture.'
          : 'No scene linked to this claim at this point in the story.'}
      </p>
    {/each}
  {/each}

  <h2>{fr ? 'Sources et attribution' : 'Sources and attribution'}</h2>
  {#each row.sources as item (item.url)}
    <p>
      <bdi>{item.author}</bdi> · {item.platform} · {item.published}<br />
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
          <a href={$link(other.path + suffix)}>{other.title[$locale]} →</a>
        </p>
      {/each}
    {/if}
  {/if}

  <details>
    <summary>{fr ? 'Évolution par chapitre' : 'Chapter history'}</summary>
    {#each data.entry.history as point (point.chapter)}
      <p>
        <a href={$link(data.path + '?chapter=' + point.chapter)}
          >Ch. {point.chapter} · V{point.version}</a
        >
        · {verdict[point.verdict][fr ? 0 : 1]}{#if point.score !== null}
          · {point.score}/100{/if}
      </p>
      {#each point.prerequisites as parent (parent.id)}
        <a
          href={$link(
            '/theories?chapter=' + point.chapter + '&view=detail&q=' + parent.id + '#' + parent.id,
          )}>{fr ? 'Condition nécessaire' : 'Required theory'} · {parent.title[$locale]}</a
        >
      {/each}
    {/each}
  </details>
  <footer>
    <a href={$link(authorPath + '#' + data.entry.id)}
      >{fr ? 'Voter ou suivre la publication' : 'Vote or follow this post'} →</a
    >
    <a href={$link('/theories' + chapter + '&view=detail&q=' + data.entry.id + '#' + data.entry.id)}
      >{fr ? 'Dossier dans le registre' : 'View in the registry'} →</a
    >
  </footer>
  <TheoryDiscussion posts={data.discussion} />
  <FollowProject placement="theories" />
  <Recommendations target={data.path} chapter={data.historical ? data.chapter : undefined} />
</article>

<style>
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
  .evidence {
    border-left: 2px solid var(--line-subtle);
    padding-left: 1rem;
    margin: 1.25rem 0;
  }
  details {
    margin-top: 2rem;
  }
  summary {
    cursor: pointer;
  }
</style>
