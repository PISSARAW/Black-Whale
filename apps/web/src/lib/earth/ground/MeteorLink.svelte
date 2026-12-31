<script lang="ts">
  import { page } from '$app/stores'
  import { modeVisible } from '$lib/tour/modePaths'
  let { fr, room, seed }: { fr: boolean; room: string; seed: number } = $props()
</script>

{#if modeVisible('meteor', $page.data.spoilerFilter?.limit)}
  <a
    href={(fr ? '/fr' : '') +
      '/tour/meteor-city?lieu=' +
      (room || ['quartier', 'abords', 'decharge'][seed - 60])}
    >{fr ? 'Visite complète' : 'Full tour'} ↗</a
  >
{/if}
