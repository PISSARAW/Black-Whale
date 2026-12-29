<script lang="ts">
  import { locale } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import VoyageSearch from '$lib/components/ship/VoyageSearch.svelte'
  import type { ShipEntry } from './shipSearch'

  import { shipSession } from '$lib/components/ship/shipSession.svelte'
  import { onScreen, projectPin } from '$lib/components/map/pinProjection'
  import { resolveRegionLocationSlug } from '$lib/map/mapAssetRegistry'
  const session = shipSession()
  function inArea(entry: ShipEntry) {
    if (mapState.selectedLocationId)
      return entry.pin?.slug === resolveRegionLocationSlug(mapState.selectedLocationId)
    return onScreen(projectPin(entry.pin, mapState.selectedTier), session.bounds)
  }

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
  {inArea}
  onpreview={(list, key) => {
    session.results = list
    session.active = key
  }}
  historyKey="recent"
  placeholder={$locale === 'fr' ? 'Rechercher dans le Black Whale' : 'Search the Black Whale'}
  kinds={['place', 'character', 'object', 'event']}
  onselect={() => {
    onselect()
    mapState.closeExplainPanel()
    mapState.filters.showUnknownPositions = false
  }}
/>
