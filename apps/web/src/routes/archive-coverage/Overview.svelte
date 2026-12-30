<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { PageData } from './$types'
  import EventChart from './EventChart.svelte'
  import Icon from './Icon.svelte'
  import vessel from './vessel.svg'
  import { getCoverageView } from './view'

  let { report, worldHref }: { report: PageData['report']; worldHref: string } = $props()
  const fr = $derived($locale === 'fr')
  const view = getCoverageView()
  const range = $derived(
    report.expected === 1
      ? (fr ? 'Chapitre ' : 'Chapter ') + report.first
      : fr
        ? `Chapitres ${report.first} à ${report.last}`
        : `Chapters ${report.first}–${report.last}`,
  )
</script>

{#snippet value(amount: number, total: number, label: string)}
  <span class="value">{amount} <span>/</span> <small>{total}</small></span>
  {#if total}
    <progress aria-label={label} max={total} value={amount}></progress>
  {/if}
{/snippet}

<div class="plate">
  <div class="metrics">
    <h2>{range}</h2>
    <div class="metric">
      {fr ? 'Fiches de chapitre' : 'Chapter records'}
      {@render value(
        report.represented,
        report.expected,
        fr ? 'Fiches de chapitre' : 'Chapter records',
      )}
    </div>
    <div class="metric">
      {fr ? 'Événements référencés' : 'Events citing their chapter'}
      {@render value(
        report.linked,
        report.events,
        fr ? 'Événements avec référence au chapitre correspondant' : 'Events citing their chapter',
      )}
    </div>
    {#if report.world}
      <a href={worldHref} class="metric characters">
        <span>{fr ? 'Personnages documentés' : 'Documented characters'}</span><Icon name="next" />
        {@render value(
          report.world.covered,
          report.world.people,
          fr ? 'Personnages documentés' : 'Documented characters',
        )}
      </a>
    {/if}
  </div>
  <img
    class="vessel"
    src={vessel}
    alt={fr ? 'Le Black Whale 01 en mer' : 'Black Whale 01 at sea'}
    width="820"
    height="415"
    fetchpriority="high"
  />
</div>

{#if report.missing.length}
  <details class="fold" bind:open={view.missing}>
    <summary
      >{fr ? 'Chapitres sans fiche' : 'Missing chapter records'} · {report.missing.length}<Icon
        name="down"
      /></summary
    >
    <p>{report.missing.join(' · ')}</p>
  </details>
{/if}

{#key report.last}
  <EventChart series={report.series} />
{/key}

<div class="coverage-note">
  <Icon name="info" />
  <p>
    {fr
      ? 'Les chiffres suivent votre limite de lecture. Citer le chapitre source ne garantit ni l’exactitude ni l’exhaustivité du récit.'
      : 'Totals reflect your reading limit. A chapter reference does not guarantee that the account is accurate or complete.'}
  </p>
</div>

<style>
  .plate {
    display: grid;
    grid-template-columns: 42% 1fr;
    align-items: center;
    padding: clamp(22px, 2.6vw, 42px) 0 clamp(26px, 3.1vw, 49px);
  }
  .vessel {
    max-width: none;
    width: calc(100% + min(2.6vw, 38px));
    margin-left: min(1.8vw, 26px);
    height: auto;
    mask-image: linear-gradient(90deg, transparent, black 11%, black 91%, transparent);
  }
  .metrics {
    display: grid;
    gap: clamp(19px, 2.3vw, 33px);
  }
  .metrics h2 {
    font-weight: 450;
    font-size: clamp(25px, 3.36vw, 48px);
    line-height: 1.14;
    letter-spacing: -0.048em;
    margin-bottom: 5px;
    color: #f8fafc;
  }
  .metrics .metric {
    --strength: #a9c8df;
    position: relative;
    min-height: 42px;
    padding-bottom: 12px;
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 6px;
    font-size: clamp(14px, 1.49vw, 18px);
    line-height: 1.35;
    letter-spacing: -0.2px;
    font-weight: 400;
    color: #c0ccda;
  }
  .metric progress {
    appearance: none;
    position: absolute;
    inset: auto 0 0;
    height: 2px;
    width: 100%;
    border: 0;
    background: #31414e;
  }
  progress::-webkit-progress-bar {
    background: #31414e;
  }
  progress::-webkit-progress-value {
    background: var(--strength);
  }
  progress::-moz-progress-bar {
    background: var(--strength);
  }
  .metrics .characters {
    --strength: var(--gold);
  }
  .characters:hover > span:first-child {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .characters :global(.coverage-icon) {
    width: 14px;
    height: 1.35em;
    color: #a7bac9;
  }
  .value {
    font-variant-numeric: tabular-nums;
    display: flex;
    margin-left: auto;
    gap: 0.32em;
    align-items: baseline;
    color: #f5f7f5;
    font-weight: 550;
    font-size: clamp(17px, 1.9vw, 24px);
    letter-spacing: -0.035em;
    line-height: 1.18;
  }
  .value :is(span, small) {
    font-weight: 400;
    color: #acbdc8;
    font-size: 0.81em;
  }
  .value span {
    font-size: 0.77em;
    opacity: 0.72;
  }
  .coverage-note {
    border-top: 1px solid var(--hair);
    padding-top: 17px;
  }
  @media (max-width: 870px) {
    .plate {
      grid-template-columns: 45% 1fr;
      padding-block: 28px;
    }
    .vessel {
      width: calc(100% + 4vw);
      margin-left: 0.5vw;
    }
    .metrics {
      gap: 17px;
    }
    .metrics .metric {
      min-height: 37px;
      font-size: 13.5px;
    }
  }
  @media (max-width: 714px) {
    .plate {
      grid-template-columns: 49% 1fr;
    }
    .metrics {
      gap: 15px;
    }
    .metrics .metric {
      font-size: 13px;
      gap: 3px;
    }
    .value {
      font-size: 16px;
    }
  }
  @media (max-width: 590px) {
    .plate {
      display: flex;
      flex-direction: column-reverse;
      align-items: stretch;
      padding: 10px 0 23px;
    }
    .vessel {
      width: min(300px, 100%);
      max-height: clamp(144px, 42vw, 218px);
      margin: 0 auto 7px;
      object-fit: contain;
    }
    .metrics {
      gap: 0;
    }
    .metrics h2 {
      font-size: clamp(24px, 6.6vw, 32px);
      font-weight: 480;
      margin-bottom: 9px;
      letter-spacing: -0.04em;
    }
    .metrics .metric {
      min-height: 44px;
      align-items: center;
      font-size: clamp(13px, 3.6vw, 15px);
      gap: 5px;
      padding: 4px 0;
    }
    .value {
      font-size: 17px;
    }
    .metric progress {
      height: 1.5px;
    }
    .coverage-note {
      padding-top: 13px;
    }
  }
</style>
