<script lang="ts">
  import { locale } from '$lib/i18n'
  import { stateNames } from '$lib/worldStates'
  import type { worldCoverage } from '$lib/server/worldCoverage'

  type Report = NonNullable<Awaited<ReturnType<typeof worldCoverage>>>
  let { report }: { report: Report } = $props()
  const fr = $derived($locale === 'fr')
  const test = $derived(report.benchmark)
  const readings = $derived([
    { label: fr ? 'À la scène' : 'At the scene', score: test.prospective },
    { label: fr ? 'Avec recul' : 'In retrospect', score: test.retrospective },
  ])
  function ratio(part: number, total: number) {
    if (!total) return '—'
    return new Intl.NumberFormat($locale, { style: 'percent', maximumFractionDigits: 1 }).format(
      part / total,
    )
  }
</script>

<section aria-labelledby="wm-title">
  <h2 id="wm-title">{fr ? 'Couverture du World Model' : 'World Model coverage'}</h2>
  <p>
    {fr
      ? 'Personnages avec au moins un état documenté parmi les personnages visibles'
      : 'Visible characters with at least one documented state'} ·
    <strong>{report.covered} / {report.people}</strong>
  </p>
  <details>
    <summary>{fr ? 'Personnages par type d’état' : 'Characters by state type'}</summary>
    <dl>
      {#each report.byKind as item (item.kind)}
        <div>
          <dt>{stateNames[item.kind][fr ? 0 : 1]}</dt>
          <dd>{item.people}</dd>
        </div>
      {/each}
    </dl>
  </details>
  <h3>
    {fr
      ? 'Peut-on retrouver un lieu en masquant sa source ?'
      : 'Can the model recover a hidden location?'}
  </h3>
  <p>
    {fr
      ? `Sur ${report.scenes} scènes, ${report.sightings} positions sont documentées pour ${report.observed} personnages. Le test masque à tour de rôle chacune des ${test.samples} positions vérifiables dans les deux lectures.`
      : `Across ${report.scenes} scenes, ${report.sightings} positions are documented for ${report.observed} characters. The test hides each of the ${test.samples} positions verifiable in both readings, one at a time.`}
  </p>
  {#if test.samples}
    <div class="readings">
      {#each readings as reading (reading.label)}
        {@const score = reading.score}
        {@const guesses = score.correct + score.wrong}
        <article>
          <h4>{reading.label}</h4>
          <div class="figure">{guesses} / {test.samples}</div>
          <p>
            {fr ? 'positions proposées' : 'locations proposed'} · {ratio(guesses, test.samples)}
          </p>
          <dl>
            <div>
              <dt>{fr ? 'Lieux exacts' : 'Exact matches'}</dt>
              <dd>{score.correct}</dd>
            </div>
            <div>
              <dt>{fr ? 'Erreurs' : 'Errors'}</dt>
              <dd>{score.wrong}</dd>
            </div>
            <div>
              <dt>{fr ? 'Sans réponse' : 'No estimate'}</dt>
              <dd>{score.unknown}</dd>
            </div>
            <div>
              <dt>{fr ? 'Précision des réponses' : 'Accuracy when answered'}</dt>
              <dd>{ratio(score.correct, guesses)}</dd>
            </div>
            <div>
              <dt>
                {fr ? 'Dont positions probables exactes' : 'Correct among probable positions'}
              </dt>
              <dd>{score.probable ? score.probableCorrect + ' / ' + score.probable : '—'}</dd>
            </div>
          </dl>
        </article>
      {/each}
    </div>
    <p>
      {fr
        ? 'La première lecture utilise les indices disponibles jusqu’à la scène. La seconde inclut les scènes suivantes dans votre limite de lecture. Une dernière position connue compte comme une absence de réponse.'
        : 'The first reading uses evidence up to the scene. The second includes later scenes within your reading limit. A last known location counts as no estimate.'}
    </p>
    <p>
      {fr
        ? 'La précision porte uniquement sur les réponses proposées. Plusieurs personnages peuvent partager une scène. Ces résultats ne donnent pas la probabilité d’une nouvelle déduction.'
        : 'Accuracy only covers proposed locations. Several characters can share a scene. These results do not give the probability of a new inference.'}
    </p>
  {/if}
  <p>{fr ? 'Conflits de position écartés' : 'Position conflicts excluded'} · {report.conflicts}</p>
</section>

<style>
  section {
    margin: 2rem 0;
    padding: 1.2rem 0;
    border-block: 1px solid var(--line-default);
  }
  h2,
  h3,
  h4 {
    line-height: 1.3;
  }
  h2 {
    font-size: 1.35rem;
  }
  h3 {
    margin-top: 1.8rem;
    font-size: 1.1rem;
  }
  h4,
  dl,
  dd {
    margin: 0;
  }
  strong,
  dd,
  summary,
  .figure {
    color: var(--accent-gold-bright);
  }
  summary {
    cursor: pointer;
    padding-block: 0.65rem;
  }
  .readings {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    gap: 1rem;
  }
  article {
    background: var(--surface-panel);
    padding: 1rem;
    border: 1px solid var(--line-default);
  }
  .figure {
    margin-top: 1rem;
    font:
      2rem Georgia,
      serif;
  }
  article p {
    margin: 0.25rem 0 1rem;
  }
  p,
  dt {
    color: var(--text-secondary);
    line-height: 1.55;
  }
  dl div {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    padding-block: 0.35rem;
    border-top: 1px solid var(--line-default);
  }
  dd {
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
</style>
