<script lang="ts">
  import { sectors } from './sectorAtlas'
  import { visitDestination } from '@black-whale/island-kit/worldPassages'
  import { portOffice } from '@black-whale/island-kit/civicInteriors'

  let { current, onChoose }: { current?: string; onChoose: (id: string) => void } = $props()
  let selection = $state('11')

  $effect(() => {
    if (current) selection = current
  })
</script>

<form
  class="sector-picker"
  data-map-controls
  onsubmit={(event) => {
    event.preventDefault()
    onChoose(selection)
  }}
>
  <label>
    Lieu de l’atlas
    <select aria-label="Lieu de l’atlas" bind:value={selection}>
      {#each sectors as sector (sector.id)}
        <optgroup label={sector.title}>
          {#each sector.entries as entry (entry.id)}
            {#if entry.id === portOffice.entry}
              <option value={portOffice.visit}>{portOffice.label}</option>
              <option value={entry.id}>Tour d’Elena</option>
            {:else}
              <option value={entry.id}>{entry.name}</option>
            {/if}
          {/each}
        </optgroup>
      {/each}
    </select>
  </label>
  <button type="submit"
    >{visitDestination(selection) ? 'Y aller à pied' : 'Explorer ce secteur'}</button
  >
</form>

<style>
  .sector-picker {
    display: grid;
    gap: 0.55rem;
  }
  label {
    display: grid;
    gap: 0.25rem;
    min-width: 0;
  }
  select,
  button {
    min-height: 2rem;
    border: 1px solid #6f7865;
    border-radius: 0.4rem;
    background: #243932;
    color: #f7e9c9;
    font: inherit;
    padding: 0.38rem 0.55rem;
  }
  select {
    min-width: 0;
    width: 100%;
  }
  button {
    justify-self: start;
    cursor: pointer;
  }
</style>
