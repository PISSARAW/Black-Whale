<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  let { audit }: { audit: NonNullable<PageData['atoms']> } = $props()
  const fr = $derived($locale === 'fr')
  const format = $derived(new Intl.NumberFormat($locale, { maximumFractionDigits: 4 }))
  function number(n: number | null) {
    return n === null ? '—' : format.format(n)
  }
  let query = $state('')
  let filter = $state('all')
  const labels = $derived({
    undecided: fr ? 'Indécidables' : 'Undecided',
    supported: fr ? 'Étayées' : 'Supported',
    contradicted: fr ? 'Contredites' : 'Contradicted',
    pending: fr ? 'En attente' : 'Pending',
    changed: fr ? 'Définition modifiée ou absente' : 'Definition edited or missing',
    missing: fr ? 'Version absente' : 'Missing version',
    superseded: fr ? 'Version remplacée' : 'Superseded',
    conflict: fr ? 'Verdicts contradictoires' : 'Conflicting outcomes',
    withdrawn: fr ? 'Verdict retiré' : 'Withdrawn outcome',
    resolved: fr ? 'Évaluées' : 'Evaluated',
  })
  const groups = ['undecided', 'supported', 'contradicted'] as const
  const needle = $derived(query.trim().toLowerCase())
  const matches = $derived(
    audit.rows.filter(
      (row) =>
        (filter === 'all' || filter === row.state || filter === row.initial) &&
        [row.id, row.claim?.[$locale], row.test?.[$locale]].some((value) =>
          value?.toLowerCase().includes(needle),
        ),
    ),
  )
</script>

<section>
  <h2>{fr ? 'Hypothèses individuelles' : 'Individual hypotheses'} · {audit.total}</h2>
  <p>
    {fr
      ? 'Chaque hypothèse a sa propre note et son propre test. Un verdict sur la théorie entière ne suffit pas. Le bilan principal suit les hypothèses indécidables au chapitre de départ.'
      : 'Each hypothesis has its own score and test. A theory verdict alone does not settle it. The primary comparison follows hypotheses that were undecided at registration.'}
  </p>
  <p>
    {audit.pending}
    {fr ? 'en attente' : 'pending'} · {audit.confirmed}
    {fr ? 'confirmées' : 'confirmed'} · {audit.refuted}
    {fr ? 'réfutées' : 'refuted'} · {audit.excluded}
    {fr ? 'écartées' : 'excluded'}
  </p>
  <table>
    <caption
      >{fr ? 'Brier par statut au chapitre' : 'Brier by initial status at chapter'}
      {audit.baseline}</caption
    >
    <thead
      ><tr
        ><th>{fr ? 'Statut initial' : 'Initial status'}</th><th>{labels.resolved}</th><th
          >{fr ? 'Initial' : 'Original'}</th
        ><th>P13</th></tr
      ></thead
    >
    <tbody>
      {#each groups as key (key)}
        {@const group = audit[key]}
        <tr
          ><th>{labels[key]}</th><td>{group.count}/{group.total}</td><td>{number(group.brier)}</td
          ><td>{number(group.adjustedBrier)}</td></tr
        >
      {/each}
      <tr
        ><th>Total</th><td>{audit.count}/{audit.total}</td><td>{number(audit.brier)}</td><td
          >{number(audit.adjustedBrier)}</td
        ></tr
      >
    </tbody>
  </table>
  <p>
    {audit.adjustedCount}/{audit.total}
    {fr
      ? 'notes diffèrent avec P13. Le tiret indique qu’aucun verdict ne permet encore de calculer l’erreur.'
      : 'scores differ under P13. A dash means no eligible outcome yet.'}
  </p>
  <details>
    <summary
      >{fr
        ? 'Examiner les hypothèses et leurs critères'
        : 'Inspect hypotheses and their tests'}</summary
    >
    <div class="filters">
      <label
        >{fr ? 'Rechercher' : 'Search'}
        <input type="search" bind:value={query} placeholder="BW-024" /></label
      >
      <label
        >{fr ? 'Filtrer' : 'Filter'}
        <select bind:value={filter}>
          <option value="all">{fr ? 'Toutes' : 'All'}</option>
          {#each Object.entries(labels) as [key, label] (key)}<option value={key}>{label}</option
            >{/each}
        </select></label
      >
    </div>
    <p aria-live="polite">{matches.length} / {audit.total}</p>
    {#each matches as row (row.id)}
      <article>
        <a
          href={$link(
            '/theories?chapter=' + audit.baseline + '&q=' + row.theory + '#' + row.theory,
          )}>{row.theory}</a
        >
        · {labels[row.initial]} · {row.score}/100 → P13 {number(row.adjusted)}/100
        {#if row.claim && row.test}
          <h3>{row.claim[$locale]}</h3>
          <p>{fr ? 'Critère' : 'Test'} · {row.test[$locale]}</p>
        {:else}<p>{row.id}</p>{/if}
        <strong
          >{row.state === 'resolved'
            ? row.outcome
              ? fr
                ? 'Confirmée'
                : 'Confirmed'
              : fr
                ? 'Réfutée'
                : 'Refuted'
            : labels[row.state]}</strong
        >
        {#each row.history as item (item.chapter + '/' + item.eventId + '/' + item.verdict)}
          <p><a href={$link(item.href)}>Ch. {item.chapter}</a> · {item.reason[$locale]}</p>
        {/each}
      </article>
    {/each}
  </details>
</section>

<style>
  table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-variant-numeric: tabular-nums;
  }
  th,
  td {
    padding: 0.45rem 0.2rem;
    border-bottom: 1px solid var(--line-subtle);
    overflow-wrap: anywhere;
  }
  caption {
    text-align: left;
    color: var(--text-secondary);
  }
  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
    margin-top: 1rem;
  }
  input,
  select {
    display: block;
    max-width: 100%;
    padding: 0.5rem;
    font: inherit;
    color: inherit;
    background: var(--surface-void);
    border: 1px solid var(--text-muted);
    border-radius: 0.4rem;
  }
  article {
    border-top: 1px solid var(--line-subtle);
    padding: 0.8rem 0;
    overflow-wrap: anywhere;
  }
</style>
