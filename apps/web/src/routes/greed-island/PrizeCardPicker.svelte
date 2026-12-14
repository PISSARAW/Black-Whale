<script lang="ts">
  import type { PlayableContest } from './course'
  import { prizeCards } from './prizeCards'

  let {
    label,
    action,
    onSelect,
  }: {
    label: string
    action: string
    onSelect: (contest: PlayableContest) => void
  } = $props()

  let target = $state<PlayableContest | ''>('')
</script>

<label>
  {label}
  <select class="island-select" bind:value={target}>
    <option value="">Choisir une carte</option>
    {#each prizeCards as card (card.contest)}
      <option value={card.contest}>{card.name}</option>
    {/each}
  </select>
</label>
<button class="island-primary" disabled={!target} onclick={() => target && onSelect(target)}>
  {action}
</button>
