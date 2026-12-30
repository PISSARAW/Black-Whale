<script lang="ts">
  import { locale } from '$lib/i18n'
  import { stateNames } from '$lib/worldStates'
  import type { PageData } from './$types'
  import Icon from './Icon.svelte'
  import drawing from '../about/ship.svg'
  import { getCoverageView } from './view'

  type Report = NonNullable<PageData['report']['world']>
  type Score = Report['benchmark']['prospective']
  let { report }: { report: Report } = $props()
  const fr = $derived($locale === 'fr')
  const view = getCoverageView()
  const test = $derived(report.benchmark)
  const kinds = $derived([...report.byKind].sort((a, b) => b.people - a.people))
  const readings = $derived([
    { label: fr ? 'À la scène' : 'At the scene', score: test.prospective },
    { label: fr ? 'Avec recul' : 'In retrospect', score: test.retrospective },
  ])
  const percent = $derived(
    new Intl.NumberFormat($locale, { style: 'percent', maximumFractionDigits: 1 }),
  )
  function ratio(part: number, total: number) {
    return total ? percent.format(part / total) : '—'
  }
  const metrics = $derived([
    {
      label: fr ? 'Positions proposées' : 'Locations proposed',
      value: (s: Score) => s.correct + s.wrong + ' / ' + test.samples,
    },
    {
      label: fr ? 'Taux de réponse' : 'Response rate',
      value: (s: Score) => ratio(s.correct + s.wrong, test.samples),
    },
    { label: fr ? 'Lieux exacts' : 'Exact matches', value: (s: Score) => s.correct },
    { label: fr ? 'Erreurs' : 'Errors', value: (s: Score) => s.wrong },
    { label: fr ? 'Sans réponse' : 'No estimate', value: (s: Score) => s.unknown },
    {
      label: fr ? 'Précision des réponses' : 'Accuracy when answered',
      value: (s: Score) => ratio(s.correct, s.correct + s.wrong),
    },
    {
      label: fr ? 'Dont positions probables exactes' : 'Correct among probable positions',
      value: (s: Score) => (s.probable ? s.probableCorrect + ' / ' + s.probable : '—'),
    },
  ])
</script>

