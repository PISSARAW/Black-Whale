<script lang="ts">
  import ToolIcon from './ToolIcon.svelte'
  import { colors, symbols, type SymbolName } from './atlas'
  let {
    fr,
    color,
    icon,
    change,
  }: {
    fr: boolean
    color: number
    icon?: SymbolName
    change: (patch: { color?: number; icon?: SymbolName }) => void
  } = $props()
  const labels = $derived(
    fr
      ? ['Numéro', 'Personnage', 'Étoile', 'Drapeau', 'Danger', 'Observation', 'Clé']
      : ['Number', 'Person', 'Star', 'Flag', 'Danger', 'Observation', 'Key'],
  )
  const names = $derived(
    fr
      ? ['Or', 'Turquoise', 'Corail', 'Violet', 'Bleu', 'Vert', 'Orange']
      : ['Gold', 'Teal', 'Coral', 'Purple', 'Blue', 'Green', 'Orange'],
  )
</script>

<div class="palette" role="group" aria-label={fr ? 'Couleur' : 'Color'}>
  {#each colors as c, i (c)}
    <button
      aria-pressed={i === color}
      aria-label={(fr ? 'Couleur ' : 'Color ') + (i + 1)}
      title={names[i]}
      onclick={() => change({ color: i })}
    >
      <span style:background={c}
        >{#if i === color}<ToolIcon name="check" size={16} />{/if}</span
      >
    </button>
  {/each}
</div>
{#if icon}
  <div class="palette icons" role="group" aria-label={fr ? 'Icône' : 'Icon'}>
    {#each symbols as symbol, i (symbol)}
      <button
        aria-pressed={symbol === icon}
        aria-label={labels[i]}
        title={labels[i]}
        onclick={() => change({ icon: symbol })}
      >
        {#if symbol === 'number'}<strong>1</strong>{:else}<ToolIcon name={symbol} />{/if}
      </button>
    {/each}
  </div>
{/if}

<style>
  .palette {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    margin: 3px -4px;
    gap: 2px;
  }
  .palette button {
    height: 36px;
    border-radius: 6px;
    color: #c2d6dc;
  }
  .palette span {
    display: grid;
    place-items: center;
    border-radius: 50%;
    width: 22px;
    height: 22px;
    color: #0a1a22;
  }
  .palette button[aria-pressed='true'] span {
    outline: 1px solid #e8f7f7;
    outline-offset: 3px;
  }
  .icons button[aria-pressed='true'] {
    color: var(--gold);
    background: #30434a;
  }
</style>
