<script lang="ts">
  import type { Creature, CreatureId } from '$lib/bestiary/creatures'

  let {
    visible,
    selected,
    select,
  }: {
    visible: Creature[]
    selected: CreatureId
    select: (id: CreatureId) => void
  } = $props()
</script>

<aside aria-label="Créatures">
  <label for="creature-select">Créature</label>
  <select
    id="creature-select"
    value={selected}
    onchange={(event) => select(event.currentTarget.value as CreatureId)}
  >
    {#each visible as entry (entry.id)}
      <option value={entry.id}>{entry.name}</option>
    {/each}
  </select>
  <ul>
    {#each visible as entry (entry.id)}
      <li>
        <button type="button" aria-pressed={selected === entry.id} onclick={() => select(entry.id)}
          >{entry.name}</button
        >
      </li>
    {/each}
  </ul>
</aside>

<style>
  aside ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  aside button {
    width: 100%;
    text-align: left;
    background: transparent;
    border-color: transparent;
  }
  aside label,
  aside select {
    display: none;
  }
  @media (max-width: 66rem) {
    aside {
      grid-row: span 2;
    }
  }
  @media (max-width: 43rem) {
    aside ul {
      display: none;
    }
    aside label,
    aside select {
      display: block;
    }
    aside label {
      margin-bottom: 0.3rem;
    }
    aside select {
      width: 100%;
      margin-bottom: 0.8rem;
    }
  }
</style>
