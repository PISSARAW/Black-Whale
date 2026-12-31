<script lang="ts">
  import { tick } from 'svelte'
  import { foldSearch } from '@black-whale/archive/search/text'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import Face from './Face.svelte'
  import ControlIcon from './ControlIcon.svelte'
  import { colors, countLabel, type Person } from './model'
  let {
    people,
    ids,
    fr,
    choose,
    before,
  }: {
    before: () => void
    people: Person[]
    ids: string[]
    fr: boolean
    choose: (ids: string[]) => void
  } = $props()
  let popup: HTMLDialogElement
  let input: HTMLInputElement
  let query = $state('')
  let visible = $state(false)
  let selected = $state<string[]>([])
  let matches = $derived(people.filter((p) => foldSearch(p.name).includes(foldSearch(query))))
  function toggle(id: string) {
    if (selected.includes(id)) selected = selected.filter((item) => item !== id)
    else if (selected.length < colors.length) selected = [...selected, id]
  }
  export async function open(current: string[]) {
    before()
    visible = true
    selected = [...current]
    query = ''
    await tick()
    popup.showModal()
    input.focus()
  }
  function apply() {
    choose(selected)
    popup.close()
  }
</script>

<button
  class="add"
  aria-label={fr ? 'Comparer' : 'Compare'}
  title={fr ? 'Comparer' : 'Compare'}
  onclick={() => open(ids)}
  disabled={!people.length}
>
  <ControlIcon name="plus" /><span>{fr ? 'Comparer' : 'Compare'}</span>
</button>
<dialog
  bind:this={popup}
  onclose={() => (visible = false)}
  aria-labelledby="compare-movements"
  data-hatsu-pass
>
  <div class="picker">
    <div class="heading">
      <h2 id="compare-movements">{fr ? 'Choisir les passagers' : 'Select passengers'}</h2>
      <button onclick={() => popup.close()} aria-label={fr ? 'Fermer' : 'Close'}
        ><ShipIcon name="close" /></button
      >
    </div>
    <div class="search">
      <ShipIcon name="search" />
      <input
        type="search"
        placeholder={fr ? 'Rechercher un passager' : 'Search passengers'}
        aria-label={fr ? 'Rechercher un passager' : 'Search passengers'}
        bind:this={input}
        bind:value={query}
      />
    </div>
    <div class="picks">
      {#each selected as id, i (id)}
        {@const who = people.find((p) => p.id === id)}
        {#if who}
          <button
            style:--ink-color={colors[i]}
            onclick={() => toggle(id)}
            aria-label={(fr ? 'Retirer ' : 'Remove ') + who.name}
          >
            <Face person={who} size={24} />{who.name.split(' ')[0]}<ShipIcon name="close" />
          </button>
        {/if}
      {/each}
    </div>
    <div class="choices">
      {#each visible ? matches : [] as person (person.id)}
        {@const active = selected.includes(person.id)}
        <button
          aria-pressed={active}
          disabled={!active && selected.length >= colors.length}
          onclick={() => toggle(person.id)}
        >
          <Face {person} size={34} /><span
            >{person.name}<small>{countLabel(person.count, fr, 'stop')}</small></span
          >
          <ControlIcon name={active ? 'check' : 'plus'} />
        </button>
      {:else}
        <p>{fr ? 'Aucun passager trouvé.' : 'No passengers found.'}</p>
      {/each}
    </div>
    <div class="actions">
      <button onclick={() => (selected = [])}>{fr ? 'Tout effacer' : 'Clear all'}</button>
      <button class="apply" onclick={apply}
        >{fr ? 'Afficher' : 'Show'} · {selected.length} / {colors.length}</button
      >
    </div>
  </div>
</dialog>

<style>
  .add,
  .picks button,
  .heading,
  .actions,
  .search,
  .choices button {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }
  .add {
    color: inherit;
    min-height: 39px;
    font-size: 0.86rem;
    font-weight: 650;
  }
  dialog {
    margin: auto;
    border-radius: 1.2rem;
    width: min(94vw, 29rem);
    color: inherit;
    background: #101b21;
    border: 1px solid #385059;
  }
  dialog::backdrop {
    background: #02090bbd;
    backdrop-filter: blur(6px);
  }
  .picker {
    display: flex;
    flex-direction: column;
    max-height: min(82dvh, 42rem);
    padding: 1.25rem 1.25rem 0;
  }
  .heading,
  .actions {
    justify-content: space-between;
  }
  h2 {
    font:
      1.45rem Georgia,
      serif;
    letter-spacing: -0.025em;
  }
  .search {
    margin: 1rem 0 0.6rem;
    padding: 0 0.9rem;
    border-radius: 0.6rem;
    background: #071116;
    color: #b8c5c6;
  }
  input {
    width: 100%;
    min-width: 0;
    background: none;
    padding: 0.8rem 0;
    color: white;
  }
  .choices {
    overflow: auto;
    min-height: 5rem;
    scrollbar-width: thin;
  }
  .choices button {
    width: 100%;
    text-align: left;
    padding: 0.7rem;
    font-size: 0.91rem;
    gap: 0.9rem;
    border-radius: 0.6rem;
  }
  .choices button span {
    flex: 1;
  }
  .choices button[aria-pressed='true'] {
    background: #24373e;
    color: #ffe09f;
  }
  .picks {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .picks button {
    color: var(--ink-color);
    font-size: 0.8rem;
    padding: 0.4rem 0.1rem 0.7rem;
    gap: 0.5rem;
  }
  :is(small, p) {
    display: block;
    color: #a0b0b3;
    font-size: 0.77rem;
  }
  .actions {
    padding: 0.85rem 0;
    font-size: 0.88rem;
    border-top: 1px solid #304047;
  }
  .apply {
    background: #ffd287;
    color: #102127;
    font-weight: 700;
    padding: 0.65rem 1rem;
    border-radius: 2rem;
  }
  button:disabled {
    opacity: 0.45;
  }
  button:not(:disabled):hover {
    background: #324852;
    color: white;
  }
</style>
