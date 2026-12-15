<script lang="ts">
  import FollowProject from '$lib/components/FollowProject.svelte'
  import EvidenceLinks from './EvidenceLinks.svelte'
  import { locale, link } from '$lib/i18n'
  import type { PageData } from './$types'
  type Revision = PageData['entries'][number]['current']

  type History = PageData['entries'][number]['history']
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
  const title = $derived(fr ? 'Théories de fans' : 'Fan theories')
  const date = $derived(new Intl.DateTimeFormat($locale, { dateStyle: 'long', timeZone: 'UTC' }))

  function documentLink(path: string) {
    return $link(path + (data.historical ? '?chapter=' + data.chapter : ''))
  }

  function context(actors: string[]) {
    const params = new URLSearchParams({ chapter: String(data.chapter) })
    for (const actor of actors) params.append('actor', actor)
    return '/theories/context?' + params
  }
</script>

<svelte:head
  ><title>{title} · Explore Black Whale</title><link
    rel="alternate"
    type="application/rss+xml"
    {title}
    href={documentLink('/theories/feed.xml')}
  /></svelte:head
>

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
      Ch. {history[0].chapter}
      {#if history[0].delta}
        ({history[0].delta > 0 ? '+' : ''}{history[0].delta})
      {/if}
    </summary>
    <p>
      {fr
        ? 'Seuls les changements apparaissent. Les scores passés sont reconstitués avec le barème actuel.'
        : 'Only changes are shown. Past scores are reconstructed with the current scoring rules.'}
    </p>
    {#each history as point}
      <div class="change">
        <span>Ch. {point.chapter} · V{point.version}</span>
        {@render rating(point)}
        {#if point.delta !== null && point.delta !== 0}
          <strong>{point.delta > 0 ? '+' : ''}{point.delta} points</strong>
        {/if}
        {#if point.prerequisites.length}
          <p>{fr ? 'Score direct' : 'Direct score'} · {point.direct ?? '—'}</p>
          {#each point.prerequisites as parent}
            <a href={$link('/theories?chapter=' + point.chapter + '#' + parent.id)}>
              {fr ? 'Condition nécessaire' : 'Required theory'} · {parent.title[$locale]}
            </a>
            {@render rating(parent)}
          {/each}
        {/if}
        {#each point.added as item}
          <p>
            <a href={$link(item.href)}>Ch. {item.chapter} ↗</a>{effects[item.effect][fr ? 0 : 1]} ·
            {item.reason[$locale]}
            <EvidenceLinks links={item.links} />
          </p>
        {/each}
        {#each point.removed as item}
          <p>
            <a href={$link(item.href)}>Ch. {item.chapter} ↗</a>{fr
              ? 'Indice retiré'
              : 'Removed evidence'} · {item.reason[$locale]}
            <EvidenceLinks links={item.links} />
          </p>
        {/each}
      </div>
    {/each}
  </details>
{/snippet}

{#snippet revision(row: Revision, version: number, entry?: PageData['entries'][number])}
  {@const result = entry?.assessment}
  <header>
    <span>V{version} · {fr ? 'Dès le chapitre' : 'From chapter'} {row.chapter}</span>
    {#if row.topic}<span> · {row.topic[$locale]}</span>{/if}
    <h2>
      {#if entry}<a href={documentLink(entry.path)}>{row.title[$locale]}</a>{:else}{row.title[
          $locale
        ]}{/if}
    </h2>
    {#each row.sources as source}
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
      <span>{fr ? 'Plausibilité' : 'Plausibility'} · Ch. {data.chapter}</span>
      {@render rating(result)}
      <small
        >{fr ? 'Hypothèses évaluées' : 'Claims assessed'} · {result.covered}/{result.total}</small
      >
    </div>
    {#if entry}{@render evolution(entry.history)}{/if}
  {/if}
  <h3>{fr ? 'Hypothèses à vérifier' : 'Claims to test'}</h3>
  <ol>
    {#each row.hypotheses as hypothesis, i}
      <li>
        {#if hypothesis.claim[$locale] !== row.title[$locale]}<strong
            >{hypothesis.claim[$locale]}</strong
          >{/if}
        <p>{hypothesis.test[$locale]}</p>
        {#if result}
          {@const assessment = result.claims[i]}
          {#if row.hypotheses.length > 1}{@render rating(assessment)}{/if}
          {#each assessment.evidence as item}
            <div class="evidence">
              <a href={$link(item.href)}>Ch. {item.chapter} ↗</a>
              <strong>{effects[item.effect][fr ? 0 : 1]}</strong>
              <p>{item.reason[$locale]} <EvidenceLinks links={item.links} /></p>
            </div>
          {/each}
        {/if}
        <a href={$link(context(hypothesis.actors))} data-sveltekit-reload>
          {fr ? 'Consulter les données' : 'View evidence'} · Ch. {data.chapter} (JSON)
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
      ? 'Explorez les hypothèses des fans et confrontez-les aux indices du manga.'
      : 'Explore fan theories and test them against clues from the manga.'}
  </p>
  <nav aria-label={title}>
    <a href={documentLink('/theories')} aria-current="page">{fr ? 'Découvrir' : 'Discover'}</a>
    <a href={documentLink('/mysteries')}>{fr ? 'Mystères' : 'Mysteries'}</a>
    <a href={documentLink('/theories/community')}
      >{fr ? 'Créateurs et classement' : 'Creators and rankings'}</a
    >
    <a href={documentLink('/theories/arena')}>{fr ? 'Comparer' : 'Compare'}</a>
    <a href={documentLink('/theories/backtest')}>{fr ? 'Prédictions' : 'Predictions'}</a>
  </nav>
  {#if data.max >= 359}
    <form method="get" action={$link('/theories')}>
      <label
        >{fr ? 'Théorie, auteur ou personnage' : 'Theory, author or character'}
        <input
          type="search"
          name="q"
          maxlength="100"
          value={data.query}
          placeholder={fr ? 'Rechercher…' : 'Search…'}
        />
      </label>
      <label
        >{fr ? 'Chapitre' : 'Chapter'}
        <input
          type="number"
          name="chapter"
          min="359"
          max={data.max}
          value={data.chapter}
          required
        />
      </label>
      <button>{fr ? 'Filtrer' : 'Filter'}</button>
    </form>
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
          ? 'Ce score éditorial ne mesure pas une probabilité. Sans indice orienté, le score reste vide. Sinon, le calcul part de 50. Chaque scène favorable ajoute 10 points, chaque objection en retire 10. Les lectures opposées d’une même scène s’annulent. Les éléments de contexte ne comptent pas.'
          : 'This editorial score is not a probability. Without directional evidence, the score stays blank. Otherwise it starts at 50. Each supporting scene adds 10 points and each objection subtracts 10. Opposing readings of one scene cancel. Context adds no points.'}
      </p>
      <p>
        {fr
          ? 'Le total compte chaque scène une seule fois et reste entre 10 et 90 tant que la théorie est ouverte. Une hypothèse nécessaire réfutée suffit pour obtenir 0. Il faut toutes les confirmer pour obtenir 100. Des preuves directes incompatibles suspendent le score de l’hypothèse concernée.'
          : 'Each scene counts once overall. Open theories stay between 10 and 90. One refuted requirement gives 0. All claims must be confirmed for 100. Conflicting direct evidence suspends the affected claim’s score.'}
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
  <p>{fr ? 'Résultats' : 'Results'} · {data.entries.length}</p>
  {#each data.entries as entry (entry.id)}
    <article id={entry.id}>
      <a href={documentLink(entry.path)}>{entry.id.toUpperCase()}</a>
      {#if entry.discussionCount}
        <a href={documentLink(entry.path) + '#discussion-x'}
          >{fr ? 'Discussion sur X' : 'Discussion on X'} ({entry.discussionCount}) →</a
        >
      {/if}
      <a href={$link('/theories/arena?chapter=' + data.chapter + '&a=' + entry.id)}
        >{fr ? 'Comparer cette théorie' : 'Compare this theory'} →</a
      >
      <a
        href={$link(
          '/theories/creators/' + entry.creator + '?chapter=' + data.chapter + '#' + entry.id,
        )}>{fr ? 'Profil, vote et suivi' : 'Profile, vote and follow'} →</a
      >
      {@render revision(entry.current, entry.previous.length + 1, entry)}
      {#if entry.previous.length}
        <details>
          <summary
            >{fr ? 'Versions précédentes' : 'Earlier versions'} ({entry.previous.length})</summary
          >
          {#each entry.previous as prior, i}
            {@render revision(prior, entry.previous.length - i)}
          {/each}
        </details>
      {/if}
    </article>
  {:else}
    <p role="status">
      {fr
        ? 'Aucune fiche pour cette recherche à ce chapitre.'
        : 'No entries match this search at this chapter.'}
    </p>
  {/each}
  <FollowProject placement="theories" />
</section>

<style>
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
    max-width: 52rem;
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
  time,
  label {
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
  form {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem;
    align-items: end;
    margin: 2rem 0;
  }
  label {
    display: grid;
    gap: 0.35rem;
    font-size: 0.86rem;
    min-width: 0;
  }
  label:first-child {
    flex: 1 1 17rem;
  }
  input,
  button {
    box-sizing: border-box;
    height: 2.9rem;
    border-radius: 0.4rem;
    font: inherit;
    padding: 0 0.9rem;
  }
  input {
    min-width: 0;
    width: 100%;
    background: var(--surface-void);
    color: var(--text-primary);
    border: 1px solid var(--text-muted);
  }
  button {
    background: var(--accent-gold-bright);
    color: #171512;
    font-weight: 700;
    border: 0;
  }
  summary,
  button {
    cursor: pointer;
  }
  article {
    padding: 2rem 0;
    border-top: 1px solid var(--line-subtle);
    scroll-margin-top: 6rem;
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
</style>
