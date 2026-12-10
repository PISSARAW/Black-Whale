<script lang="ts">
  import { demoPlayers, type DemoPlayerId } from './demoPlayers'

  let {
    options,
    label,
    action,
    onSelect,
  }: {
    options: DemoPlayerId[]
    label: string
    action: string
    onSelect: (player: DemoPlayerId) => void
  } = $props()

  let choice = $state<DemoPlayerId | ''>('')
</script>

<label>
  {label}
  <select class="island-select" bind:value={choice}>
    <option value="">Choisir un joueur</option>
    {#each options as id (id)}
      <option value={id}>{demoPlayers[id].name}</option>
    {/each}
  </select>
</label>
<button class="island-primary" disabled={!choice} onclick={() => choice && onSelect(choice)}>
  {action}
</button>
