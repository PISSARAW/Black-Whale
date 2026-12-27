<script lang="ts">
  import { link } from '$lib/i18n'
  import { assessSite, type Site, type HideoutClue } from './hideout'
  let { clues, fr }: { clues: HideoutClue[]; fr: boolean } = $props()
  let ignored = $state<number[]>([])
  let selected = $state<Site>('room')
  const active = $derived(clues.filter((_, i) => !ignored.includes(i)))
  const sites = $derived([
    ['centre', 'Centre'],
    ['outer', fr ? 'Périphérie' : 'Periphery'],
    ['room', fr ? 'Cabine 3101' : 'Cabin 3101'],
    [
      'station',
      clues.some((c) => c.chapter === 406)
        ? fr
          ? 'Station de traitement'
          : 'Waste station'
        : fr
          ? 'Entre N4 et N5'
          : 'Between T4 and T5',
    ],
    ['tier2', fr ? 'Sur le pont N2' : 'On Deck T2'],
    ['elsewhere', fr ? 'Ailleurs à bord' : 'Elsewhere aboard'],
  ] as const)
  const labels = $derived(
    fr
      ? { excluded: 'Exclu', suggested: 'Piste privilégiée', possible: 'Indéterminé' }
      : { excluded: 'Ruled out', suggested: 'Leading theory', possible: 'Undetermined' },
  )
  const result = $derived(assessSite(selected, active))
  const band = $derived(active.some((c) => c.excludes?.includes('tier2')))
  const prefix = $derived(fr ? 'N' : 'T')
</script>

