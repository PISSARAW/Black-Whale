<script lang="ts">
  import { sectors } from './sectors'
  export let fr: boolean
  export let room: string
</script>

<label>
  {fr ? 'Lieu d’arrivée' : 'Arrival point'}
  <select bind:value={room}>
    <option value="">{fr ? 'Quartier' : 'Neighbourhood'}</option>
    {#each Object.entries(sectors) as [id, names] (id)}
      <option value={id}>{names[fr ? 1 : 0]}</option>
    {/each}
  </select>
</label>

<style>
  label {
    display: grid;
    gap: 6px;
    margin: 12px 0;
    color: #d4dfeb;
    font-size: 13px;
  }
  select {
    font: inherit;
    background: #182b3a;
    color: #fff;
    border: 1px solid #53697c;
    border-radius: 8px;
    min-width: 0;
    width: 100%;
    padding: 10px;
  }
</style>
