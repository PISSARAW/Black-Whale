<script lang="ts">
  import { locale } from '$lib/i18n'
  import { shortPlace } from '../map/guidance'
  import type { Journey } from './shipSession.svelte'
  import { routeMetrics, via } from './routeMetrics'
  let {
    journey,
    secondary,
    useAlt,
    switchRoute,
  }: { journey: Journey; secondary: Journey | null; useAlt: boolean; switchRoute: () => void } =
    $props()
  let fr = $derived($locale === 'fr')
  function viaName(name: string) {
    if (!fr) return 'Via ' + name
    if (/^Couloir /u.test(name)) return 'Par le ' + name.toLowerCase()
    return 'Via ' + name
  }
  let choices = $derived(
    useAlt && secondary ? [secondary, journey] : secondary ? [journey, secondary] : [journey],
  )
</script>

<div class="comparison" aria-label={fr ? 'Comparer les trajets' : 'Compare routes'} role="group">
  {#each choices as choice, i (i)}
    {@const stats = routeMetrics(choice)}
    {@const selected = i === Number(useAlt)}
    {@const passage = via(choice, choices[1 - i])}
    <button
      class:chosen={selected}
      aria-pressed={selected}
      onclick={() => {
        if (!selected) switchRoute()
      }}
    >
      <span class="line" class:dashed={stats.inferred > 0}></span>
      <span class="info">
        <strong
          >{choice.path.length === 2
            ? fr
              ? 'Passage direct'
              : 'Direct passage'
            : viaName(shortPlace(passage, fr))}</strong
        >
        <span class="numbers">
          {#if stats.metres}≈ {stats.metres} m{stats.partial ? (fr ? ' sur plan' : ' mapped') : ''} ·
          {/if}
          {stats.changes
            ? stats.changes +
              ' ' +
              (fr ? 'changement' : 'deck change') +
              (stats.changes > 1 ? 's' : '') +
              (fr ? ' de pont' : '')
            : fr
              ? 'Même pont'
              : 'Same deck'}
        </span>
        <span
          >{stats.count} passage{stats.count > 1 ? 's' : ''} ·
          {#if stats.inferred}{stats.inferred}
            {fr ? 'reconstitué' + (stats.inferred > 1 ? 's' : '') : 'reconstructed'}
          {:else}{fr ? 'Tous documentés' : 'All documented'}{/if}
        </span>
        {#if stats.access.length}
          <em
            >{fr ? 'Accès à vérifier' : 'Check access'} · {stats.access
              .map((p) => shortPlace(p, fr))
              .join(', ')}</em
          >
        {/if}
      </span>
    </button>
  {/each}
</div>

<style>
  .comparison {
    border-top: 1px solid var(--line);
  }
  button {
    display: flex;
    align-items: baseline;
    gap: 0.65rem;
    width: 100%;
    text-align: left;
    padding: 0.65rem 0.15rem;
    color: var(--text-secondary);
    border: 0;
    background: none;
    cursor: pointer;
  }
  button + button {
    border-top: 1px solid var(--line);
  }
  button:hover strong {
    text-decoration: underline;
  }
  .line {
    width: 1.55rem;
    flex: none;
    border-top: 3px solid #adbed4;
    transform: translateY(-0.22rem);
  }
  .dashed {
    border-top-style: dashed;
  }
  .chosen .line {
    border-color: #71edce;
  }
  .info {
    display: grid;
    gap: 0.17rem;
    font-size: 0.78rem;
    line-height: 1.32;
  }
  strong {
    font-size: 0.875rem;
    color: var(--text-primary);
    font-weight: 550;
  }
  .chosen strong {
    color: #83f0d2;
  }
  .numbers {
    font-variant-numeric: tabular-nums;
    color: #d4e6e7;
  }
  em {
    color: #ffcf80;
    font-style: normal;
  }
</style>
