<script lang="ts">
  import type { Audit } from './audit.server'
  import { localizePath } from '../../i18n/config'
  export let rows: Audit
  export let fr: boolean
  let filter = rows.some((r) => r.status === 'excluded') ? 'excluded' : 'all'
  let chosen = 0
  const tr = (a: string, b: string) => (fr ? b : a)
  const href = (path: string) => localizePath(path, fr ? 'fr' : 'en')
  const labels = {
    all: tr('All', 'Toutes'),
    excluded: tr('Excluded', 'Incompatibles'),
    compatible: tr('Compatible', 'Compatibles'),
    outside: tr('Out of scope', 'Hors périmètre'),
    unknown: tr('Unknown', 'Indéterminées'),
  }
  $: options = rows.filter((r) => filter === 'all' || r.status === filter)
  $: row = options[chosen]
</script>

{#if rows.length}
  <h3>
    {tr('World Model · hypothesis checks', 'World Model · contrôle des hypothèses')} · {rows.length}
  </h3>
  <select aria-label={tr('Verdict', 'Verdict')} bind:value={filter} on:change={() => (chosen = 0)}>
    {#each Object.entries(labels) as [key, label] (key)}<option value={key}
        >{label} ({rows.filter((r) => key === 'all' || r.status === key).length})</option
      >{/each}
  </select>
  <select aria-label={tr('Hypothesis', 'Hypothèse')} bind:value={chosen}>
    {#each options as option, i (option.id)}<option value={i}>{option.id}</option>{/each}
  </select>
  {#if row}
    <p><strong>{row.claim}</strong></p>
    <p>{row.reason}</p>
    <p>{labels[row.status]} · {row.kind} · {row.id}</p>
    {#each row.anchors as a, i (i)}
      <a href={href('/timeline') + (a.eventId ? '#event-' + a.eventId : '#chapter-' + a.chapter)}
        >Ch. {a.chapter} · {a.clock} ↗</a
      >
    {/each}
    <a href={href(row.path)}>{row.theory} ↗</a>
  {/if}
  <p>
    {tr(
      'The verdict concerns this claim only. The exploratory grid does not change archive scores.',
      'Le verdict porte sur cette hypothèse seule. La grille exploratoire ne modifie aucun score des archives.',
    )}
  </p>
{/if}

<style>
  h3 {
    margin-top: 24px;
    color: #edcf83;
  }
  select {
    color-scheme: dark;
    background: #122832;
    color: inherit;
    max-width: 100%;
    padding: 8px;
    margin: 4px 8px 4px 0;
  }
  a {
    color: #92dace;
    display: inline-block;
    margin: 4px 10px 4px 0;
  }
  p {
    overflow-wrap: anywhere;
  }
</style>
