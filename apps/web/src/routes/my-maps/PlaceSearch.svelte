<script lang="ts">
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { deckName } from './atlas'
  import type { Editor } from './editor.svelte'
  import { results, type Place, type Match } from './places'

  let {
    fr,
    places,
    editor,
    choose,
  }: { fr: boolean; places: Place[]; editor: Editor; choose: (row: Match) => void } = $props()
  let text = $state('')
  let open = $state(false)
  let active = $state(0)
  let input: HTMLInputElement
  let rows = $derived.by(() => {
    const query = { text, fr, deck: editor.deck }
    const pins = editor.plan.layers.flatMap((layer, i) =>
      editor.visible(i)
        ? results([], layer.pins, { ...query, allowed: (p) => editor.allowed(p) }).map((row) => ({
            ...row,
            layer: i,
          }))
        : [],
    )
    return [...pins, ...results(places, [], query)].slice(0, 8)
  })
  let showing = $derived(open && !!text.trim())
  let hint = $derived(
    places.length
      ? fr
        ? 'Rechercher un lieu ou un repère'
        : 'Find a place or pin'
      : fr
        ? 'Rechercher un repère'
        : 'Find a pin',
  )
  function clear() {
    text = ''
    active = 0
    open = false
  }
  function select(row: Match) {
    clear()
    input.blur()
    choose(row)
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      clear()
    } else if (e.key === 'Enter' && rows[active]) {
      e.preventDefault()
      select(rows[active])
    } else if (rows.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      open = true
      active = (active + rows.length + (e.key === 'ArrowDown' ? 1 : -1)) % rows.length
      document.getElementById('map-match-' + active)?.scrollIntoView({ block: 'nearest' })
    }
  }
</script>

<div
  class="place-search"
  onfocusout={(e) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) open = false
  }}
>
  <div class="field">
    <ShipIcon name="search" />
    <input
      bind:this={input}
      role="combobox"
      aria-label={hint}
      placeholder={hint}
      autocomplete="off"
      aria-expanded={showing}
      aria-autocomplete="list"
      aria-controls="map-matches"
      aria-activedescendant={showing && rows[active] ? 'map-match-' + active : undefined}
      bind:value={text}
      oninput={() => {
        open = true
        active = 0
      }}
      onfocus={() => (open = true)}
      onkeydown={key}
    />
    {#if text}<button
        aria-label={fr ? 'Effacer' : 'Clear'}
        onclick={() => {
          clear()
          input.focus()
        }}><ShipIcon name="close" /></button
      >{/if}
  </div>
  {#if showing}
    <div class="matches" id="map-matches" role="listbox" aria-label={hint}>
      {#each rows as row, i (i)}
        <button
          id={'map-match-' + i}
          role="option"
          aria-selected={active === i}
          onmousedown={(e) => e.preventDefault()}
          onclick={() => select(row)}
        >
          <ShipIcon name={row.index >= 0 ? 'place' : 'layers'} />
          <span
            >{row.label}<small
              >{fr ? 'Pont' : 'Deck'}
              {deckName(row.deck)} · {row.index >= 0
                ? (fr ? 'Voir le repère' : 'Show pin') + ' ' + (row.index + 1)
                : fr
                  ? 'Ajouter au parcours'
                  : 'Add to itinerary'}</small
            ></span
          >
          <b aria-hidden="true">{row.index >= 0 ? '→' : '+'}</b>
        </button>
      {:else}
        <p>{fr ? 'Aucun résultat sur cette carte.' : 'No results on this map.'}</p>
      {/each}
    </div>
  {/if}
</div>

<style>
  .place-search {
    position: relative;
    margin: 0 18px 14px;
    z-index: 5;
  }
  .field {
    display: flex;
    align-items: center;
    color: #b6cdd5;
    background: #142b35;
    border: 1px solid #39525d;
    padding: 0 4px 0 12px;
    border-radius: 8px;
    gap: 8px;
  }
  .field:focus-within {
    box-shadow: 0 0 0 2px var(--gold);
  }
  .field input {
    font-size: 0.87rem;
    flex: 1;
    min-width: 0;
    height: 44px;
    background: none;
    border: 0;
    color: #ecf4f2;
    outline: none;
    padding: 0;
  }
  .field input::placeholder {
    color: #b6c8cf;
  }
  .field button {
    width: 36px;
    height: 40px;
  }
  .matches {
    position: absolute;
    inset: calc(100% + 4px) 0 auto;
    background: #172b34;
    border: 1px solid #3c525b;
    border-radius: 8px;
    box-shadow: 0 7px 24px #0007;
    max-height: min(320px, 40dvh);
    overflow: auto;
  }
  .matches button {
    width: 100%;
    text-align: left;
    gap: 10px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--rule);
  }
  .matches button[aria-selected='true'] {
    background: #24404b;
  }
  .matches span {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .matches small {
    display: block;
    color: var(--quiet);
    margin-top: 3px;
  }
  .matches b {
    font-weight: 500;
    font-size: 1.15rem;
    color: var(--gold);
  }
  .matches p {
    padding: 14px;
  }
  @media (max-width: 780px) {
    .field input {
      font-size: 1rem;
    }
    .place-search {
      margin: 0 12px 10px;
    }
  }
</style>
