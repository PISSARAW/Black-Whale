<script lang="ts">
  import { locale } from '$lib/i18n'
  import { empty, matches, options, type Filter, type Filters, type Row } from './model'
  import Panel from './Panel.svelte'
  import { untrack } from 'svelte'
  let {
    rows,
    value,
    apply,
    close,
  }: { rows: Row[]; value: Filters; apply: (f: Filters) => void; close: () => void } = $props()
  let draft = $state<Filters>(untrack(() => ({ ...value })))
  const fr = $derived($locale === 'fr')
  const labels = $derived({
    person: fr ? 'Personnage' : 'Character',
    faction: 'Faction',
    place: fr ? 'Lieu' : 'Location',
    chapter: fr ? 'Chapitre du manga' : 'Manga chapter',
  })
  const keys: Filter[] = ['person', 'faction', 'place', 'chapter']
  const count = $derived(rows.filter((r) => matches(r, draft)).length)
</script>

<Panel title={fr ? 'Filtrer les questions' : 'Filter questions'} {close}>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      apply({ ...draft })
    }}
  >
    {#each keys as key (key)}
      <label
        >{labels[key]}
        <select bind:value={draft[key]}>
          <option value="">{fr ? 'Tout afficher' : 'Show all'}</option>
          {#each options(rows, key) as label (label)}<option value={label}>{label}</option>{/each}
        </select></label
      >
    {/each}
    <footer>
      <button type="button" class="aq-action" onclick={() => (draft = empty())}
        >{fr ? 'Effacer' : 'Reset'}</button
      >
      <button class="aq-action filled" type="submit">{fr ? 'Afficher' : 'Show'} · {count}</button>
    </footer>
  </form>
</Panel>

<style>
  form,
  label {
    display: grid;
    gap: 16px;
  }
  label {
    gap: 7px;
    font-size: 14px;
  }
  select {
    font-size: 16px;
    padding: 9px 12px;
    min-height: 48px;
    color: inherit;
    max-width: 100%;
    background: #0b141a;
    border: 1px solid var(--aq-line);
    border-radius: 7px;
  }
  footer {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-top: 8px;
  }
</style>
