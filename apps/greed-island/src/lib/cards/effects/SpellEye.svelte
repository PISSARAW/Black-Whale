<script lang="ts">
  import { imposed } from '../catalogue'
  import type { SpellContext } from '../spellContext'
  import { inspectWithEye } from './spellManifestations'

  let {
    context,
    report,
  }: {
    context: Pick<SpellContext, 'book' | 'stage'>
    report: (message: string) => void
  } = $props()
  let selected = $state('001')

  function read(event: SubmitEvent) {
    event.preventDefault()
    const result = inspectWithEye(context, selected)
    if (result) report(result)
  }
</script>

<form aria-label="Œil de Dieu" onsubmit={read}>
  <label>
    Carte à examiner
    <select bind:value={selected}>
      {#each imposed.filter(({ id }) => id !== '000') as card (card.id)}
        <option value={card.id}>{card.id} · {card.name}</option>
      {/each}
    </select>
  </label>
  <button type="submit">Afficher la notice et le registre</button>
</form>
