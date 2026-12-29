<script lang="ts">
  import { locale } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import VoyageSearch from '$lib/components/ship/VoyageSearch.svelte'
  import type { ShipEntry } from './shipSearch'

  let {
    entries,
    saved,
    onselect,
  }: {
    entries: ShipEntry[]
    saved: string[]
    onselect: () => void
  } = $props()
</script>

<VoyageSearch
  {entries}
  {saved}
  historyKey="recent"
  placeholder={$locale === 'fr' ? 'Rechercher dans le Black Whale' : 'Search the Black Whale'}
  kinds={['place', 'character', 'object', 'event']}
  onselect={() => {
    onselect()
    mapState.closeExplainPanel()
    mapState.filters.showUnknownPositions = false
  }}
/>