{#snippet bar(n: number)}
  <span class="measure" aria-hidden="true"
    ><span style:width="{report.people ? (n * 100) / report.people : 0}%"></span></span
  >
{/snippet}

<div class="population">
  <div class="summary">
    <h2>{fr ? 'Personnages documentés' : 'Documented characters'}</h2>
    <div class="people">
      {report.covered} <small>/ {report.people}</small>
      <strong>{ratio(report.covered, report.people)}</strong>
    </div>
    {@render bar(report.covered)}
    <p>
      {fr
        ? 'Personnages visibles avec au moins un état documenté.'
        : 'Visible characters with at least one documented state.'}
    </p>
  </div>
  <img src={drawing} alt="" width="400" height="334" />
</div>

<details class="fold" bind:open={view.states}>
  <summary
    >{fr ? 'Personnages par type d’état' : 'Characters by state type'}<Icon name="down" /></summary
  >
  <dl>
    {#each kinds as item (item.kind)}
      <div>
        <dt>{stateNames[item.kind][fr ? 0 : 1]}</dt>
        <dd>{@render bar(item.people)}<strong>{item.people}</strong></dd>
      </div>
    {/each}
  </dl>
</details>

<h2 id="location-test">
  {fr
    ? 'Peut-on retrouver un lieu en masquant sa source ?'
    : 'Can the model recover a hidden location?'}
</h2>
<p class="benchmark">
  {fr
    ? `Sur ${report.scenes} scènes, ${report.sightings} positions sont documentées pour ${report.observed} personnages. Le test masque à tour de rôle chacune des ${test.samples} positions vérifiables dans les deux lectures.`
    : `Across ${report.scenes} scenes, ${report.sightings} positions are documented for ${report.observed} characters. The test hides each of the ${test.samples} positions verifiable in both readings, one at a time.`}
</p>
{#if test.samples}
  <table aria-labelledby="location-test">
    <thead>
      <tr>
        <th scope="col"><span class="sr-only">{fr ? 'Mesure' : 'Measure'}</span></th>
        {#each readings as reading (reading.label)}
          <th scope="col">{reading.label}</th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each metrics as metric (metric.label)}
        <tr>
          <th scope="row">{metric.label}</th>
          {#each readings as reading (reading.label)}
            <td>{metric.value(reading.score)}</td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
  <details class="fold method" bind:open={view.method}>
    <summary
      >{fr ? 'Comment lire ces résultats ?' : 'How to read the results'}<Icon
        name="down"
      /></summary
    >
    <p>
      {fr
        ? '« À la scène » utilise les indices disponibles jusqu’à la scène. « Avec recul » inclut aussi les scènes suivantes dans votre limite de lecture. Une dernière position connue compte comme une absence de réponse.'
        : 'The first reading uses evidence up to the scene. The second includes later scenes within your reading limit. A last known location counts as no estimate.'}
    </p>
    <p>
      {fr
        ? 'La précision porte uniquement sur les réponses proposées. Plusieurs personnages peuvent partager une scène. Ces résultats ne donnent pas la probabilité d’une nouvelle déduction.'
        : 'Accuracy only covers proposed locations. Several characters can share a scene. These results do not give the probability of a new inference.'}
    </p>
  </details>
{/if}
<p class="conflicts">
  {fr ? 'Conflits de position écartés' : 'Position conflicts excluded'} · {report.conflicts}
</p>

<style>
  .population {
    display: grid;
    grid-template-columns: 58% 42%;
    align-items: center;
  }
  .summary {
    padding-block: var(--space);
  }
  .people {
    display: flex;
    align-items: baseline;
    gap: 7px;
    margin-top: 24px;
    font-variant-numeric: tabular-nums;
    font-size: clamp(28px, 3.5vw, 43px);
    line-height: 1.22;
    letter-spacing: -0.04em;
    color: #e9ece8;
  }
  .people small {
    font-size: 0.65em;
    color: var(--low);
    font-weight: 450;
  }
  .people strong {
    font-size: 0.53em;
    font-weight: 400;
    letter-spacing: -0.03em;
    color: var(--gold);
    margin-left: auto;
  }
  .measure {
    display: block;
    background: #222f3e;
    border-radius: 20px;
    overflow: hidden;
    height: 6px;
    margin: 14px 0;
  }
  .measure span {
    height: 100%;
    display: block;
    background: var(--gold);
    border-radius: 20px;
  }
  img {
    width: 93%;
    max-height: clamp(215px, 22vw, 310px);
    margin: auto;
    mask-image: radial-gradient(ellipse, #000 58%, transparent 78%);
  }
  p {
    color: var(--muted);
    line-height: 1.55;
    text-wrap: pretty;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 6vw;
    padding-bottom: 18px;
    font-size: 0.95em;
  }
  dl div,
  dd {
    display: grid;
    gap: 12px;
    align-items: center;
  }
  dl div {
    grid-template-columns: 9em 1fr;
    padding: 9px 0;
  }
  dd {
    grid-template-columns: 1fr 32px;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  dd strong {
    font-weight: 550;
  }
  dd .measure {
    height: 5px;
    margin: 0;
  }
  dd .measure span {
    background: var(--blue);
  }
  .benchmark {
    margin: 11px 0 21px;
    max-width: 83ch;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.97em;
    line-height: 1.35;
    font-variant-numeric: tabular-nums;
    table-layout: fixed;
    margin-bottom: 20px;
  }
  th,
  td {
    padding: 13px 10px 13px 0;
    border-bottom: 1px solid var(--line);
    text-align: left;
  }
  tbody th {
    color: var(--muted);
    font-weight: 430;
  }
  thead th {
    font-weight: 600;
    color: var(--blue);
  }
  table :is(td, th):not(:first-child) {
    width: 27%;
    text-align: right;
    padding-right: 0;
  }
  tbody tr:last-child > * {
    border-bottom: 0;
  }
  tbody tr:first-child td,
  tbody tr:nth-child(6) td {
    font-weight: 550;
    font-size: 1.15em;
  }
  details.method {
    margin: 0 0 14px;
    border-top: 0;
  }
  .conflicts {
    font-size: 0.94em;
  }
  @media (max-width: 714px) {
    dl {
      grid-template-columns: 1fr;
    }
  }
  @media (max-width: 590px) {
    img {
      display: none;
    }
    .population {
      display: block;
    }
    table {
      font-size: clamp(12px, 3.5vw, 14px);
    }
    th,
    td {
      padding-block: 11px;
    }
  }
</style>
