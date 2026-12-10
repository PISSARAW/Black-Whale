<script lang="ts">
  import { sectorEntry } from '../../sectorAtlas'

  let {
    message,
    site = $bindable(),
    onClear,
  }: { message: string; site?: string; onClear?: () => void } = $props()
  let entry = $derived(sectorEntry(site ?? null))
</script>

{#if message}<p class="notice card-notice" role="status">{message}</p>{/if}
{#if entry}
  <p class="notice card-notice">
    Indicateur · <a
      href="./cartographie/secteurs.html?lieu={entry.id}"
      target="_blank"
      rel="noreferrer">{entry.name}</a
    >
    <button
      class="restart"
      onclick={() => {
        site = undefined
        onClear?.()
      }}>Effacer</button
    >
  </p>
{/if}
