<script lang="ts">
  import { russianPoints } from './scoreHistory'
  import ScoreHistory from './ScoreHistory.svelte'
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import Spotlight from './Spotlight.svelte'
  import Filters from './Filters.svelte'
  import Catalogue from './Catalogue.svelte'
  import FollowProject from '$lib/components/FollowProject.svelte'
  import EvidenceLinks from './EvidenceLinks.svelte'
  import { theoryChapter, theoryEdition, locale, link as localLink } from '$lib/i18n'
  import type { PageData } from './$types'
  import CatalogueSeo from './CatalogueSeo.svelte'
  type Full = Extract<PageData['entries'][number], { previous: unknown }>
  type Revision = Full['current']

  type History = Full['history']
  type Result = PageData['entries'][number]['assessment']
  const verdicts = {
    unknown: ['Indices insuffisants', 'Insufficient evidence'],
    open: ['En débat', 'Open'],
    confirmed: ['Confirmée', 'Confirmed'],
    refuted: ['Réfutée', 'Refuted'],
    conflict: ['Preuves contradictoires', 'Conflicting evidence'],
  }
  const effects = {
    support: ['Indice favorable', 'Supporting clue'],
    objection: ['Objection', 'Objection'],
    context: ['Contexte', 'Context'],
    confirm: ['Confirmation', 'Confirmation'],
    refute: ['Réfutation', 'Refutation'],
  }
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const titles = {
    de: 'Theorien zum Thronfolgekrieg',
    it: 'Teorie sulla guerra di successione',
    id: 'Teori Perang Suksesi',
    ar: 'نظريات صراع الخلافة',
    ja: '王位継承戦の考察',
    ru: 'Теории о войне за престол',
    'pt-br': 'Teorias sobre a Guerra de Sucessão',
    es: 'Teorías de la guerra de sucesión',
    fr: 'Théories de la guerre de succession',
    en: 'Succession War theories',
  }
  const title = $derived(titles[$theoryEdition ?? $locale])
  const date = $derived(
    new Intl.DateTimeFormat($theoryEdition === 'pt-br' ? 'pt-BR' : ($theoryEdition ?? $locale), {
      dateStyle: 'long',
      timeZone: 'UTC',
    }),
  )

  function documentLink(path: string) {
    return $localLink(path + (data.historical ? '?chapter=' + data.chapter : ''))
  }

  function context(actors: string[]) {
    const params = new SvelteURLSearchParams({ chapter: String(data.chapter) })
    for (const actor of actors) params.append('actor', actor)
    return '/theories/context?' + params
  }
</script>

<CatalogueSeo {data} {title} {documentLink} />

