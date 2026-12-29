<script lang="ts">
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import { colors, deckName } from './atlas'
  import type { Editor } from './editor.svelte'
  let { fr, editor }: { fr: boolean; editor: Editor } = $props()
  let pin = $derived(editor.pin)
  let number = $derived(editor.selected + 1)
  let names = $derived(
    fr ? ['Or', 'Turquoise', 'Corail', 'Violet'] : ['Gold', 'Turquoise', 'Coral', 'Purple'],
  )
</script>

<section
  class="edit-pin"
  aria-label={(fr ? 'Repère ' : 'Pin ') + number}
  style:--pin={colors[pin.color]}
>
  <div class="row heading">
    <b>{number}</b><strong>{fr ? 'Pont' : 'Deck'} {deckName(pin.deck)}</strong>
    <button
      aria-label={fr ? 'Monter' : 'Move up'}
      title={fr ? 'Monter' : 'Move up'}
      disabled={number === 1}
      onclick={() => editor.shift(-1)}><ToolIcon name="up" /></button
    >
    <button
      aria-label={fr ? 'Descendre' : 'Move down'}
      title={fr ? 'Descendre' : 'Move down'}
      disabled={number === editor.plan.pins.length}
      onclick={() => editor.shift(1)}><ToolIcon name="down" /></button
    >
    <button aria-label={fr ? 'Fermer le repère' : 'Close pin'} onclick={() => editor.pick(-1)}
      ><ShipIcon name="close" /></button
    >
  </div>
  <input
    aria-label={fr ? 'Nom du repère' : 'Pin name'}
    placeholder={fr ? 'Nom du repère' : 'Pin name'}
    maxlength="60"
    value={pin.label}
    oninput={(e) => editor.update({ label: e.currentTarget.value }, 'label')}
    onblur={editor.endField}
  />
  <textarea
    aria-label="Notes"
    placeholder={fr ? 'Ajouter une note…' : 'Add a note…'}
    rows="2"
    maxlength="240"
    value={pin.note}
    oninput={(e) => editor.update({ note: e.currentTarget.value }, 'note')}
    onblur={editor.endField}></textarea>
  <div class="row colors">
    {#each colors as color, i (color)}
      <button
        style:--color={color}
        aria-label={(fr ? 'Couleur ' : 'Color ') + (i + 1)}
        title={names[i]}
        aria-pressed={i === pin.color}
        onclick={() => editor.update({ color: i })}
      >
        <span
          >{#if i === pin.color}<ToolIcon name="check" size={16} />{/if}</span
        >
      </button>
    {/each}
    <button
      class="remove"
      aria-label={fr ? 'Retirer' : 'Remove'}
      title={fr ? 'Retirer le repère' : 'Remove pin'}
      onclick={() => editor.erase()}><ToolIcon name="delete" /></button
    >
  </div>
  <div class="row actions">
    <button aria-pressed={editor.moving} onclick={() => editor.toggleMove()}
      ><ToolIcon name="move" size={16} />{fr ? 'Déplacer' : 'Move'}</button
    >
    <button onclick={() => editor.pick(-1)}
      ><ToolIcon name="check" size={16} />{fr ? 'Terminé' : 'Done'}</button
    >
  </div>
</section>

<style>
  .edit-pin {
    background: #122831;
    border-block: 1px solid #35505b;
    padding: 0 18px 10px;
    border-left: 3px solid var(--pin);
  }
  .row {
    display: flex;
    align-items: center;
  }
  .heading {
    height: 48px;
    gap: 4px;
  }
  .heading b,
  .colors span {
    display: grid;
    place-items: center;
    width: 25px;
    height: 25px;
    border-radius: 50%;
    background: var(--pin);
    color: #07141a;
    font-size: 0.81rem;
  }
  strong {
    flex: 1;
    font-size: 0.82rem;
    margin-left: 5px;
  }
  .edit-pin .row button {
    width: 38px;
    height: 40px;
    border-radius: 6px;
    color: #dfedea;
  }
  .heading button:last-child {
    margin-left: 3px;
  }
  .edit-pin input,
  .edit-pin textarea {
    display: block;
    width: 100%;
    font-size: 0.9rem;
    line-height: 1.4;
    padding: 0.55rem 0.65rem;
    background: #091b23;
    border: 1px solid #385360;
    border-radius: 6px;
    color: white;
  }
  .edit-pin textarea {
    resize: vertical;
    min-height: 54px;
    margin-block: 7px 3px;
  }
  .edit-pin :is(input, textarea)::placeholder {
    color: #9db1ba;
  }
  .colors {
    margin-left: -6px;
  }
  .colors span {
    background: var(--color);
  }
  .colors button[aria-pressed='true'] span {
    outline: 1px solid #e4f2ee;
    outline-offset: 3px;
  }
  .colors .remove {
    margin-left: auto;
    color: #ffaca7;
  }
  .actions {
    gap: 12px;
    justify-content: space-between;
    margin-top: 3px;
  }
  .actions button {
    width: auto !important;
    padding: 0 9px;
    gap: 6px;
    font-size: 0.83rem;
  }
  .actions button[aria-pressed='true'],
  .actions button:last-child {
    color: var(--gold);
    background: #f9d16c0b;
  }
  @media (max-width: 780px) {
    .edit-pin {
      padding: 0 12px 6px;
    }
    .heading {
      height: 42px;
    }
    .edit-pin :is(input, textarea) {
      font-size: 1rem;
      padding: 6px 10px;
    }
    .edit-pin textarea {
      height: 54px;
    }
    .row button {
      min-width: 41px;
    }
  }
</style>
