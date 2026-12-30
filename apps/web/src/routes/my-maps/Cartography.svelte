<script lang="ts">
  import ToolIcon from './ToolIcon.svelte'
  import { colors, layerName } from './atlas'
  import { backgrounds, type Background } from './details'
  import { conditionalLegend, legend } from './cartography'
  import type { Editor } from './editor.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  let panel: HTMLDetailsElement = $state()!
  let names = $derived(
    fr
      ? ['Technique', 'Nuit', 'Papier', 'Minimaliste']
      : ['Technical', 'Night', 'Paper', 'Minimal'],
  )
  function dismiss(e: PointerEvent) {
    if (panel?.open && !panel.contains(e.target as Node)) panel.open = false
  }
  function setBase(value: Background) {
    if (editor.viewing) editor.previewBase = value
    else editor.edit({ background: value })
  }
</script>

<svelte:window
  onpointerdown={dismiss}
  onkeydown={(e) => {
    if (panel?.open && e.key === 'Escape') {
      e.preventDefault()
      panel.open = false
    }
  }}
/>
<details bind:this={panel} class="map-key">
  <summary
    aria-label={fr ? 'Fonds et légende' : 'Map styles and legend'}
    title={fr ? 'Fonds et légende' : 'Map styles and legend'}
    ><ToolIcon name="layers" size={19} /><span>{fr ? 'Légende' : 'Legend'}</span></summary
  >
  <section>
    <header>
      {fr ? 'Fond de carte' : 'Base map'}<button
        aria-label={fr ? 'Fermer la légende' : 'Close legend'}
        onclick={() => (panel.open = false)}><ToolIcon name="close" /></button
      >
    </header>
    <div class="bases">
      {#each backgrounds as kind, i (kind)}
        <button aria-pressed={editor.base === kind} onclick={() => setBase(kind)}>
          <svg data-base={kind} viewBox="0 0 64 36" aria-hidden="true">
            <path d="M0 0h64v36H0z" fill="var(--sea)" />
            <path d="M-1 6h42Q55 6 55 18T41 30H-1" fill="var(--hull)" stroke="var(--rim)" />
            <path
              d="M6 6h16v10H6zM25 6h16v10H25zM6 20h35v10H6z"
              fill="var(--room)"
              stroke="var(--wall)"
            />
            <path d="M0 18h32v8" fill="none" stroke="#e5ae40" stroke-width="2" />
            <circle cx="32" cy="26" r="3" fill="#ffd064" stroke="#45301a" />
          </svg>
          {names[i]}</button
        >
      {/each}
    </div>
    <header>{fr ? 'Légende' : 'Legend'}</header>
    {#each editor.plan.layers as layer, i (i)}
      <button
        class="key-row"
        aria-pressed={editor.visible(i)}
        disabled={!!editor.draft.length}
        onclick={() => editor.toggle(i)}
      >
        <i style:background={colors[layer.color]}></i><b>{layerName(layer, i, fr)}</b>
        <small>{layer.pins.filter((p) => editor.allowed(p) && p.deck === editor.deck).length}</small
        >
        <ToolIcon name={editor.visible(i) ? 'eye' : 'hidden'} size={16} />
      </button>
      {#if editor.visible(i)}
        {#if layer.rule}
          {#each conditionalLegend(layer, layer.rule, fr) as row (row.key)}
            {@const active =
              editor.condition?.rule === layer.rule && editor.condition.key === row.key}
            <button
              class="key-row sub"
              aria-pressed={active}
              onclick={() => {
                editor.pick(-1)
                editor.condition = active ? null : { rule: layer.rule!, key: row.key }
              }}
              ><i style:background={colors[row.color]}></i><b>{row.label}</b><small
                >{row.count}</small
              ></button
            >
          {/each}
        {/if}
        {#each legend(layer, editor, fr) as row (row.key)}
          <button
            class="key-row sub"
            aria-pressed={editor.filters[layer.style!] === row.key}
            onclick={() => {
              const style = layer.style!
              editor.pick(-1)
              editor.filters[style] = editor.filters[style] === row.key ? '' : row.key
            }}
            ><i style:background={colors[row.color]}></i><b>{row.label}</b><small>{row.count}</small
            ></button
          >
        {/each}
      {/if}
    {/each}
    {#if editor.filtering}<button class="reset" onclick={() => editor.clearFilters()}
        >{fr ? 'Effacer les filtres' : 'Clear filters'}</button
      >{/if}
  </section>
</details>

<style>
  .map-key {
    position: relative;
    z-index: 6;
  }
  summary {
    display: flex;
    align-items: center;
    gap: 7px;
    min-height: 40px;
    padding: 0 12px;
    border: 1px solid #395361;
    border-radius: 8px;
    background: #10242e;
    color: #e8f4f4;
    font-size: 0.81rem;
  }
  .map-key[open] summary {
    color: var(--gold);
  }
  section {
    position: absolute;
    bottom: calc(100% + 6px);
    right: 0;
    width: min(330px, calc(100vw - 24px));
    padding: 10px 12px 12px;
    background: #10242e;
    color: #f4f7f5;
    border: 1px solid #395361;
    box-shadow: 0 10px 36px #0006;
    border-radius: 10px;
    max-height: min(56dvh, 455px);
    overflow: auto;
  }
  header,
  .key-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    font-weight: 600;
  }
  header button {
    width: 34px;
    height: 34px;
  }
  .bases {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    border-bottom: 1px solid #314854;
    padding-block: 5px 12px;
    margin-bottom: 6px;
  }
  .bases button {
    flex-direction: column;
    gap: 4px;
    font-size: 0.69rem;
  }
  .bases svg {
    width: 100%;
    border: 2px solid transparent;
    border-radius: 6px;
  }
  .bases button[aria-pressed='true'] svg {
    border-color: var(--gold);
  }
  .bases button[aria-pressed='true'],
  .reset,
  .sub[aria-pressed='true'] {
    color: var(--gold);
  }
  .key-row {
    width: 100%;
    text-align: left;
    padding: 3px 6px;
    font-size: 0.84rem;
  }
  .key-row:not(.sub)[aria-pressed='false'] {
    opacity: 0.64;
  }
  i {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    flex: none;
  }
  b {
    flex: 1;
    font-weight: 500;
    overflow-wrap: anywhere;
  }
  .sub {
    padding-left: 26px;
    color: var(--quiet);
    font-size: 0.77rem;
  }
  .reset {
    min-height: 38px;
  }
  @media (max-width: 780px) {
    summary {
      width: 40px;
      padding: 0;
    }
    summary span {
      display: none;
    }
    .map-key {
      position: static;
    }
    section {
      right: 12px;
      bottom: 52px;
      max-height: min(40dvh, 340px);
    }
  }
</style>
