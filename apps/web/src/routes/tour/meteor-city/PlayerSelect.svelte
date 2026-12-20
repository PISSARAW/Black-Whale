<script lang="ts">
  import { children } from './players'
  let { fr, choose }: { fr: boolean; choose: (id: string) => Promise<void> } = $props()
  let active = $state('')
  let loading = $state(false)
  let failed = $state(false)
  async function change(event: Event) {
    const select = event.currentTarget as HTMLSelectElement
    const id = select.value
    loading = true
    failed = false
    try {
      await choose(id)
      active = id
    } catch {
      failed = true
      select.value = active
    } finally {
      loading = false
    }
  }
</script>

<label>
  <span>{fr ? 'Incarner' : 'Play as'}</span>
  <select value={active} onchange={change} disabled={loading}>
    <option value="">{fr ? 'Première personne' : 'First person'}</option>
    <optgroup label={fr ? 'Troisième personne · Brigade' : 'Third person · Troupe'}>
      {#each children as [id, french, english] (id)}
        <option value={id}>{fr ? french : english}</option>
      {/each}
    </optgroup>
  </select>
  {#if loading}<small role="status">{fr ? 'Chargement…' : 'Loading…'}</small>{/if}
  {#if failed}<small role="alert">{fr ? 'Personnage indisponible' : 'Character unavailable'}</small
    >{/if}
</label>

<style>
  label {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    color: var(--gold, #ffd700);
    font-size: 0.9rem;
  }
  select {
    font: inherit;
    min-height: 44px;
    font-size: 0.82rem;
    color: var(--ivory, #fffff0);
    background: #12171c;
    border: 1px solid #ffffff45;
    border-radius: 6px;
    padding: 0.55rem 0.65rem;
  }
  @media (max-width: 940px) {
    label {
      flex: 1;
      min-width: 0;
      justify-content: space-between;
    }
    span {
      display: none;
    }
    select {
      min-height: 38px;
      flex: 1;
      min-width: 0;
    }
  }
</style>
