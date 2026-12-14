<script lang="ts">
  import { t } from '$lib/i18n'
  type EventOption = { id: string; chapter: { number: number }; sequence: number; title: string }
  let { events, selected }: { events: EventOption[]; selected: string | null } = $props()
</script>

{#key selected}
  <select name="parentEventId" required disabled={!events.length}>
    {#each [...events].reverse() as event (event.id)}
      <option value={event.id} selected={event.id === selected}
        >{$t.simulations.eventOption(event.chapter.number, event.sequence, event.title)}</option
      >
    {/each}
  </select>
{/key}
