<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { sections } from '$lib/search/sections'
  import ModelCoverage from './ModelCoverage.svelte'
  import ExternalSources from '$lib/search/ExternalSources.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const report = $derived(data.report)
  const fr = $derived($locale === 'fr')
  const heading = $derived(fr ? 'Couverture documentaire' : 'Archive coverage')
  const keys = $derived(Object.keys(report.counts) as (keyof typeof report.counts)[])
</script>

<svelte:head><title>{heading} · Black Whale 01</title></svelte:head>
<div class="coverage" data-hatsu-pass>
  <a href={$link('/')}>← Explore Black Whale</a>
  <h1>{heading}</h1>
  <a href={$link('/chapters')}
    >{fr ? 'Le Black Whale chapitre par chapitre' : 'Black Whale chapter guide'} →</a
  >
  {#if report.expected}
    <p>Black Whale 01 · Ch. {report.first} – {report.last}</p>
    {#each [{ label: fr ? 'Fiches de chapitre' : 'Chapter records', value: report.represented, total: report.expected }, { label: fr ? 'Événements avec référence au chapitre correspondant' : 'Events citing their chapter', value: report.linked, total: report.events }] as metric (metric.label)}
      <section>
        <h2>{metric.label} <span>{metric.value} / {metric.total}</span></h2>
        {#if metric.total}<progress
            aria-label={metric.label}
            max={metric.total}
            value={metric.value}
          ></progress>{/if}
      </section>
    {/each}
    {#if report.missing.length}<details>
        <summary
          >{fr ? 'Chapitres sans fiche' : 'Missing chapter records'} · {report.missing
            .length}</summary
        >
        <p>{report.missing.join(' · ')}</p>
      </details>{/if}
    {#if report.world}<ModelCoverage report={report.world} />{/if}
    <h2>{fr ? 'Entrées visibles dans la recherche' : 'Visible search entries'}</h2>
    <dl>
      {#each keys as key (key)}<div>
          <dt>{sections[key][fr ? 1 : 0]}</dt>
          <dd>{report.counts[key]}</dd>
        </div>{/each}
    </dl>
    <p>
      {fr
        ? 'Les chiffres suivent votre limite de lecture. Une référence signifie que la fiche cite son chapitre. Elle ne garantit ni l’exactitude ni l’exhaustivité du récit.'
        : 'Counts follow your reading limit. A reference means the record cites its chapter. It does not guarantee accuracy or completeness.'}
    </p>
  {:else}<p>
      {fr ? 'Aucun chapitre dans la période visible.' : 'No chapters in your reading range.'}
    </p>{/if}
  <ExternalSources resources={data.resources} />
</div>

<style>
  .coverage {
    max-width: 60rem;
    margin: auto;
    padding: 3rem var(--page-gutter);
    color: var(--text-primary);
  }
  h1 {
    font:
      clamp(2rem, 5vw, 4rem)/1.1 Georgia,
      serif;
  }
  h2 {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    font-size: 1.05rem;
    margin: 2rem 0 0.75rem;
  }
  span {
    white-space: nowrap;
    color: var(--accent-gold-bright);
  }
  progress {
    width: 100%;
    accent-color: #e4bf7e;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
    gap: 1rem;
  }
  dl div {
    padding: 1rem;
    background: var(--surface-panel);
  }
  dd {
    margin: 0.5rem 0;
    font:
      2rem Georgia,
      serif;
  }
  p,
  dt {
    color: var(--text-secondary);
    line-height: 1.6;
  }
  summary {
    cursor: pointer;
    margin-top: 1rem;
  }
  a {
    color: #a7dce3;
  }
</style>
