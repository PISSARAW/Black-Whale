<script lang="ts">
  import { locale } from '$lib/i18n'
  import { sections } from '$lib/search/sections'
  import type { PageData } from './$types'
  import Icon from './Icon.svelte'
  import { getCoverageView } from './view'

  type Counts = PageData['report']['counts']
  type Category = keyof Counts
  let { counts }: { counts: Counts } = $props()
  const view = getCoverageView()
  const selected = $derived(view.category)
  const fr = $derived($locale === 'fr')
  const rows = $derived((Object.keys(counts) as Category[]).sort((a, b) => counts[b] - counts[a]))
  const total = $derived(Object.values(counts).reduce((sum, n) => sum + n, 0))
  const max = $derived(Math.max(1, counts[rows[0]]))
  const percent = $derived(
    new Intl.NumberFormat($locale, { style: 'percent', maximumFractionDigits: 1 }),
  )
  const number = $derived(new Intl.NumberFormat($locale))
</script>

<h2>
  {fr ? 'Entrées visibles dans la recherche' : 'Visible search entries'}
</h2>
<p class="index-total" aria-live="polite">
  <strong>{number.format(selected ? counts[selected] : total)}</strong>
  {selected ? sections[selected][fr ? 1 : 0] : fr ? 'entrées' : 'entries'}
</p>
<div class="categories">
  {#each rows as key (key)}
    <button
      type="button"
      aria-pressed={selected === key}
      disabled={!counts[key]}
      onclick={() => (view.category = selected === key ? null : key)}
    >
      <span>{sections[key][fr ? 1 : 0]}</span>
      <span class="rule" style:width="{(100 * counts[key]) / max}%"></span>
      <strong>{number.format(counts[key])}</strong>
      <small>{total ? percent.format(counts[key] / total) : '—'}</small>
    </button>
  {/each}
</div>
<div class="coverage-note">
  <Icon name="info" />
  <p>
    {fr
      ? 'Les chiffres suivent votre limite de lecture. Un personnage peut figurer dans l’index sans avoir d’état documenté dans le World Model.'
      : 'Counts reflect your reading limit. The search index includes characters without a documented state in the World Model.'}
  </p>
</div>

<style>
  .index-total {
    font-size: clamp(17px, 1.8vw, 24px);
    display: flex;
    gap: 0.35em;
    align-items: baseline;
    line-height: 1.3;
    color: #bcd1e1;
    font-variant-numeric: tabular-nums;
    margin: 18px 0 16px;
  }
  .index-total strong {
    font-size: 1.5em;
    color: var(--ink);
    font-weight: 500;
    letter-spacing: -0.035em;
  }
  .categories {
    margin-bottom: 26px;
  }
  .categories button {
    width: 100%;
    display: grid;
    grid-template-columns: 8.4em 1fr 4em 5em;
    gap: 16px;
    min-height: clamp(50px, 5.2vw, 71px);
    border-block-start: 1px solid var(--line);
    font-variant-numeric: tabular-nums;
    text-align: left;
  }
  .categories button:last-child {
    border-bottom: 1px solid var(--line);
  }
  .categories button:is(:hover, [aria-pressed='true']) {
    color: var(--gold);
  }
  .rule {
    height: 7px;
    background: #a1c0d8;
  }
  .categories button[aria-pressed='true'] .rule {
    background: var(--gold);
  }
  .categories strong {
    text-align: right;
    font-weight: 520;
  }
  .categories small {
    color: var(--low);
    font-size: 0.94em;
    text-align: right;
  }
  @media (max-width: 590px) {
    .categories button {
      grid-template-columns: 7em 1fr 2.7em 4em;
      gap: 8px;
    }
  }
</style>