{#snippet rating(result: Pick<Result, 'score' | 'verdict'>)}
  <b
    >{#if result.score !== null}{result.score}/100 ·
    {/if}{verdicts[result.verdict][fr ? 0 : 1]}</b
  >
{/snippet}

{#snippet evolution(history: History)}
  <details class="evolution">
    <summary
      >{fr ? 'Historique du score' : 'Score history'} · {fr ? 'Dernier changement' : 'Last change'} ·
      {$theoryChapter(history[0].chapter)}
      {#if history[0].delta}
        ({history[0].delta > 0 ? '+' : ''}{history[0].delta})
      {/if}
    </summary>
    <p>
      {fr
        ? 'Seuls les changements apparaissent. Les scores passés sont reconstitués avec le barème actuel.'
        : 'Only changes are shown. Past scores are reconstructed with the current scoring rules.'}
    </p>
    {#each history as point (point.chapter)}
      <div class="change">
        <span>{$theoryChapter(point.chapter)} · V{point.version}</span>
        {@render rating(point)}
        {#if point.delta !== null && point.delta !== 0}
          <strong
            >{point.delta > 0 ? '+' : ''}{point.delta}
            {$theoryEdition === 'de'
              ? Math.abs(point.delta) === 1
                ? 'Punkt'
                : 'Punkte'
              : $theoryEdition === 'it'
                ? Math.abs(point.delta) === 1
                  ? 'punto'
                  : 'punti'
                : $theoryEdition === 'id'
                  ? 'poin'
                  : $theoryEdition === 'ar'
                    ? 'نقطة'
                    : $theoryEdition === 'ja'
                      ? '点'
                      : $theoryEdition === 'ru'
                        ? russianPoints(point.delta)
                        : $theoryEdition === 'pt-br'
                          ? Math.abs(point.delta) === 1
                            ? 'ponto'
                            : 'pontos'
                          : $theoryEdition
                            ? Math.abs(point.delta) === 1
                              ? 'punto'
                              : 'puntos'
                            : 'points'}</strong
          >
        {/if}
        {#if point.prerequisites.length}
          <p>{fr ? 'Score direct' : 'Direct score'} · {point.direct ?? '—'}</p>
          {#each point.prerequisites as parent (parent.id)}
            <a
              href={$localLink(
                '/theories?chapter=' +
                  point.chapter +
                  '&view=detail&q=' +
                  parent.id +
                  '#' +
                  parent.id,
              )}
            >
              {fr ? 'Condition nécessaire' : 'Required theory'} · {parent.title[$locale]}
            </a>
            {@render rating(parent)}
          {/each}
        {/if}
        {#each point.added as item (item)}
          <p>
            <a href={$localLink(item.href)}>{$theoryChapter(item.chapter)} ↗</a>{effects[
              item.effect
            ][fr ? 0 : 1]} ·
            {item.reason[$locale]}
            <EvidenceLinks links={item.links} />
          </p>
        {/each}
        {#each point.removed as item (item)}
          <p>
            <a href={$localLink(item.href)}>{$theoryChapter(item.chapter)} ↗</a>{fr
              ? 'Indice retiré'
              : 'Removed evidence'} · {item.reason[$locale]}
            <EvidenceLinks links={item.links} />
          </p>
        {/each}
      </div>
    {/each}
  </details>
{/snippet}

{#snippet revision(row: Revision, version: number, entry?: Full)}
  {@const result = entry?.assessment}
  <header>
    <span>V{version} · {fr ? 'Dès le chapitre' : 'From chapter'} {row.chapter}</span>
    {#if row.topic}<span> · {row.topic[$locale]}</span>{/if}
    <h2>
      {#if entry}<a href={documentLink(entry.path)}>{row.title[$locale]}</a>{:else}{row.title[
          $locale
        ]}{/if}
    </h2>
    {#each row.sources as source (source)}
      <a href={source.url} rel="noreferrer">{source.author} · {source.platform} ↗</a>
      <time datetime={source.published}>{date.format(new Date(source.published))}</time>
      {#if source.credit}<small>{source.credit[$locale]}</small>{/if}
      {#if source.originalTitle}
        <details>
          <summary>{fr ? 'Titre original' : 'Original title'}</summary>
          <bdi>{source.originalTitle}</bdi>
        </details>
      {/if}
    {/each}
  </header>
  <p>{row.summary[$locale]}</p>
  {#if result}
    <div class="assessment">
      <span>{fr ? 'Plausibilité' : 'Plausibility'} · {$theoryChapter(data.chapter)}</span>
      {@render rating(result)}
      <small
        >{fr ? 'Hypothèses évaluées' : 'Claims assessed'} · {result.covered}/{result.total}</small
      >
    </div>
    {#if entry}<ScoreHistory
        history={entry.history}
        chapter={data.chapter}
        assessment={result}
      />{@render evolution(entry.history)}{/if}
  {/if}
  <h3>{fr ? 'Hypothèses à vérifier' : 'Claims to test'}</h3>
  <ol>
    {#each row.hypotheses as hypothesis, i (hypothesis.id)}
      <li>
        {#if hypothesis.claim[$locale] !== row.title[$locale]}<strong
            >{hypothesis.claim[$locale]}</strong
          >{/if}
        <p>{hypothesis.test[$locale]}</p>
        {#if result}
          {@const assessment = result.claims[i]}
          {#if row.hypotheses.length > 1}{@render rating(assessment)}{/if}
          {#each assessment.evidence as item (item)}
            <div class="evidence">
              <a href={$localLink(item.href)}>{$theoryChapter(item.chapter)} ↗</a>
              <strong>{effects[item.effect][fr ? 0 : 1]}</strong>
              <p>{item.reason[$locale]} <EvidenceLinks links={item.links} /></p>
            </div>
          {/each}
        {/if}
        <a href={$localLink(context(hypothesis.actors))} data-sveltekit-reload>
          {fr ? 'Consulter les données' : 'View evidence'} · {$theoryChapter(data.chapter)} (JSON)
        </a>
      </li>
    {/each}
  </ol>
{/snippet}

<section>
  <span>Black Whale 01</span>
  <h1>{title}</h1>
  <p class="lead">
    {fr
      ? 'Recherchez une théorie Hunter × Hunter par auteur ou personnage. Suivez son évolution chapitre par chapitre et comparez les indices du manga avec les objections des fans.'
      : 'Search the Hunter × Hunter theory database by creator or character. Track each theory chapter by chapter and compare manga evidence with fan objections.'}
  </p>
  {#if !$theoryEdition}<a href={'/es/theories?chapter=' + data.chapter} hreflang="es">Español</a> ·
    <a href={'/pt-br/theories?chapter=' + data.chapter} hreflang="pt-BR">Português (Brasil)</a> ·
    <a href={'/ru/theories?chapter=' + data.chapter} hreflang="ru">Русский</a> ·
    <a href={'/ja/theories?chapter=' + data.chapter} hreflang="ja">日本語</a> ·
    <a data-sveltekit-reload href={'/ar/theories?chapter=' + data.chapter} hreflang="ar">العربية</a>
    ·
    <a data-sveltekit-reload href={'/id/theories?chapter=' + data.chapter} hreflang="id"
      >Bahasa Indonesia</a
    >
    ·
    <a data-sveltekit-reload href={'/it/theories?chapter=' + data.chapter} hreflang="it">Italiano</a
    >
    ·
    <a data-sveltekit-reload href={'/de/theories?chapter=' + data.chapter} hreflang="de">Deutsch</a
    >{/if}
  <a class="skip" href="#results">{fr ? 'Aller aux résultats' : 'Skip to results'}</a>
  <nav aria-label={title}>
    <a href={documentLink('/theories')} aria-current="page">{fr ? 'Découvrir' : 'Discover'}</a>
    <a href={documentLink('/mysteries')}>{fr ? 'Mystères' : 'Mysteries'}</a>
    <a href={documentLink('/theories/community') + '#favorites'}
      >{fr ? 'Favoris et abonnements' : 'Favorites and subscriptions'}</a
    >
    <a href={documentLink('/theories/community')}
      >{fr ? 'Créateurs et classement' : 'Creators and rankings'}</a
    >
    <a href={documentLink('/theories/arena')}>{fr ? 'Comparer' : 'Compare'}</a>
    <a href={$localLink('/theories/arena?chapter=' + data.chapter + '#graph')}
      >{fr ? 'Graphe' : 'Graph'}</a
    >
    <a href={documentLink('/theories/backtest')}>{fr ? 'Prédictions' : 'Predictions'}</a>
  </nav>
  {#if data.max >= 359}
    <Filters {data} />
  {/if}
  <details class="method">
    <summary>{fr ? 'Données et méthodologie' : 'Data and methodology'}</summary>
    <a href={documentLink('/theories/feed.xml')} data-sveltekit-reload>RSS</a>
    <a href={documentLink('/theories/graph.jsonld')} data-sveltekit-reload
      >{fr ? 'Graphe de connaissances' : 'Knowledge graph'} (JSON-LD)</a
    >
    <a href={documentLink('/theories/catalog.json')} data-sveltekit-reload>API JSON</a>
    <p>
      {fr
        ? 'Les fiches résument des propositions de fans. La rédaction propose les critères de vérification. Les sources externes peuvent contenir des spoilers.'
        : 'These entries summarize fan proposals. The editorial team adds the tests. External sources may contain spoilers.'}
    </p>
    <details>
      <summary
        >{fr
          ? 'Comment lire le score de plausibilité ?'
          : 'How does the plausibility score work?'}</summary
      >
      <p>
        {fr
          ? 'Ce score éditorial ne mesure pas une probabilité. Le bilan des scènes reste vide sans indice orienté. Sinon, il part de 50. Chaque scène favorable ajoute 10 points, chaque objection en retire 10. Les lectures opposées d’une même scène s’annulent. Les éléments de contexte ne comptent pas.'
          : 'This editorial score is not a probability. The scene assessment stays blank without directional evidence. Otherwise it starts at 50. Each supporting scene adds 10 points and each objection subtracts 10. Opposing readings of one scene cancel. Context adds no points.'}
      </p>
      <p>
        {fr
          ? 'Le bilan compte chaque scène une seule fois et reste entre 10 et 90 tant que la théorie est ouverte. Une hypothèse nécessaire réfutée suffit pour obtenir 0. Il faut toutes les confirmer pour obtenir 100. Des preuves directes incompatibles suspendent le score de l’hypothèse concernée.'
          : 'Each scene counts once in this assessment. Open theories stay between 10 and 90. One refuted requirement gives 0. All claims must be confirmed for 100. Conflicting direct evidence suspends the affected claim’s score.'}
      </p>
      <p>
        {fr
          ? 'Les hypothèses centrales tiennent compte du manga, des objections, du World Model et de leurs liens. Pour les théories ouvertes, leur note et le bilan des scènes ont le même poids. Si une seule note existe, elle suffit. Le détail figure sur chaque fiche.'
          : 'Central claims reflect manga evidence, objections, the World Model and related claims. For open theories their rating and the scene assessment have equal weight. If only one exists it stands alone. Each page explains the calculation.'}
      </p>
    </details>
    <details>
      <summary
        >{fr
          ? 'Comment les théories liées évoluent-elles ?'
          : 'How do linked theories change?'}</summary
      >
      <p>
        {fr
          ? 'Une théorie ne peut dépasser le score de sa condition nécessaire la plus faible. Une condition réfutée entraîne la réfutation des théories qui en dépendent. Si une condition est indéterminée, le score reste en attente, sauf réfutation.'
          : 'A theory cannot score higher than its weakest requirement. A refuted requirement rules out dependent theories. An unresolved requirement suspends scoring unless the theory is already refuted.'}
      </p>
    </details>
  </details>
  <Spotlight {data} />
  <Catalogue {data} {rating}>
    {#snippet details(entry)}
      {@render revision(entry.current, entry.previous.length + 1, entry)}
      <a href={$localLink('/earth?lab=1&theory=' + encodeURIComponent(entry.path) + '#evidence')}
        >{fr ? 'Examiner les contraintes géographiques' : 'Inspect geographic constraints'} · Hunter Earth
        ↗</a
      >
      {#if entry.previous.length}
        <details>
          <summary
            >{fr ? 'Versions précédentes' : 'Earlier versions'} ({entry.previous.length})</summary
          >
          {#each entry.previous as prior, i (prior)}
            {@render revision(prior, entry.previous.length - i)}
          {/each}
        </details>
      {/if}
    {/snippet}
  </Catalogue>
  <FollowProject placement="theories" />
</section>

<style>
  .skip:not(:focus) {
    position: absolute;
    clip-path: inset(50%);
    width: 1px;
    height: 1px;
    overflow: hidden;
  }
  .lead {
    margin: 0 0 1.4rem;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1.3rem;
    border-bottom: 1px solid var(--line-subtle);
  }
  nav a {
    margin: 0;
    padding: 0.6rem 0;
    text-decoration: none;
    color: var(--text-secondary);
  }
  nav a:hover,
  nav a[aria-current] {
    color: var(--accent-gold-bright);
    box-shadow: inset 0 -2px;
  }
  .method {
    font-size: 0.9rem;
    margin: 1rem 0;
  }
  .method > summary {
    color: var(--text-secondary);
    margin-bottom: 0.75rem;
  }

  .evolution {
    margin: 1rem 0;
    font-size: 0.95rem;
  }
  .change {
    border-left: 2px solid var(--line-subtle);
    padding: 0.5rem 1rem;
    margin-top: 0.9rem;
  }
  .change b {
    display: block;
  }
  .change p {
    margin: 0.4rem 0;
  }
  .assessment {
    display: grid;
    gap: 0.3rem;
    padding: 1rem 1.25rem;
    margin: 1.2rem 0;
    border: 1px solid var(--line-subtle);
    border-radius: 0.6rem;
  }
  .assessment b {
    font-size: 1.4rem;
    font-variant-numeric: tabular-nums;
  }
  .evidence {
    border-left: 2px solid var(--line-subtle);
    padding-left: 1rem;
    margin: 0.8rem 0;
    font-size: 0.95rem;
  }
  li b {
    display: block;
    margin: 0.7rem 0;
    color: var(--accent-gold-bright);
  }

  section {
    max-width: 74rem;
    margin: auto;
    padding: 3rem 1.25rem 6rem;
    color: var(--text-primary);
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  span,
  h3 {
    font: 600 0.78rem/1.5 monospace;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--accent-gold-bright);
  }
  h1,
  h2 {
    font-family: var(--font-display);
    line-height: 1.15;
    margin: 0.55rem 0 1rem;
  }
  h1 {
    font-size: clamp(2.4rem, 6vw, 3.6rem);
  }
  h2 {
    font-size: clamp(1.5rem, 4vw, 2.1rem);
  }
  h2 a {
    font: inherit;
    color: inherit;
    text-decoration: none;
  }
  h2 a:hover {
    text-decoration: underline;
  }
  h3 {
    margin-top: 1.7rem;
  }
  p,
  time {
    color: var(--text-secondary);
  }
  time,
  a {
    font-size: 0.9rem;
    display: inline-block;
    margin-right: 1rem;
  }
  a {
    color: var(--accent-gold-bright);
    text-decoration: underline;
    text-underline-offset: 0.22em;
  }
  summary {
    cursor: pointer;
  }
  ol {
    padding-left: 1.5rem;
  }
  li {
    margin: 1rem 0;
    padding-left: 0.4rem;
  }
  li p {
    margin: 0.25rem 0;
  }
  details header {
    margin-top: 1.6rem;
  }
  @media (max-width: 700px) {
    section {
      padding-top: 1.35rem;
    }
    nav {
      flex-wrap: nowrap;
      overflow-x: auto;
      white-space: nowrap;
      scrollbar-width: thin;
    }
    h1 {
      font-size: clamp(1.75rem, 8vw, 2.4rem);
    }
    .lead {
      margin-bottom: 0.55rem;
    }
  }
</style>