<article id="heil-ly">
  <small>{fr ? 'Enquête spatiale' : 'Spatial investigation'} / HEIL-LY</small>
  <h2>{fr ? 'Où se trouve le repaire des Heil-Ly ?' : 'Where is the Heil-Ly hideout?'}</h2>
  <p>
    {fr
      ? 'Sélectionnez une zone sur la coupe du navire. Retirez des indices pour voir ce qui change.'
      : 'Select a location on the ship section. Remove clues to see what changes.'}
  </p>
  <div class="layout">
    <div>
      <div class="chart">
        <small
          >BW 01 · {fr
            ? 'Coupe schématique, sans échelle'
            : 'Schematic section, not to scale'}</small
        >
        <div class="deck narrow">{prefix}1</div>
        <div class="deck">{prefix}2 {@render zone(4)}</div>
        {#snippet zone(i: number)}
          {@const [id, name] = sites[i]}
          {@const status = assessSite(id, active).status}
          <button
            type="button"
            class={status}
            aria-pressed={selected === id}
            onclick={() => (selected = id)}
          >
            {name}<span
              >{status === 'excluded' ? '×' : status === 'suggested' ? '◇' : '?'}
              {labels[status]}</span
            >
          </button>
        {/snippet}
        <div class="band" class:confirmed={band}>{@render zone(0)}{@render zone(1)}</div>
        <div class="deck">{prefix}3 {@render zone(2)}</div>
        <div class="deck">{prefix}4</div>
        {@render zone(3)}
        <div class="deck keel">{prefix}5</div>
        {@render zone(5)}
      </div>
      <div class="verdict" aria-live="polite">
        <small>{sites.find(([id]) => id === selected)?.[1]} · {labels[result.status]}</small>
        {#each result.reasons as reason (reason)}
          <p>Ch. {reason.chapter} · {reason.detail}</p>
        {:else}
          <p>
            {fr
              ? 'Aucun indice retenu ne permet de trancher pour cette zone.'
              : 'The selected evidence cannot settle this location.'}
          </p>
        {/each}
        {#if band}<b
            >{fr
              ? 'Entre les niveaux 2 et 3 · pièce exacte inconnue'
              : 'Between Tiers 2 and 3 · exact room unknown'}</b
          >{/if}
      </div>
    </div>
    <div>
      <div class="bar">
        <strong>{fr ? 'Indices retenus' : 'Active clues'} · {active.length}/{clues.length}</strong>
        <button
          type="button"
          onclick={() => (ignored = ignored.length ? [] : clues.map((_, i) => i))}
          >{ignored.length
            ? fr
              ? 'Tout retenir'
              : 'Select all'
            : fr
              ? 'Tout retirer'
              : 'Clear all'}</button
        >
      </div>
      {#each clues as clue, i (clue)}
        <div class="clue">
          <label
            ><input
              type="checkbox"
              checked={!ignored.includes(i)}
              onchange={() =>
                (ignored = ignored.includes(i) ? ignored.filter((n) => n !== i) : [...ignored, i])}
            />{clue.title}</label
          >
          <a href={$link('/chapters/' + clue.chapter)}>Ch. {clue.chapter} ↗</a>
          <p>{clue.detail}</p>
        </div>
      {/each}
    </div>
  </div>
</article>

<style>
  #heil-ly {
    scroll-margin-top: 6rem;
  }
  .deck button {
    flex: 1;
  }
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
    gap: clamp(1rem, 3vw, 2.4rem);
    margin-top: 1.3rem;
  }
  .chart {
    background:
      linear-gradient(90deg, #789eac0b 1px, transparent 1px),
      linear-gradient(#789eac0b 1px, transparent 1px), #101e29;
    background-size: 22px 22px;
    padding: 1rem;
    border: 1px solid #354953;
    border-radius: 0.6rem;
    text-align: center;
    color: #c5d5df;
  }
  .chart small {
    margin-bottom: 1rem;
    color: #b1c8d6;
  }
  .deck {
    display: flex;
    align-items: center;
    gap: 1rem;
    border: 1px solid #46616f;
    background: #223746;
    min-height: 2.2rem;
    padding: 0.3rem 0.8rem;
    font: 0.8rem monospace;
  }
  .narrow {
    margin: 0 12%;
    border-radius: 1rem 1rem 0 0;
  }
  .keel {
    border-radius: 0 0 3rem 3rem;
    padding-left: 2rem;
    margin-bottom: 0.8rem;
  }
  .band {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.4rem;
    padding: 0.35rem 0;
  }
  .confirmed {
    box-shadow:
      inset 0 2px #6ddac0,
      inset 0 -2px #6ddac0;
  }
  .chart button {
    background: #152a38;
    color: #d9e7ef;
    border: 1px dashed #7e9bae;
    width: 100%;
    padding: 0.46rem 0.2rem;
    font-size: 0.92rem;
  }
  .chart button span {
    display: block;
    font: normal 0.77rem/1.5 system-ui;
  }
  .chart .excluded {
    color: #f4b3a5;
    background: repeating-linear-gradient(135deg, #38292c, #38292c 5px, #30252b 5px, #30252b 10px);
  }
  .chart .suggested {
    background: #103f3b;
    color: #8ef1d4;
  }
  .chart button[aria-pressed='true'] {
    border: 2px solid #f4cb82;
  }
  .chart button:hover {
    border-color: white;
  }
  .verdict {
    border-left: 3px solid var(--accent-gold-bright);
    padding: 0.7rem 1rem;
    margin-top: 1rem;
    background: var(--surface-panel);
    font-size: 0.9rem;
  }
  .bar,
  .clue {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
    flex-wrap: wrap;
  }
  .bar button {
    font-size: 0.82rem;
    padding: 0.4rem 0.8rem;
  }
  .clue {
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--line-default);
  }
  .clue label {
    display: flex;
    align-items: center;
    color: var(--text-primary);
    font-size: 0.97rem;
    font-weight: 600;
    cursor: pointer;
  }
  .clue input {
    width: 1.1rem;
    height: 1.1rem;
    min-height: 0;
    accent-color: #e6c182;
  }
  .clue a {
    font-size: 0.8rem;
  }
  .clue p,
  .verdict p {
    margin: 0.25rem 0;
    font-size: 0.88rem;
    line-height: 1.5;
  }
  .clue p {
    width: 100%;
    color: var(--text-secondary);
  }
  @media (max-width: 760px) {
    #heil-ly {
      scroll-margin-top: 6rem;
    }
    .deck button {
      flex: 1;
    }
    .layout {
      grid-template-columns: 1fr;
    }
  }
</style>
